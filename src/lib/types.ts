export type Language = "en" | "hi" | "bn";
export type Stage =
  | "LANGUAGE_SELECTION" | "CONSENT_PENDING" | "PREFERRED_NAME"
  | "USER_ROLE" | "AGE_CATEGORY" | "TIME_ZONE" | "COMPLETE"
  | "CONSENT_DECLINED" | "CONSENT_WITHDRAWN" | "GUARDIAN_REVIEW_REQUIRED"
  | "DELETE_PENDING";
export type Role = "patient" | "caregiver";
export type AgeCategory = "adult" | "minor";
export type ConsentStatus = "none" | "accepted" | "declined" | "withdrawn";

export interface Session {
  userId: number;
  version: number;
  stage: Stage;
  language: Language;
  consentStatus: ConsentStatus;
  consentVersion: string | null;
  consentAt: string | null;
  nickname: string | null;
  role: Role | null;
  ageCategory: AgeCategory | null;
  timeZone: string | null;
  lastCallbackId: string | null;
  resumeStage: Stage | null;
  deleteResumeStage: Stage | null;
  promptToken: string | null;
}

export interface StateRepository {
  read(userId: number): Promise<Session | null>;
  compareAndSet(userId: number, expectedVersion: number | null, next: Session | null): Promise<boolean>;
}

export interface Message {
  message_id?: number;
  from?: { id: number };
  chat: { id: number; type: string };
  text?: string;
  document?: unknown;
  photo?: unknown;
  voice?: unknown;
}
export interface CallbackQuery {
  id: string;
  from: { id: number };
  data?: string;
  message?: { chat: { id: number; type: string } };
}
export interface Reply {
  text: string;
  buttons?: ReadonlyArray<ReadonlyArray<{ text: string; data: string }>>;
}
