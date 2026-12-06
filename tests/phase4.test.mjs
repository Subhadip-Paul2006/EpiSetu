import assert from "node:assert/strict";
import test from "node:test";
import { inspectImage, MAX_DOCUMENT_BYTES } from "../tgcloud/lib/prescription/intake.js";
import { createPrescriptionService } from "../tgcloud/lib/prescription/service.js";
import { fixtureOcr, fixtureExtraction, fixtureVerification } from "../tgcloud/lib/prescription/evidence.js";
import { SyntheticRevisionStore } from "../tgcloud/lib/security/synthetic-revisions.js";
import { SyntheticPatientStore } from "../tgcloud/lib/medication/domain.js";
import { createMedicationService } from "../tgcloud/lib/medication/service.js";
import { evaluateEgress } from "../tgcloud/lib/security/provider-egress.js";
import { evaluateFixtures } from "../scripts/evaluate-ocr-fixtures.mjs";

function image() {
  const bytes = new Uint8Array(58);
  const view = new DataView(bytes.buffer);
  bytes.set([66, 77]);
  for (const [offset, value] of [[2, 58], [10, 54], [14, 40], [18, 1], [22, 1], [34, 4]]) view.setUint32(offset, value, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  bytes.set([11, 22, 33, 44], 54);
  return { bytes, mime: "image/bmp" };
}

const rows = ["name: नमूना নমুনা", "strength: synthetic strength", "dose: synthetic dose",
  "frequency: synthetic frequency", "timing: synthetic timing"];
function setup(lines = rows, overrides = {}) {
  const upload = image();
  const store = new SyntheticRevisionStore();
  const medicationStore = new SyntheticPatientStore();
  const events = [];
  const scope = { adult: true, access: { actorId: "p1", patientId: "p1", role: "patient", consent: "accepted",
    expiresAt: Infinity, permissions: ["prescription:process", "prescription:review", "medication:draft", "medication:review"] } };
  scope.access.expiresAt = Date.now() + 60000;
  const resolve = async () => scope;
  const audit = event => events.push(event);
  const ocr = fixtureOcr(inspectImage("fixture", upload), { pagesProcessed: 1, status: "complete", language: "mixed",
    regions: lines.map((text, i) => ({ id: "r" + i, text, page: 0, bounds: [0, 0, 1, 1], confidence: text.includes("?") ? 0.4 : 0.99 })) });
  const options = { store, medicationStore, resolve, audit, ocr, extraction: fixtureExtraction, verification: fixtureVerification };
  return { upload, events, scope, options, run: createPrescriptionService({ ...options, ...overrides }) };
}
const process = (run, upload) => run("doc", { kind: "process", upload });

test("BMP intake checks format, size, shape and trailing material and strips metadata", () => {
  const upload = image();
  assert.deepEqual([...inspectImage("doc", upload).pixels], [11, 22, 33, 0]);
  for (const bytes of [new Uint8Array(), new Uint8Array(MAX_DOCUMENT_BYTES + 1), upload.bytes.slice(0, -1), new Uint8Array(58)]) {
    assert.equal(inspectImage("doc", { ...upload, bytes }), null);
  }
  const pdf = { ...upload, mime: "application/pdf" };
  assert.equal(inspectImage("doc", pdf), null);
  for (const [offset, value] of [[2, 59], [10, 55], [14, 12], [18, 0], [22, 0xffffffff], [30, 1], [34, 3]]) {
    const malformed = image();
    new DataView(malformed.bytes.buffer).setUint32(offset, value, true);
    assert.equal(inspectImage("doc", malformed), null);
  }
  assert.equal(inspectImage("doc", { ...upload, bytes: new Uint8Array([...upload.bytes, 0]) }), null);
  const view = new DataView(upload.bytes.buffer);
  view.setInt32(18, 4096, true);
  assert.equal(inspectImage("doc", upload), null);
});

test("synthetic provenance, concurrent duplicate processing, review and Phase 3 attestation", async () => {
  const { run, upload, scope, options } = setup();
  const medication = createMedicationService(options.medicationStore, options.resolve, options.audit);
  assert.equal((await medication("rx-doc", { kind: "draft", entry: {
    name: "Synthetic", strength: "fixture", dose: "fixture", frequency: "fixture", timing: "fixture",
    food: "NO_SPECIFIED_RELATIONSHIP", source: "PRESCRIPTION_TRANSCRIPTION", sourceReference: "rx-doc-v2", ambiguous: false,
  } })).ok, false);
  const results = await Promise.all([process(run, upload), process(run, upload)]);
  const [candidate] = results.filter(Boolean);
  assert.equal(results.filter(Boolean).length, 1);
  assert.equal(candidate.status, "awaiting_review");
  assert.equal(candidate.extracted.name.value, "नमूना নমুনা");
  assert.deepEqual(candidate.evidence.regions[0].bounds, [0, 0, 1, 1]);
  assert.equal((await run("doc", { kind: "retry", version: 1 })).version, 1);
  assert.equal(await run("doc", { kind: "handoff", version: 1 }), null);
  assert.equal((await run("doc", { kind: "review", version: 1 })).status, "reviewed");
  assert.equal(await run("doc", { kind: "handoff", version: 1 }), null);
  assert.equal((await run("doc", { kind: "handoff", version: 2 })).status, "sealed");
  assert.equal((await run("doc", { kind: "handoff", version: 3 })).version, 3);
  const state = await options.medicationStore.read("p1");
  assert.equal(state.records.length, 1);
  assert.equal(state.records[0].status, "DRAFT");
  assert.equal(state.records[0].entry.sourceReference, "rx-doc-v2");
  assert.equal(state.records[0].entry.food, "NO_SPECIFIED_RELATIONSHIP");
  assert.deepEqual(state.jobs, []);
  assert.equal((await medication("rx-doc", { kind: "review", version: 1 })).ok, true);
  assert.equal((await medication("rx-doc", { kind: "confirm", version: 1 })).ok, false);
  scope.verifiedInstruction = { recordId: "rx-doc", version: 2 };
  assert.equal((await medication("rx-doc", { kind: "confirm", version: 1 })).ok, false);
  scope.verifiedInstruction.version = 1;
  assert.equal((await medication("rx-doc", { kind: "confirm", version: 1 })).record.status, "CONFIRMED");
  scope.access.permissions.push("reminder:synthetic");
  const occurrence = { version: 1, local: "2099-01-01T08:00", zone: "UTC" };
  assert.equal((await medication("rx-doc", { kind: "queue", ...occurrence,
    retry: { maxFollowUps: 0, intervalMinutes: 15, quietHours: [0, 0] } })).ok, false);
  scope.verifiedOccurrence = { ...occurrence, recordId: "rx-doc" };
  let resolutions = 0;
  const revokedOccurrence = createMedicationService(options.medicationStore, async () => {
    resolutions++;
    return resolutions === 1 ? scope : { ...scope, verifiedOccurrence: undefined };
  }, options.audit);
  assert.equal((await revokedOccurrence("rx-doc", { kind: "queue", ...occurrence,
    retry: { maxFollowUps: 0, intervalMinutes: 15, quietHours: [0, 0] } })).ok, false);
  assert.deepEqual((await options.medicationStore.read("p1")).jobs, []);
});

test("conflict, ambiguity, missing data and patient dispute require versioned clarification", async () => {
  let trusted;
  const { run, upload, options } = setup([rows[0], "strength: 0.? synthetic", "strength: other",
    rows[2], rows[3]], { clarify: async () => trusted });
  const candidate = await process(run, upload);
  assert.ok(candidate.uncertain.includes("strength"));
  assert.ok(candidate.disagreements.includes("strength"));
  assert.ok(candidate.missing.includes("timing"));
  const reviewed = await run("doc", { kind: "review", version: 1, disputed: ["name"] });
  assert.deepEqual(reviewed.patientDisputes, ["name"]);
  assert.equal(reviewed.status, "clarification_required");
  assert.equal(await run("doc", { kind: "handoff", version: 2 }), null);
  trusted = { provenance: "synthetic-clinician", patientId: "p1", candidateId: "doc", version: 1,
    instruction: { name: "Synthetic", strength: "fixture strength", dose: "fixture dose", timing: "fixture time",
      frequency: "fixture frequency", food: "NO_SPECIFIED_RELATIONSHIP" } };
  assert.equal(await run("doc", { kind: "handoff", version: 2 }), null);
  trusted.version = 2;
  trusted.patientId = "other";
  assert.equal(await run("doc", { kind: "handoff", version: 2 }), null);
  trusted.patientId = "p1";
  trusted.candidateId = "other";
  assert.equal(await run("doc", { kind: "handoff", version: 2 }), null);
  trusted.candidateId = "doc";
  assert.equal((await run("doc", { kind: "handoff", version: 2 })).handoff.source, "CLINICIAN_CORRECTION");
  assert.equal((await options.medicationStore.read("p1")).records[0].status, "DRAFT");
});

test("labelled prescription fixtures align across four script strata", async () => {
  assert.deepEqual(await evaluateFixtures(), {
    dataset: "synthetic-layout-v1", samples: 4, supportedFields: 19, clarificationRequired: 1,
  });
});

test("processing rechecks consent after OCR, clears success pixels and fails closed on audit failure", async () => {
  const { options, upload, scope } = setup();
  let pixels;
  const run = createPrescriptionService({ ...options, ocr: { ...options.ocr, async extract(input) {
    pixels = input.pixels;
    const result = await options.ocr.extract(input);
    scope.access.consent = "withdrawn";
    return result;
  } }, extraction: { ...fixtureExtraction, extract: () => assert.fail("withdrawal must stop extraction") } });
  assert.equal(await process(run, upload), null);
  assert.ok(pixels.every(value => value === 0));
  assert.deepEqual(await options.store.read("p1", "doc"), []);
  scope.access.consent = "accepted";
  const auditFailure = createPrescriptionService({ ...options, audit() { throw Error("fixture audit failed"); } });
  assert.equal(await process(auditFailure, upload), null);
  assert.deepEqual(await options.store.read("p1", "doc"), []);
});

test("prescription review and sealing require owner permissions", async () => {
  const { options, upload, scope, run } = setup();
  await process(run, upload);
  const other = createPrescriptionService({ ...options, resolve: async () => ({
    ...scope, access: { ...scope.access, patientId: "p2", actorId: "p2" },
  }) });
  assert.equal(await other("doc", { kind: "view" }), null);
  assert.equal(await other("doc", { kind: "review", version: 1 }), null);
  scope.access.permissions = ["prescription:process"];
  assert.equal(await run("doc", { kind: "review", version: 1 }), null);
  scope.access.permissions.push("prescription:review");
  assert.equal((await run("doc", { kind: "review", version: 1 })).status, "reviewed");
  assert.equal(await run("doc", { kind: "handoff", version: 2 }), null);
  assert.equal((await options.store.read("p1", "doc")).at(-1).status, "reviewed");
});

test("schema errors, wrong regions and unsupported claims cannot clear verification", async () => {
  const adapter = extract => ({ ...fixtureExtraction, extract });
  const wrong = setup(rows, { extraction: adapter(async () => ({ name: { region: "r1", start: 10, value: "synthetic strength" },
    strength: { region: "absent", start: 0, value: "made up" } })) });
  const result = await process(wrong.run, wrong.upload);
  assert.ok(result.disagreements.includes("name"));
  assert.equal(result.extracted.strength, undefined);
  assert.ok(result.uncertain.includes("strength"));
  const malformed = setup(rows, { extraction: adapter(async () => ({ unexpected: 1 })) });
  assert.equal(await process(malformed.run, malformed.upload), null);
  const badVerifier = setup(rows, { verification: { ...fixtureVerification, verify: async () => ["unsupported_claim"] } });
  assert.equal(await process(badVerifier.run, badVerifier.upload), null);
});

test("PII, secret, unknown inspection context and revoked access stop before extraction", async () => {
  const extraction = { ...fixtureExtraction, extract: async () => assert.fail("must remain gated") };
  for (const line of ["name: sample@example.invalid", "name: api_key=synthetic-fixture"]) {
    const fixture = setup([line], { extraction });
    assert.equal(await process(fixture.run, fixture.upload), null);
    assert.ok(fixture.events.some(event => event.reason === "EXACT_TEXT_INSPECTION_FAILED"));
    assert.ok(!JSON.stringify(fixture.events).includes(line));
  }
  const fixture = setup(rows, { extraction });
  fixture.scope.known = { names: [null] };
  assert.equal(await process(fixture.run, fixture.upload), null);
  fixture.scope.access.consent = "withdrawn";
  assert.equal(await process(fixture.run, fixture.upload), null);
  assert.equal(evaluateEgress({ classification: "SENSITIVE_HEALTH" }).allowed, false);
});

test("OCR failure clears the owned pixel buffer and a fresh request can retry", async () => {
  const { options, upload } = setup();
  let buffer;
  const run = createPrescriptionService({ ...options, ocr: { ...options.ocr, async extract(image) {
    buffer = image.pixels;
    throw Error("synthetic failure");
  } } });
  assert.equal(await process(run, upload), null);
  assert.deepEqual([...buffer], [0, 0, 0, 0]);
  const retry = createPrescriptionService(options);
  const wrong = image();
  wrong.bytes[54] = 1;
  assert.equal(await process(retry, wrong), null);
  assert.equal((await process(retry, upload)).version, 1);
});

