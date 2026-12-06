import { evaluateLocal, type AuditEvent } from "./local-boundary.js";
import type { AccessContext } from "./access-control.js";
import type { KnownIdentifiers } from "./pii-gateway/index.js";

export interface SyntheticScope {
  access: AccessContext;
  adult: true;
  known?: KnownIdentifiers;
}

type ProtectedOperation = "prescription_process" | "prescription_review" | "journal_read" | "journal_write" | "journal_delete";

export function createSyntheticGate(
  resolve: () => Promise<SyntheticScope | null>,
  audit: (event: AuditEvent) => void | Promise<void>,
  clock: () => number,
) {
  return async (operation: ProtectedOperation, patient?: string, texts: readonly string[] = []) => {
    const scope = await resolve();
    const context = scope?.adult === true && (patient === undefined || patient === scope.access.patientId)
      ? scope.access : null;
    const result = await evaluateLocal({ operation }, async () => context, audit, clock, texts, scope?.known);
    return result.decision.outcome === "ALLOW" && context && scope ? scope : null;
  };
}

export const syntheticId = (value: unknown): value is string =>
  typeof value === "string" && /^[a-zA-Z0-9_-]{1,48}$/.test(value);

