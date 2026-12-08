import { CONSENT_VERSION, createOnboarding } from "../onboarding.js";
import { accessReason, type Permission } from "../security/access-control.js";
import type { CallbackQuery, Message, Reply, Session, StateRepository } from "../types.js";
import { actions, type Action, type Area, type Context, type ConversationStore,
  type RecordView, type ResolveIdentity, type Selection } from "./conversation.js";
import { applicationMessages } from "./messages.js";

export type Request = { area: Area; id: string; action: "open" | "upload" | "save" | Action;
  version?: number; message?: Message; text?: string };
export type Result = { record: RecordView | null; text?: string };
export type WorkflowPort = (request: Request, resolve: () => Promise<Context | null>) => Promise<Result | null>;
export type ApplicationMode = { kind: "onboarding-only" } | {
  kind: "synthetic"; store: ConversationStore; resolve: ResolveIdentity; execute: WorkflowPort;
};

const life = 10 * 60 * 1000;
const displayLimit = 3500;
const privateActor = (chat: { id: number; type: string } | undefined, actor: number | undefined) =>
  actor !== undefined && Number.isSafeInteger(actor) && actor > 0 && chat?.type === "private" && chat.id === actor;
const completed = (session: Session | null): session is Session & { consentAt: string; consentVersion: string } =>
  !!session && session.stage === "COMPLETE" && session.consentStatus === "accepted" &&
  session.consentVersion === CONSENT_VERSION && !!session.consentAt;

function permission(area: Area): Permission {
  if (area === "prescription") return "prescription:review";
  if (area === "medication") return "medication:review";
  return "journal:read";
}

export function createApplication(repo: StateRepository, mode: ApplicationMode = { kind: "onboarding-only" }, clock = Date.now) {
  const onboarding = createOnboarding(repo, () => new Date(clock()));
  async function route(actor: number, session: Session, text: string, message?: Message, callback?: CallbackQuery): Promise<Reply> {
    const copy = applicationMessages(session.language);
    const invalid = { text: copy.invalid };
    const menu = { text: copy.menu };
    const closed = { text: copy.closed };
    const unavailable = { text: copy.unavailable };
    const menuCommand = text === "/menu";
    const stop = text === "/cancel" && !callback;
    if (!completed(session)) return unavailable;
    if (mode.kind !== "synthetic") return menuCommand ? menu : stop ? closed : unavailable;
    if (session.role !== "patient" || session.ageCategory !== "adult") return unavailable;
    const refresh = async (patient?: string) => {
      const live = await repo.read(actor);
      if (!completed(live) || live.consentAt !== session.consentAt || live.version !== session.version ||
          live.userId !== actor || live.role !== "patient" || live.ageCategory !== "adult") return null;
      const scope = await mode.resolve(actor, live);
      if (!scope || scope.telegramActor !== actor || scope.adult !== true || scope.consentVersion !== live.consentVersion ||
          scope.consentAt !== live.consentAt || (patient !== undefined && scope.access.patientId !== patient)) return null;
      return scope;
    };
    const now = clock();
    const state = await mode.store.read(actor);
    if (state?.pending !== null && state?.pending !== undefined && state.pending > now) return invalid;
    const messageId = message?.message_id;
    if (message && (typeof messageId !== "number" || !Number.isSafeInteger(messageId) ||
        messageId <= (state?.lastMessage ?? 0))) return invalid;
    const revision = (state?.revision ?? 0) + 1;
    const pending = { revision, lastMessage: messageId ?? state?.lastMessage ?? 0, pending: now + life, active: null };
    if (menuCommand || stop) {
      return await mode.store.compareAndSet(actor, state?.revision ?? null, { ...pending, pending: null })
        ? stop ? closed : menu : invalid;
    }

    const request = /^\/(seizure|sleep|side-effect|medication|prescription) ([A-Za-z0-9_-]{1,48})$/.exec(text);
    const active = state?.active;
    const match = callback ? /^app:([1-9]\d{0,15}):([1-9]\d{0,14}):([a-z]+)$/.exec(text) : null;
    const allowed = active ? actions(active) : [];
    const candidate = match && Number(match[1]) === actor ? allowed.find(action => action === match[3]) : undefined;
    if (!request && (!active || active.expires <= now || active.consent !== session.consentAt ||
        active.onboardingVersion !== session.version)) return invalid;
    if (callback && (!candidate || !active || active.input !== "none" || Number(match?.[2]) !== state?.revision)) return invalid;
    if (!callback && message?.text?.trimStart().startsWith("/") && !request) return invalid;
    if (!request && !callback && message && !message.document &&
        (!active || active.input === "none" || !message.text?.trim() || message.text.length > 12000)) return invalid;
    if (message?.document && (active?.area !== "prescription" || active.record || request)) return invalid;
    const area = request ? request[1] as Area : active!.area;
    const id = request ? request[2]! : active!.id;
    const expectedPatient = request ? undefined : active!.patient;
    const scope = await refresh(expectedPatient);
    if (!scope || accessReason(scope.access, permission(area), clock()) !== "AUTHORIZED") return unavailable;
    const patient = scope.access.patientId;
    if (!await mode.store.compareAndSet(actor, state?.revision ?? null, pending)) return invalid;

    const selection: Selection = { area, id, patient, consent: session.consentAt, onboardingVersion: session.version, expires: now + life,
      record: request ? null : active!.record, input: "none", reviewVisible: request ? false : active!.reviewVisible };
    let display: string;
    if (candidate === "edit" || candidate === "dispute") {
      selection.input = candidate;
      display = candidate === "edit" ? area === "medication" ? copy.medication : copy.edit : copy.dispute;
    } else {
      const action = request ? "open" : candidate ?? (message?.document ? "upload" : active?.input === "dispute" ? "dispute" : "save");
      let outcome: Result | null = null;
      try {
        outcome = await mode.execute({ area, id, action,
          ...(selection.record ? { version: selection.record.version } : {}),
          ...(action === "upload" && message ? { message } : {}),
          ...(message?.text !== undefined ? { text: message.text } : {}) }, () => refresh(patient));
      } catch { /* Application boundary returns a fixed failure message. */ }
      if (outcome) selection.record = outcome.record && { version: outcome.record.version, status: outcome.record.status };
      if (action === "review" || action === "open") {
        selection.reviewVisible = !!outcome?.record && outcome.record.text.length <= displayLimit;
      }
      display = outcome?.text ?? outcome?.record?.text ?? (outcome ? action === "delete" ? copy.cleared
        : area === "prescription" ? copy.fixture : area === "medication" ? copy.medication : copy.edit : copy.invalid);
    }
    const fresh = await refresh(patient);
    if (!fresh || accessReason(fresh.access, permission(area), clock()) !== "AUTHORIZED") {
      await mode.store.compareAndSet(actor, revision, { ...pending, revision: revision + 1, pending: null });
      return unavailable;
    }
    const nextRevision = revision + 1;
    if (!await mode.store.compareAndSet(actor, revision, { ...pending, revision: nextRevision, pending: null, active: selection })) return invalid;
    const buttons = selection.input === "none" ? actions(selection).map(action => [{
      text: copy[action === "edit" ? "editButton" : action], data: "app:" + actor + ":" + nextRevision + ":" + action,
    }]) : [];
    const clipped = display.length > displayLimit ? display.slice(0, displayLimit - 1) + "…" : display;
    return { text: clipped, ...(buttons.length ? { buttons } : {}) };
  }

  return {
    async message(input: Message): Promise<Reply> {
      if (!privateActor(input.chat, input.from?.id)) return onboarding.message(input);
      const actor = input.from!.id;
      const text = input.text?.trim() ?? "";
      const session = await repo.read(actor);
      if (mode.kind === "onboarding-only" && (input.document || input.photo || input.voice)) {
        return { text: applicationMessages(session?.language ?? "en").unavailable };
      }
      if (mode.kind === "synthetic" && (text === "/withdraw" || text === "/delete")) {
        const result = await onboarding.message(input);
        const state = await mode.store.read(actor);
        if (state) await mode.store.compareAndSet(actor, state.revision,
          { ...state, revision: state.revision + 1, active: null, pending: null });
        return result;
      }
      if (!session || ["/start", "/help", "/privacy", "/language", "/withdraw", "/delete"].includes(text)) return onboarding.message(input);
      if (!completed(session) && !/^\/(menu|cancel|seizure|sleep|side-effect|medication|prescription)(\s|$)/.test(text)) return onboarding.message(input);
      if (mode.kind === "onboarding-only" && !input.document && !input.photo && !input.voice &&
          !/^\/(menu|cancel|seizure|sleep|side-effect|medication|prescription)(\s|$)/.test(text)) return onboarding.message(input);
      return route(actor, session, text, input);
    },
    async callback(input: CallbackQuery): Promise<Reply> {
      if (!input.data?.startsWith("app:")) return onboarding.callback(input);
      if (!privateActor(input.message?.chat, input.from.id)) return { text: applicationMessages("en").invalid };
      const session = await repo.read(input.from.id);
      return session ? route(input.from.id, session, input.data, undefined, input) : { text: applicationMessages("en").invalid };
    },
  };
}

