import { choice, languageOf, reply, t } from "./localization.js";
import type { CallbackQuery, Language, Message, Reply, Session, Stage, StateRepository } from "./types.js";

export const CONSENT_VERSION = "phase1-v1";
const TIME_ZONES = ["UTC", "Asia/Kolkata", "Asia/Dhaka"] as const;
type Transition = { next?: Session | null; output: Reply };

function initial(userId: number): Session {
  return {
    userId, version: 0, stage: "LANGUAGE_SELECTION", language: "en",
    consentStatus: "none", consentVersion: null, consentAt: null,
    nickname: null, role: null, ageCategory: null, timeZone: null,
    lastCallbackId: null, resumeStage: null,
  };
}

function buttons(language: Language, stage: Stage): Reply["buttons"] {
  switch (stage) {
    case "LANGUAGE_SELECTION":
      return [[choice(language, "langEn", "lang:en"), choice(language, "langHi", "lang:hi"), choice(language, "langBn", "lang:bn")]];
    case "CONSENT_PENDING":
      return [[choice(language, "yes", "consent:yes"), choice(language, "no", "consent:no")]];
    case "USER_ROLE":
      return [[choice(language, "patient", "role:patient"), choice(language, "caregiver", "role:caregiver")]];
    case "AGE_CATEGORY":
      return [[choice(language, "adult", "age:adult"), choice(language, "minorChoice", "age:minor")]];
    case "TIME_ZONE":
      return [
        [choice(language, "utc", "tz:UTC")],
        [choice(language, "kolkata", "tz:Asia/Kolkata"), choice(language, "dhaka", "tz:Asia/Dhaka")],
      ];
    case "DELETE_PENDING":
      return [[choice(language, "confirm", "delete:confirm"), choice(language, "cancel", "delete:cancel")]];
    default: return undefined;
  }
}

function prompt(session: Session): Reply {
  const key = {
    LANGUAGE_SELECTION: "language", CONSENT_PENDING: "consent",
    PREFERRED_NAME: "name", USER_ROLE: "role", AGE_CATEGORY: "age",
    TIME_ZONE: "timezone", COMPLETE: "complete",
    CONSENT_DECLINED: "declined", CONSENT_WITHDRAWN: "withdrawn",
    GUARDIAN_REVIEW_REQUIRED: "minor", DELETE_PENDING: "deleteAsk",
  } as const;
  return reply(session.language, key[session.stage], buttons(session.language, session.stage));
}

async function apply(
  repo: StateRepository, userId: number,
  transition: (current: Session | null) => Transition,
): Promise<Reply> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const current = await repo.read(userId);
    const result = transition(current);
    if (result.next === undefined) return result.output;
    const next = result.next === null
      ? null
      : { ...result.next, version: (current?.version ?? -1) + 1 };
    if (await repo.compareAndSet(userId, current?.version ?? null, next)) return result.output;
  }
  return reply("en", "unsupported");
}

export function createOnboarding(repo: StateRepository, now: () => Date = () => new Date()) {
  async function message(input: Message): Promise<Reply> {
    if (input.chat.type !== "private" || input.from?.id !== input.chat.id) return reply("en", "private");
    const userId = input.from.id;
    const text = input.text?.trim() ?? "";
    const current = await repo.read(userId);
    const language = current?.language ?? "en";
    if (text === "/help") return reply(language, "help");
    if (text === "/privacy") return reply(language, "privacy");
    if (text === "/start") return apply(repo, userId, (state) => {
      if (!state || state.stage === "CONSENT_DECLINED" || state.stage === "CONSENT_WITHDRAWN") {
        const next = initial(userId);
        if (state) next.language = state.language;
        return { next, output: reply(next.language, "welcome", buttons(next.language, next.stage)) };
      }
      return { output: prompt(state) };
    });
    if (text === "/language") return apply(repo, userId, (state) => {
      const next = state ?? initial(userId);
      return {
        next: { ...next, stage: "LANGUAGE_SELECTION", resumeStage: state?.stage ?? null },
        output: reply(next.language, "language", buttons(next.language, "LANGUAGE_SELECTION")),
      };
    });
    if (text === "/withdraw") return apply(repo, userId, (state) => {
      if (!state) return { output: reply("en", "withdrawn") };
      const next: Session = {
        ...initial(userId), language: state.language, stage: "CONSENT_WITHDRAWN",
        consentStatus: "withdrawn", consentVersion: state.consentVersion,
        consentAt: now().toISOString(),
      };
      return { next, output: reply(state.language, "withdrawn") };
    });
    if (text === "/delete") return apply(repo, userId, (state) => {
      if (!state) return { output: reply("en", "deleted") };
      const next: Session = { ...state, stage: "DELETE_PENDING", resumeStage: state.stage };
      return { next, output: prompt(next) };
    });
    if (text === "/skip" || text === "/name" || text.startsWith("/name ")) return apply(repo, userId, (state) => {
      if (!state || state.stage !== "PREFERRED_NAME" || state.consentStatus !== "accepted") {
        return { output: reply(state?.language ?? "en", "noConsent") };
      }
      const nickname = text === "/skip" ? null : text.slice(5).trim();
      if (nickname !== null && !/^[\p{L}\p{M}]{2,24}$/u.test(nickname)) {
        return { output: reply(state.language, "nicknameInvalid") };
      }
      const next: Session = { ...state, nickname, stage: "USER_ROLE" };
      return { next, output: prompt(next) };
    });
    if (text.startsWith("/")) return reply(language, "unsupported");
    // No free-text symptom classification or raw input persistence in Phase 1.
    return reply(language, "medical");
  }

  async function callback(input: CallbackQuery): Promise<Reply> {
    const chat = input.message?.chat;
    if (!chat || chat.type !== "private" || input.from.id !== chat.id) return reply("en", "private");
    const userId = input.from.id;
    if (!input.id || input.id.length > 128 || !input.data || input.data.length > 64) return reply("en", "invalid");
    return apply(repo, userId, (state) => {
      if (!state) return { output: reply("en", "invalid") };
      const language = state.language;
      if (state.lastCallbackId === input.id) return { output: reply(language, "duplicate") };
      const data = input.data ?? "";
      let next: Session | null | undefined;
      if (state.stage === "LANGUAGE_SELECTION" && /^lang:(en|hi|bn)$/.test(data)) {
        const selected = languageOf(data.slice(5));
        next = { ...state, language: selected, stage: state.resumeStage ?? "CONSENT_PENDING", resumeStage: null };
      } else if (state.stage === "CONSENT_PENDING" && data === "consent:yes") {
        next = {
          ...state, stage: "PREFERRED_NAME", consentStatus: "accepted",
          consentVersion: CONSENT_VERSION, consentAt: now().toISOString(),
        };
      } else if (state.stage === "CONSENT_PENDING" && data === "consent:no") {
        next = { ...state, stage: "CONSENT_DECLINED", consentStatus: "declined", consentVersion: CONSENT_VERSION, consentAt: now().toISOString() };
      } else if (state.stage === "USER_ROLE" && (data === "role:patient" || data === "role:caregiver") && state.consentStatus === "accepted") {
        next = { ...state, role: data.slice(5) as "patient" | "caregiver", stage: "AGE_CATEGORY" };
      } else if (state.stage === "AGE_CATEGORY" && (data === "age:adult" || data === "age:minor") && state.consentStatus === "accepted") {
        next = {
          ...state, ageCategory: data.slice(4) as "adult" | "minor",
          stage: data === "age:minor" ? "GUARDIAN_REVIEW_REQUIRED" : "TIME_ZONE",
        };
      } else if (state.stage === "TIME_ZONE" && data.startsWith("tz:") && state.consentStatus === "accepted") {
        const zone = data.slice(3);
        if ((TIME_ZONES as readonly string[]).includes(zone)) next = { ...state, timeZone: zone, stage: "COMPLETE" };
      } else if (state.stage === "DELETE_PENDING" && data === "delete:confirm") {
        return { next: null, output: reply(language, "deleted") };
      } else if (state.stage === "DELETE_PENDING" && data === "delete:cancel") {
        next = { ...state, stage: state.resumeStage ?? "CONSENT_WITHDRAWN", resumeStage: null };
      }
      if (next == null) return { output: reply(language, "invalid") };
      const updated: Session = { ...next, lastCallbackId: input.id };
      return {
        next: updated,
        output: data === "delete:cancel" ? reply(updated.language, "cancelled") : prompt(updated),
      };
    });
  }
  return { message, callback };
}
