import { choice, languageOf, reply } from "./localization.js";
import type { CallbackQuery, Language, Message, Reply, Session, Stage, StateRepository } from "./types.js";

export const CONSENT_VERSION = "phase1-v1";
const TIME_ZONES = ["UTC", "Asia/Kolkata", "Asia/Dhaka"] as const;
type Transition = { next?: Session | null; output: Reply };

// A freshness marker, not an authentication secret: private-chat sender checks
// remain the authorization boundary. Uses only standard JavaScript V8 APIs.
function newPromptToken(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
}

function initial(userId: number, promptToken: string): Session {
  return {
    userId, version: 0, stage: "LANGUAGE_SELECTION", language: "en",
    consentStatus: "none", consentVersion: null, consentAt: null,
    nickname: null, role: null, ageCategory: null, timeZone: null,
    lastCallbackId: null, resumeStage: null, deleteResumeStage: null, promptToken,
  };
}

function buttons(language: Language, stage: Stage, token: string | null): Reply["buttons"] {
  if (!token) return undefined;
  const option = (key: Parameters<typeof choice>[1], action: string) => choice(language, key, `${action}~${token}`);
  switch (stage) {
    case "LANGUAGE_SELECTION":
      return [[option("langEn", "lang:en"), option("langHi", "lang:hi"), option("langBn", "lang:bn")]];
    case "CONSENT_PENDING":
      return [[option("yes", "consent:yes"), option("no", "consent:no")]];
    case "USER_ROLE":
      return [[option("patient", "role:patient"), option("caregiver", "role:caregiver")]];
    case "AGE_CATEGORY":
      return [[option("adult", "age:adult"), option("minorChoice", "age:minor")]];
    case "TIME_ZONE":
      return [
        [option("utc", "tz:UTC")],
        [option("kolkata", "tz:Asia/Kolkata"), option("dhaka", "tz:Asia/Dhaka")],
      ];
    case "DELETE_PENDING":
      return [[option("confirm", "delete:confirm"), option("cancel", "delete:cancel")]];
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
  return reply(session.language, key[session.stage], buttons(session.language, session.stage, session.promptToken));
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

export function createOnboarding(
  repo: StateRepository,
  now: () => Date = () => new Date(),
  tokenFactory: () => string = newPromptToken,
) {
  function rotate(session: Session): Session {
    const hasButtons = ["LANGUAGE_SELECTION", "CONSENT_PENDING", "USER_ROLE", "AGE_CATEGORY", "TIME_ZONE", "DELETE_PENDING"].includes(session.stage);
    return { ...session, promptToken: hasButtons ? tokenFactory() : null };
  }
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
        const next = initial(userId, tokenFactory());
        if (state) next.language = state.language;
        return { next, output: reply(next.language, "welcome", buttons(next.language, next.stage, next.promptToken)) };
      }
      return { output: prompt(state) };
    });
    if (text === "/language") return apply(repo, userId, (state) => {
      if (state?.stage === "LANGUAGE_SELECTION" || state?.stage === "DELETE_PENDING") return { output: prompt(state) };
      const next = state ?? initial(userId, tokenFactory());
      const updated = state ? rotate({ ...next, stage: "LANGUAGE_SELECTION", resumeStage: state.stage }) : next;
      return {
        next: updated,
        output: prompt(updated),
      };
    });
    if (text === "/withdraw") return apply(repo, userId, (state) => {
      if (!state) return { output: reply("en", "withdrawn") };
      const next: Session = {
        ...initial(userId, tokenFactory()), language: state.language, stage: "CONSENT_WITHDRAWN", promptToken: null,
        consentStatus: "withdrawn", consentVersion: state.consentVersion,
        consentAt: now().toISOString(),
      };
      return { next, output: reply(state.language, "withdrawn") };
    });
    if (text === "/delete") return apply(repo, userId, (state) => {
      if (!state) return { output: reply("en", "deleted") };
      if (state.stage === "DELETE_PENDING") return { output: prompt(state) };
      const next = rotate({ ...state, stage: "DELETE_PENDING", deleteResumeStage: state.stage });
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
      const next = rotate({ ...state, nickname, stage: "USER_ROLE" });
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
    const callbackData = input.data;
    if (!input.id || input.id.length > 128 || !callbackData || callbackData.length > 64) return reply("en", "invalid");
    return apply(repo, userId, (state) => {
      if (!state) return { output: reply("en", "invalid") };
      const language = state.language;
      if (state.lastCallbackId === input.id) return { output: reply(language, "duplicate") };
      const separator = callbackData.lastIndexOf("~");
      if (separator < 1 || !state.promptToken || callbackData.slice(separator + 1) !== state.promptToken) {
        return { output: reply(language, "invalid") };
      }
      const data = callbackData.slice(0, separator);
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
        next = { ...state, stage: state.deleteResumeStage ?? "CONSENT_WITHDRAWN", deleteResumeStage: null };
      }
      if (next == null) return { output: reply(language, "invalid") };
      const updated: Session = rotate({ ...next, lastCallbackId: input.id });
      return {
        next: updated,
        output: data === "delete:cancel" ? reply(updated.language, "cancelled") : prompt(updated),
      };
    });
  }
  return { message, callback };
}
