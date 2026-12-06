import { decide, safetyDecision } from "../safety/operation-policy.js";
import { accessReason, type AccessContext, type Permission } from "./access-control.js";
import { inspectAndRedact, type Classification, type KnownIdentifiers } from "./pii-gateway/index.js";

type Decision = ReturnType<typeof decide>;
export interface AuditEvent extends Decision {
  eventType: "policy_decision";
  timestamp: string;
}
export interface LocalRequest {
  operation: unknown;
  payload?: { text: string; classification: Classification; known?: KnownIdentifiers };
}
const permissions: Partial<Record<Decision["operation"], Permission>> = {
  medication_draft: "medication:draft", medication_review: "medication:review", synthetic_reminder: "reminder:synthetic",
  prescription_process: "prescription:process", prescription_review: "prescription:review",
  journal_read: "journal:read", journal_write: "journal:write", journal_delete: "journal:delete",
  profile_read: "profile:read", profile_update: "profile:update",
  synthetic_process: "synthetic:process", privacy_inspect: "privacy:inspect",
  access_check: "privacy:inspect", eligibility_check: "privacy:inspect",
};

// The resolver reads current authorization on each call, including retries.
export async function evaluateLocal(
  request: LocalRequest,
  resolve: () => Promise<AccessContext | null>,
  audit: (event: AuditEvent) => void | Promise<void>,
  clock: () => number = Date.now,
  exactTexts: readonly string[] = [],
  known?: KnownIdentifiers,
) {
  let decision = decide("unknown", "DENY", "POLICY_ERROR");
  let inspection: ReturnType<typeof inspectAndRedact> | undefined;
  let timestamp = new Date().toISOString();
  try {
    const now = clock();
    timestamp = new Date(now).toISOString();
    decision = safetyDecision(request.operation);
    const permission = permissions[decision.operation];
    if (decision.outcome === "ALLOW" && permission) {
      const reason = accessReason(await resolve(), permission, now);
      if (reason !== "AUTHORIZED") decision = decide(decision.operation, "DENY", reason);
      else if (decision.operation === "synthetic_process" || decision.operation === "privacy_inspect"
          || (decision.operation === "medication_draft" && request.payload)) {
        const payload = request.payload;
        if (!payload) decision = decide(decision.operation, "ABSTAIN", "MISSING_PAYLOAD");
        else {
          inspection = inspectAndRedact(payload.text, payload.classification, payload.known);
          if (inspection.classification === "SECRET") decision = decide(decision.operation, "DENY", "SECRET_DETECTED");
          else if (!inspection.complete) decision = decide(decision.operation, "REQUIRES_HUMAN_REVIEW", "INSPECTION_INCOMPLETE");
        }
      }
    }
    if (decision.outcome === "ALLOW" && exactTexts.some(text => {
      const check = inspectAndRedact(text, "SENSITIVE_HEALTH", known);
      return !check.complete || check.findings.length !== 0;
    })) decision = decide(decision.operation, "DENY", "EXACT_TEXT_INSPECTION_FAILED");
  } catch {
    decision = decide(decision.operation, "DENY", "POLICY_ERROR");
  }
  try {
    await audit({ ...decision, eventType: "policy_decision", timestamp });
  } catch {
    decision = decide(decision.operation, "DENY", "AUDIT_ERROR");
  }
  return { decision, inspection: decision.outcome === "ALLOW" ? inspection : undefined };
}
