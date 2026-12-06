export const POLICY_VERSION = "phase2-v1";
export const OPERATIONS = [
  "prescription_process", "prescription_review", "journal_read", "journal_write", "journal_delete",
  "medication_draft", "medication_review", "synthetic_reminder",
  "onboarding", "consent", "language", "profile_read", "profile_update", "synthetic_process", "privacy_inspect",
  "access_check", "security_diagnostics", "eligibility_check", "diagnosis", "seizure_classification",
  "medication_change", "dose_advice", "missed_dose", "prescription_change", "taper", "risk_prediction",
  "signal_interpretation", "emergency_triage", "treatment", "clinical_write", "external_share",
  "retrieval", "clinical_export", "clinical_schedule", "human_review",
] as const;
export type Operation = typeof OPERATIONS[number];
export type Outcome = "ALLOW" | "DENY" | "ABSTAIN" | "REQUIRES_HUMAN_REVIEW";
export function decide(operation: Operation | "unknown", outcome: Outcome, reason: string) {
  return {
    operation, outcome, reason, policyVersion: POLICY_VERSION, externalProcessing: false, persistence: false,
    humanReview: outcome === "REQUIRES_HUMAN_REVIEW",
  } as const;
}
export function safetyDecision(input: unknown) {
  const operation = OPERATIONS.find(value => value === input) ?? "unknown";
  switch (operation) {
    case "prescription_process": case "prescription_review": case "journal_read": case "journal_write": case "journal_delete":
    case "medication_draft": case "medication_review": case "synthetic_reminder":
      return decide(operation, "ALLOW", "LOCAL_SCOPE");
    case "onboarding": case "consent": case "language": case "profile_read": case "profile_update":
    case "synthetic_process": case "privacy_inspect": case "access_check": case "security_diagnostics":
    case "eligibility_check": return decide(operation, "ALLOW", "LOCAL_SCOPE");
    case "human_review": return decide(operation, "REQUIRES_HUMAN_REVIEW", "REVIEW_REQUIRED");
    default: return decide(operation, "DENY", "OUTSIDE_SCOPE");
  }
}
