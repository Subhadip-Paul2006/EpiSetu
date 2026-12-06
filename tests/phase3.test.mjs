import test from "node:test";
import assert from "node:assert/strict";
import { SyntheticPatientStore } from "../tgcloud/lib/medication/domain.js";
import { createMedicationService } from "../tgcloud/lib/medication/service.js";
import { resolveWallTime } from "../tgcloud/lib/medication/time.js";

const entry = { name: "Synthetic Fixture", strength: "fixture-strength", dose: "  fixture dose  ",
  frequency: "fixture frequency", timing: "fixture timing", food: "WITH_FOOD",
  source: "PRESCRIPTION_TRANSCRIPTION", sourceReference: "fixture-ref", ambiguous: false };
const plan = { version: 1, local: "2026-12-06T01:00", zone: "UTC",
  retry: { maxFollowUps: 1, intervalMinutes: 15, quietHours: [22, 6] } };
function setup(patient = "fixture") {
  const store = new SyntheticPatientStore();
  const events = [];
  const scope = { access: { actorId: patient, patientId: patient, role: "patient",
    consent: "accepted", expiresAt: Infinity, permissions: ["medication:draft", "medication:review", "reminder:synthetic"] } };
  scope.access.expiresAt = Date.parse("2027-01-01");
  let now = Date.parse("2026-12-06T00:00Z");
  const service = createMedicationService(store, async () => scope, e => { events.push(e); }, () => now);
  const run = command => service("fixture-record", command);
  return { store, scope, events, run, setTime: iso => { now = Date.parse(iso); } };
}
async function confirmed(s) {
  assert.equal((await s.run({ kind: "draft", entry })).record.status, "DRAFT");
  assert.equal((await s.run({ kind: "review", version: 1 })).record.status, "PENDING_REVIEW");
  assert.equal((await s.run({ kind: "confirm", version: 1 })).ok, false);
  s.scope.verifiedInstruction = { recordId: "fixture-record", version: 1 };
  assert.equal((await s.run({ kind: "confirm", version: 1 })).record.status, "CONFIRMED");
  s.scope.verifiedOccurrence = { recordId: "fixture-record", ...plan };
}

test("manual entry preserves wording and blocks missing or ambiguous instructions", async () => {
  const s = setup();
  assert.equal((await s.run({ kind: "draft", entry: { ...entry, name: "" } })).ok, false);
  const result = await s.run({ kind: "draft", entry: { ...entry, food: "UNKNOWN", frequency: "unknown" } });
  assert.equal(result.record.entry.dose, entry.dose);
  assert.equal(result.record.status, "NEEDS_CLINICIAN_CLARIFICATION");
  assert.equal((await s.run({ kind: "confirm", version: 1 })).ok, false);
  assert.equal((await s.run({ kind: "queue", ...plan })).ok, false);
});

test("concurrent writes preserve history and invalidate stale jobs", async () => {
  const s = setup();
  await confirmed(s);
  assert.equal((await s.run({ kind: "preview", ...plan })).ok, true);
  assert.equal((await s.store.read("fixture")).jobs.length, 0);
  assert.equal((await s.run({ kind: "queue", ...plan, zone: "Asia/Kolkata" })).ok, false);
  await Promise.all(Array.from({ length: 10 }, () => s.run({ kind: "queue", ...plan })));
  const [job] = (await s.store.read("fixture")).jobs;
  assert.equal((await s.store.read("fixture")).jobs.length, 1);
  const results = await Promise.all(["one", "two"].map(additional => s.run({ kind: "draft", expectedVersion: 1, entry: { ...entry, additional } })));
  assert.equal(results.filter(r => r.ok).length, 1);
  const state = await s.store.read("fixture");
  assert.deepEqual(state.records.map(r => [r.version, r.status]), [[1, "SUPERSEDED"], [2, "DRAFT"]]);
  assert.equal(state.jobs[0].status, "CANCELLED");
  assert.equal((await s.run({ kind: "sent", jobId: job.id, attempt: 0 })).ok, false);
  assert.equal((await s.run({ kind: "deactivate", version: 2 })).record.status, "INACTIVE");
});

test("delivery does not acknowledge medication and retry budget is finite", async () => {
  const s = setup();
  await confirmed(s);
  const job = (await s.run({ kind: "queue", ...plan })).jobs[0];
  const act = (kind, attempt) => s.run({ kind, attempt, jobId: job.id });
  assert.equal((await act("sent", 0)).ok, false);
  s.setTime("2026-12-06T01:00Z");
  assert.equal((await act("failed", 0)).jobs[0].status, "DELIVERY_FAILED");
  s.setTime("2026-12-06T01:15Z");
  assert.equal((await act("sent", 1)).jobs[0].status, "EXPIRED"); // quiet hours apply to retries
  assert.equal((await act("taken", 2)).ok, false);
});

test("snooze and explicit acknowledgement are separate from delivery", async () => {
  for (const [action, status] of [["taken", "ACKNOWLEDGED_TAKEN"], ["not_taken", "ACKNOWLEDGED_NOT_TAKEN"]]) {
    const s = setup();
    await confirmed(s);
    const job = (await s.run({ kind: "queue", ...plan, retry: { ...plan.retry, quietHours: [0, 0] } })).jobs[0];
    const act = (kind, attempt) => s.run({ kind, attempt, jobId: job.id });
    s.setTime("2026-12-06T01:00Z");
    assert.equal((await act("sent", 0)).jobs[0].status, "SENT");
    assert.equal((await act("sent", 0)).ok, false);
    s.setTime("2026-12-06T01:15Z");
    assert.equal((await act("snooze", 1)).jobs[0].dueAtUtc, job.dueAtUtc);
    s.setTime("2026-12-06T01:30Z");
    assert.equal((await act("sent", 1)).jobs[0].status, "SENT");
    assert.equal((await act(action, 2)).jobs[0].status, status);
    assert.equal((await act(action, 2)).ok, false);
  }
});

test("policy rejects risky inputs, withdrawn consent, cross-user access and adapter failures", async () => {
  const s = setup();
  for (const additional of ["fixture@example.invalid", "password=fixture-secret", "address: unresolved"]) {
    assert.equal((await s.run({ kind: "draft", entry: { ...entry, additional } })).ok, false);
  }
  const access = { ...s.scope.access };
  for (const change of [{ consent: "withdrawn" }, { patientId: "other" }, { role: "caregiver" },
    { expiresAt: 0 }, { permissions: [] }]) {
    s.scope.access = { ...access, ...change };
    assert.equal((await s.run({ kind: "draft", entry })).ok, false);
  }
  assert.equal((await s.store.read("fixture")).records.length, 0);
  assert.ok(!JSON.stringify(s.events).includes("fixture-secret"));
  for (const fail of ["resolver", "audit"]) {
    const run = createMedicationService(s.store, async () => {
      if (fail === "resolver") throw Error();
      return { access };
    }, () => { throw Error(); }, () => Date.parse("2026-12-06"));
    assert.equal((await run("fixture-record", { kind: "draft", entry })).ok, false);
  }
});

test("ten patients share one store without sharing records", async () => {
  const store = new SyntheticPatientStore();
  await Promise.all(Array.from({ length: 10 }, async (_, i) => {
    const s = setup("fixture-" + i);
    const run = createMedicationService(store, async () => s.scope, () => {}, () => Date.parse("2026-12-06"));
    assert.equal((await run("same-id", { kind: "draft", entry })).ok, true);
  }));
  for (let i = 0; i < 10; i++) {
    const { records } = await store.read("fixture-" + i);
    assert.equal(records.length, 1);
    assert.equal(records[0].patientId, "fixture-" + i);
  }
});

test("explicit local time resolves UTC and day rollover, rejecting DST gaps and folds", () => {
  assert.equal(resolveWallTime("2026-12-06T00:15", "UTC"), "2026-12-06T00:15:00.000Z");
  assert.equal(resolveWallTime("2026-12-06T00:15", "Asia/Kolkata"), "2026-12-05T18:45:00.000Z");
  assert.equal(resolveWallTime("2026-12-06T00:15", "Asia/Dhaka"), "2026-12-05T18:15:00.000Z");
  assert.equal(resolveWallTime("2026-03-08T02:30", "America/New_York"), null);
  assert.equal(resolveWallTime("2026-11-01T01:30", "America/New_York"), null);
  assert.equal(resolveWallTime("2026-12-06T00:15", "Invalid/Zone"), null);
});
