import type { Kind } from "../journal/domain.js";
import type { SyntheticScope } from "../security/protected-synthetic.js";
import type { MedicationScope } from "../medication/service.js";
import type { Session } from "../types.js";

export type Area = Kind | "medication" | "prescription";
export type Context = SyntheticScope & MedicationScope & { telegramActor: number; consentVersion: string; consentAt: string };
export type ResolveIdentity = (actor: number, onboarding: Readonly<Session>) => Promise<Context | null>;
export type Action = "edit" | "review" | "confirm" | "history" | "cancel" | "delete" | "handoff" | "preview" | "dispute";
export type RecordView = { version: number; status: string; text: string };
export type Selection = { area: Area; id: string; patient: string; consent: string; onboardingVersion: number; expires: number;
  record: { version: number; status: string } | null; input: "none" | "edit" | "dispute"; reviewVisible: boolean };
export type Conversation = { revision: number; lastMessage: number; pending: number | null; active: Selection | null };

export interface ConversationStore {
  read(actor: number): Promise<Conversation | null>;
  compareAndSet(actor: number, version: number | null, next: Conversation): Promise<boolean>;
}

export class SyntheticConversationStore implements ConversationStore {
  private readonly rows = new Map<number, Conversation>();
  async read(actor: number) {
    const row = this.rows.get(actor);
    return row ? JSON.parse(JSON.stringify(row)) as Conversation : null;
  }
  async compareAndSet(actor: number, version: number | null, next: Conversation) {
    if ((this.rows.get(actor)?.revision ?? null) !== version || next.revision !== (version ?? 0) + 1) return false;
    this.rows.set(actor, JSON.parse(JSON.stringify(next)) as Conversation);
    return true;
  }
}

export function actions(selection: Selection): Action[] {
  const { area, record } = selection;
  if (area === "prescription") {
    if (record?.status === "awaiting_review") return ["review", "dispute"];
    if (record?.status === "reviewed" || record?.status === "clarification_required" || record?.status === "sealed") return ["handoff"];
    return [];
  }
  if (area === "medication") {
    if (!record) return ["edit"];
    if (record.status === "DRAFT") return ["edit", "review"];
    if (record.status === "PENDING_REVIEW") return selection.reviewVisible ? ["edit", "confirm"] : ["edit"];
    return record.status === "CONFIRMED" ? ["edit", "preview"] : ["edit"];
  }
  if (!record) return ["edit"];
  if (record.status === "draft") return ["edit", "review", "history", "cancel", "delete"];
  if (record.status === "reviewed") return selection.reviewVisible
    ? ["confirm", "history", "cancel", "delete"] : ["history", "cancel", "delete"];
  if (record.status === "confirmed" || record.status === "cancelled") return ["edit", "history", "delete"];
  return ["history", "delete"];
}

