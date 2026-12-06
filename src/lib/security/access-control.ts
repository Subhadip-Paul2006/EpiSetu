import type { ConsentStatus } from "../types.js";

export type Permission = "profile:read" | "profile:update" | "synthetic:process" | "privacy:inspect"
  | "prescription:process" | "prescription:review" | "journal:read" | "journal:write" | "journal:delete" | "medication:draft" | "medication:review" | "reminder:synthetic";
// Supplied by a trusted server-side resolver on every invocation.
export interface AccessContext {
  actorId: string;
  patientId: string;
  role: "patient" | "caregiver";
  consent: ConsentStatus;
  permissions: readonly Permission[];
  expiresAt: number;
}
export function accessReason(context: AccessContext | null, permission: Permission, now: number) {
  const validId = (value: unknown) => typeof value === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(value);
  if (!context || !validId(context.actorId) || !validId(context.patientId)
      || !Number.isFinite(now) || !Number.isFinite(context.expiresAt) || context.expiresAt <= now) return "INVALID_CONTEXT";
  if (context.role !== "patient" || context.actorId !== context.patientId) return "ISOLATION";
  if (context.consent !== "accepted") return "CONSENT_REQUIRED";
  if (!Array.isArray(context.permissions) || !context.permissions.includes(permission)) return "PERMISSION_REQUIRED";
  return "AUTHORIZED";
}
