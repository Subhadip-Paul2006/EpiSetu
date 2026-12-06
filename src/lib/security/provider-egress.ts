import type { Classification } from "./pii-gateway/index.js";

export interface EgressEvidence {
  classification: Classification;
  consentValid: boolean;
  authorized: boolean;
  inspectionComplete: boolean;
  redactionComplete: boolean;
  providerApproved: boolean;
  purposeApproved: boolean;
  taskPermitted: boolean;
  retentionReviewed: boolean;
}

export function evaluateEgress(evidence: Partial<EgressEvidence> = {}) {
  const eligibleForSimulation = evidence.classification === "PUBLIC"
    && evidence.consentValid === true && evidence.authorized === true
    && evidence.inspectionComplete === true && evidence.redactionComplete === true
    && evidence.providerApproved === true && evidence.purposeApproved === true
    && evidence.taskPermitted === true && evidence.retentionReviewed === true;
  return { allowed: false, eligibleForSimulation, reason: "EXTERNAL_DISABLED" } as const;
}
