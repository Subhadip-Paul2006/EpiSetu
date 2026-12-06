import test from "node:test";
import assert from "node:assert/strict";
import { inspectAndRedact } from "../tgcloud/lib/security/pii-gateway/index.js";
import { evaluateEgress } from "../tgcloud/lib/security/provider-egress.js";
import { evaluateLocal } from "../tgcloud/lib/security/local-boundary.js";
import { safetyDecision } from "../tgcloud/lib/safety/operation-policy.js";

test("multilingual identities and supported patterns redact without stripping health context", () => {
  const names = ["Test Person", "नमूना व्यक्ति", "নমুনা ব্যক্তি"];
  const address = "Synthetic Street 42";
  const identifiers = [...names, address, "fixture@example.invalid", "+1 202 555 0100",
    "99999 00000", "१२३४ ५६७८ ९०१२", "১২৩৪ ৫৬৭৮ ৯০১২", "ABCDE0000Z", "Telegram chat id: -12345"];
  const result = inspectAndRedact(identifiers.join("\n") + "\nlevetiracetam 500 mg, 2026-12-05", "SENSITIVE_HEALTH", { names, addresses: [address] });
  assert.equal(result.classification, "SENSITIVE_HEALTH");
  assert.equal(result.complete, true);
  for (const value of identifiers) assert.ok(!result.redactedText.includes(value));
  assert.match(result.redactedText, /levetiracetam 500 mg, 2026-12-05/);
});

test("secrets and uncertain or malformed input cannot clear inspection", () => {
  const fixtures = ["Authorization: Bearer fixture-only", "API_KEY=fixture-only",
    "123456:" + "x".repeat(28), "-----BEGIN PRIVATE KEY-----\nfixture"];
  for (const value of fixtures) {
    const result = inspectAndRedact(value, "INTERNAL");
    assert.equal(result.classification, "SECRET");
    assert.equal(result.complete, false);
    assert.equal(result.redactedText, "[REDACTED]");
  }
  for (const value of ["", null, "x".repeat(16001), "address: unresolved"]) {
    assert.equal(inspectAndRedact(value, "INTERNAL").complete, false);
  }
  assert.equal(inspectAndRedact("sample", "PUBLIC", {names: "invalid"}).complete, false);
});

test("all evidence is required even for synthetic egress simulation", () => {
  const evidence = { classification: "PUBLIC", consentValid: true, authorized: true,
    inspectionComplete: true, redactionComplete: true, providerApproved: true,
    purposeApproved: true, taskPermitted: true, retentionReviewed: true };
  assert.equal(evaluateEgress().allowed, false);
  assert.deepEqual(evaluateEgress(evidence), { allowed: false, eligibleForSimulation: true, reason: "EXTERNAL_DISABLED" });
  for (const key of Object.keys(evidence)) {
    assert.equal(evaluateEgress({ ...evidence, [key]: key === "classification" ? "UNKNOWN" : false }).eligibleForSimulation, false);
  }
});

const actor = { actorId: "fixture-a", patientId: "fixture-a", role: "patient",
  consent: "accepted", permissions: ["synthetic:process", "privacy:inspect"], expiresAt: 2 };
const payload = { text: "fixture@example.invalid", classification: "INTERNAL" };
const request = { operation: "synthetic_process", payload };
test("protected processing requires a current, entitled patient with matching identity", async () => {
  const audit = [];
  let current = actor;
  const run = () => evaluateLocal(request, async () => current, event => audit.push(event), () => 1);
  assert.equal((await run()).inspection.redactedText, "[REDACTED]");
  for (const change of [{ patientId: "fixture-b" }, { role: "caregiver" }, { role: "unknown" },
    { permissions: [] }, { expiresAt: 1 }, { actorId: null }, { consent: "withdrawn" }]) {
    current = { ...actor, ...change };
    const result = await run();
    assert.equal(result.decision.outcome, "DENY");
    assert.equal(result.inspection, undefined);
  }
  const serialized = JSON.stringify(audit);
  for (const value of [payload.text, actor.actorId, "fixture-b"]) assert.ok(!serialized.includes(value));
  assert.equal(audit[0].timestamp, "1970-01-01T00:00:00.001Z");
});

test("typed safety rejects clinical decisions and review does not authorize operations", async () => {
  for (const operation of ["diagnosis", "seizure_classification", "medication_change", "risk_prediction",
    "emergency_triage", "clinical_write", "external_share", "retrieval", "clinical_export", "clinical_schedule", "custom-secret"]) {
    assert.equal(safetyDecision(operation).outcome, "DENY");
  }
  assert.equal(safetyDecision("onboarding").outcome, "ALLOW");
  assert.equal(safetyDecision("human_review").humanReview, true);
  const events = [];
  const event = value => events.push(value);
  const run = payload => evaluateLocal({ operation: "privacy_inspect", payload }, async () => actor, event, () => 1);
  assert.equal((await run({ ...payload, classification: "UNKNOWN" })).decision.outcome, "REQUIRES_HUMAN_REVIEW");
  assert.equal((await run({ ...payload, text: "password=fixture-secret" })).decision.reason, "SECRET_DETECTED");
  assert.ok(!JSON.stringify(events).includes("fixture-secret"));
  assert.equal((await evaluateLocal(request, async () => { throw new Error("fixture-secret"); }, event)).decision.reason, "POLICY_ERROR");
  assert.equal((await evaluateLocal(request, async () => actor, () => { throw new Error("fixture-secret"); }, () => 1)).decision.reason, "AUDIT_ERROR");
  assert.equal((await evaluateLocal(request, async () => actor, async () => { throw new Error("fixture-secret"); }, () => 1)).decision.reason, "AUDIT_ERROR");
});
