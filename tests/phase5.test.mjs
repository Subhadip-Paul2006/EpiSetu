import assert from "node:assert/strict";
import test from "node:test";
import { createJournalService } from "../tgcloud/lib/journal/service.js";
import { formatJournalInstant, journalMessages } from "../tgcloud/lib/journal/messages.js";
import { SyntheticRevisionStore } from "../tgcloud/lib/security/synthetic-revisions.js";
import { SyntheticPatientStore } from "../tgcloud/lib/medication/domain.js";

const clock = () => Date.parse("2026-12-06T02:00:00Z");
function scope(patientId) {
  return { adult: true, access: { actorId: patientId, patientId, role: "patient", consent: "accepted",
    expiresAt: clock() + 60000, permissions: ["journal_read", "journal_write", "journal_delete"].map(p => p.replace("_", ":")) } };
}
function setup() {
  const stores = Object.fromEntries(["seizure", "sleep", "side-effect"].map(kind => [kind, new SyntheticRevisionStore()]));
  const medicationStore = new SyntheticPatientStore();
  const events = [];
  const options = { stores, medicationStore, clock, audit: event => events.push(event) };
  const identity = scope("patient-a");
  const resolve = async () => identity;
  return { options, events, identity, resolve, run: createJournalService({ ...options, resolve }) };
}
const start = (run, id, report, extra = {}) => run(report.kind, id, { kind: "start", report, ...extra });
const command = (run, kind, id, op, version) => run(kind, id, { kind: op, version });

test("seizure timeline keeps unknown values and exact multilingual patient narrative through review", async () => {
  const { run } = setup();
  const narrative = "  अभ्यास — কথাটি মনে নেই। Synthetic note 🙂  ";
  const report = { kind: "seizure", narrative, date: "2026-12-05", time: "23:59", zone: "Asia/Kolkata" };
  const { record } = await start(run, "event", report);
  assert.deepEqual(record.reported, report);
  assert.deepEqual(record.reporter, { actorId: "patient-a", attribution: "patient_reported" });
  assert.equal(record.createdAt, "2026-12-06T02:00:00.000Z");
  assert.equal(record.status, "draft");
  assert.equal(record.reported.duration, undefined);
  assert.equal(await command(run, "seizure", "event", "confirm", 1), null);
  assert.equal((await command(run, "seizure", "event", "review", 1)).record.status, "reviewed");
  const confirmed = (await command(run, "seizure", "event", "confirm", 2)).record;
  assert.equal(confirmed.status, "confirmed");
  assert.deepEqual(JSON.parse(JSON.stringify(confirmed)).reported, report);
  assert.equal(await start(run, "invalid-date", { ...report, date: "2026-02-30" }), null);
  assert.equal(await start(run, "inferred", { ...report, diagnosis: "fixture" }), null);
});

test("partial drafts, bounded texts, cancellation and language fallback", async () => {
  const { run } = setup();
  const { record } = await start(run, "partial", { kind: "seizure" });
  assert.deepEqual(record.reported, { kind: "seizure" });
  await command(run, "seizure", "partial", "review", 1);
  assert.equal(await command(run, "seizure", "partial", "confirm", 2), null);
  assert.equal((await command(run, "seizure", "partial", "cancel", 2)).record.status, "cancelled");
  assert.equal(await start(run, "empty", { kind: "seizure", narrative: " " }), null);
  assert.equal(await start(run, "large", { kind: "seizure", narrative: "ক".repeat(4001) }), null);
  assert.equal((await start(run, "limit", { kind: "seizure", narrative: "क".repeat(4000) })).record.reported.narrative.length, 4000);
  assert.match(journalMessages("hi").review, /[\u0900-\u097f]/);
  assert.match(journalMessages("bn").review, /[\u0980-\u09ff]/);
  assert.deepEqual(journalMessages("other"), journalMessages("en"));
  const instant = "2026-12-06T02:00:00.000Z";
  assert.match(formatJournalInstant(instant, "Asia/Kolkata", "other"), /07:30/);
  assert.match(formatJournalInstant(instant, "Asia/Dhaka", "bn"), /[০-৯]/);
  assert.equal(formatJournalInstant(instant, "unknown", "hi"), null);
});

test("caregiver provenance records a patient relay while delegated and minor sessions are refused", async () => {
  const { run, identity } = setup();
  const report = { kind: "seizure", narrative: "Fixture observation relayed by patient" };
  const { record } = await start(run, "relay", report, { caregiverRelay: true });
  assert.deepEqual(record.reporter, { actorId: "patient-a", attribution: "caregiver_report_relayed_by_patient" });
  identity.access.role = "caregiver";
  assert.equal(await command(run, "seizure", "relay", "view"), null);
  identity.access.role = "patient";
  identity.adult = false;
  assert.equal(await command(run, "seizure", "relay", "view"), null);
});

test("correction preserves history and stale concurrent edits cannot overwrite one another", async () => {
  const { run } = setup();
  const original = { kind: "seizure", narrative: "पहली प्रविष्टि" };
  await start(run, "correct", original);
  await command(run, "seizure", "correct", "review", 1);
  await command(run, "seizure", "correct", "confirm", 2);
  const report = { ...original, narrative: "সংশোধিত লেখা" };
  const correct = { kind: "correct", version: 3, report };
  const changes = await Promise.all([run("seizure", "correct", correct), run("seizure", "correct", correct)]);
  assert.equal(changes.filter(Boolean).length, 1);
  assert.equal(changes.find(Boolean).record.correctsVersion, 3);
  const current = await command(run, "seizure", "correct", "view");
  assert.equal(current.record.status, "draft");
  assert.equal(current.confirmed.reported.narrative, original.narrative);
  await command(run, "seizure", "correct", "review", 4);
  await command(run, "seizure", "correct", "confirm", 5);
  const { record, history } = await command(run, "seizure", "correct", "history");
  assert.equal(record.version, 6);
  assert.equal(record.reported.narrative, report.narrative);
  assert.deepEqual(history.map(row => row.version), [1, 2, 3, 4, 5, 6]);
  assert.equal(history[2].reported.narrative, original.narrative);
});

test("sleep duration crosses midnight and DST while gaps, folds and invalid order fail closed", async () => {
  const { run } = setup();
  const report = { kind: "sleep", date: "2026-03-07", zone: "America/New_York",
    bedtime: "2026-03-07T23:00", wakeTime: "2026-03-08T07:00", notes: "ঘুমের নোট" };
  assert.deepEqual((await start(run, "spring", report)).record.calculated, {
    bedtimeUtc: "2026-03-08T04:00:00.000Z", wakeTimeUtc: "2026-03-08T11:00:00.000Z", elapsedMinutes: 420,
  });
  assert.equal(await start(run, "gap", { ...report, wakeTime: "2026-03-08T02:30" }), null);
  assert.equal(await start(run, "fold", { ...report, bedtime: "2026-11-01T01:30" }), null);
  assert.equal(await start(run, "reverse", { ...report, wakeTime: "2026-03-07T21:00" }), null);
  const { record } = await start(run, "partial", { ...report, wakeTime: undefined });
  assert.equal(record.calculated, undefined);
  assert.equal(record.reported.wakeTime, undefined);
  await command(run, "sleep", "spring", "review", 1);
  await command(run, "sleep", "spring", "confirm", 2);
  assert.equal((await start(run, "linked", { kind: "seizure", sleepId: "spring" })).record.reported.sleepId, "spring");
});

test("side-effect association is optional, patient attributed and tied to a confirmed medication revision", async () => {
  const { options, run } = setup();
  const report = { kind: "side-effect", narrative: "Synthetic symptom note", severity: "NOT_SURE" };
  assert.equal((await start(run, "unlinked", report)).record.association, undefined);
  const medication = { id: "med-fixture", version: 1 };
  assert.equal(await start(run, "linked", { ...report, medication }), null);
  const row = { ...medication, patientId: "patient-a", status: "CONFIRMED", confirmation: { clinicianInstructionVerified: true } };
  await options.medicationStore.compareAndSet("patient-a", 0, { revision: 1, records: [row], jobs: [] });
  const { record } = await start(run, "linked", { ...report, medication });
  assert.equal(record.association, "patient_reported_possible_association");
  assert.deepEqual(record.reported.medication, medication);
  assert.equal(record.reported.severity, "NOT_SURE");
  assert.equal(await start(run, "stale", { ...report, medication: { ...medication, version: 2 } }), null);
  assert.equal(await start(run, "severity", { ...report, severity: "CLINICAL_SCORE" }), null);
  await command(run, "side-effect", "linked", "review", 1);
  await options.medicationStore.compareAndSet("patient-a", 1, { revision: 2, records: [{ ...row, status: "SUPERSEDED" }], jobs: [] });
  assert.equal(await command(run, "side-effect", "linked", "confirm", 2), null);
});

test("ten concurrent synthetic patients and concurrent distinct writes isolate records and audit", async () => {
  const { options, events, run } = setup();
  const users = Array.from({ length: 10 }, (_, i) => createJournalService({ ...options, resolve: async () => scope("p" + i) }));
  const written = await Promise.all(users.map((service, i) => start(service, "same", { kind: "seizure", narrative: "Observation " + i })));
  assert.deepEqual(written.map(result => result.record.patientId), users.map((_, i) => "p" + i));
  const read = await Promise.all(users.map(service => command(service, "seizure", "same", "view")));
  assert.deepEqual(read.map(result => result.record.reported.narrative), users.map((_, i) => "Observation " + i));
  assert.equal(await command(run, "seizure", "same", "view"), null);
  const distinct = await Promise.all(["one", "two"].map(id => start(run, id, { kind: "sleep", notes: "Fixture" })));
  assert.deepEqual(distinct.map(result => result.record.version), [1, 1]);
  assert.equal(events.filter(event => event.operation === "journal_write").length, 36);
  assert.equal(events.filter(event => event.operation === "journal_read").length, 21);
  assert.ok(events.every(event => event.outcome === "ALLOW" && event.eventType === "policy_decision"));
  assert.doesNotMatch(JSON.stringify(events), /Observation|patient-a|Fixture/);
});

test("withdrawal, privacy and audit failures deny mutation and deletion erases payload history", async () => {
  const { run, options, identity, events, resolve } = setup();
  const report = { kind: "seizure", narrative: "Fixture wording" };
  await start(run, "event", report);
  identity.access.consent = "withdrawn";
  assert.equal(await command(run, "seizure", "event", "review", 1), null);
  assert.equal(await command(run, "seizure", "event", "delete", 1), null);
  identity.access.consent = "accepted";
  identity.known = { names: [null] };
  assert.equal(await command(run, "seizure", "event", "view"), null);
  delete identity.known;
  assert.equal(await start(run, "pii", { ...report, narrative: "demo@example.invalid" }), null);
  assert.ok(events.some(event => event.reason === "EXACT_TEXT_INSPECTION_FAILED"));
  const fails = createJournalService({ ...options, resolve, audit: () => { throw Error("fixture audit"); } });
  assert.equal(await command(fails, "seizure", "event", "delete", 1), null);
  assert.equal((await command(run, "seizure", "event", "delete", 1)).deleted, true);
  assert.deepEqual(await options.stores.seizure.read("patient-a", "event"), []);
  assert.equal(await command(run, "seizure", "event", "history"), null);
  assert.equal(await start(run, "event", report), null);
});

test("metadata-only entries stay unconfirmed and a meaningful partial save can be confirmed", async () => {
  const { run } = setup();
  const reports = [
    { kind: "seizure", date: "2026-12-05", time: "23:59" },
    { kind: "sleep", date: "2026-12-05", zone: "UTC" },
    { kind: "side-effect", severity: "NOT_SURE" },
  ];
  for (const [i, report] of reports.entries()) {
    const id = "metadata-" + i;
    assert.equal((await start(run, id, report)).record.status, "draft");
    const saved = await run(report.kind, id, { kind: "save", version: 1, report });
    assert.equal(saved.record.version, 2);
    assert.equal(await run(report.kind, id, { kind: "save", version: 1, report }), null);
    await command(run, report.kind, id, "review", 2);
    assert.equal(await command(run, report.kind, id, "confirm", 3), null);
  }
  await start(run, "notes", { kind: "sleep" });
  const report = { kind: "sleep", notes: "  ঘুম ভেঙেছিল।  " };
  assert.deepEqual((await run("sleep", "notes", { kind: "save", version: 1, report })).record.reported, report);
  await command(run, "sleep", "notes", "review", 2);
  const confirmed = (await command(run, "sleep", "notes", "confirm", 3)).record;
  assert.equal(confirmed.status, "confirmed");
  assert.equal(confirmed.calculated, undefined);
});

test("sleep rejects incompatible dates and a timestamp without a zone", async () => {
  const { run } = setup();
  const bedtime = "2026-12-05T23:00";
  assert.equal(await start(run, "no-zone", { kind: "sleep", bedtime }), null);
  assert.equal(await start(run, "wrong-date", { kind: "sleep", bedtime, zone: "UTC", date: "2026-12-06" }), null);
  assert.equal((await start(run, "no-extra-date", { kind: "sleep", bedtime, zone: "UTC" })).record.reported.date, undefined);
});

test("side-effect confirmation rejects cross-patient medication data and deleted targets", async () => {
  const { options, run } = setup();
  const medication = { id: "fixture-med", version: 1 };
  const report = { kind: "side-effect", narrative: "Fictional note", medication };
  const record = { ...medication, patientId: "patient-b", status: "CONFIRMED",
    confirmation: { clinicianInstructionVerified: true } };
  const write = (expected, records) => options.medicationStore.compareAndSet("patient-a", expected,
    { revision: expected + 1, records, jobs: [] });
  assert.equal(await write(0, [record]), true);
  assert.equal(await start(run, "wrong-owner", report), null);
  assert.equal(await write(1, [{ ...record, patientId: "patient-a" }]), true);
  assert.ok(await start(run, "effect", report));
  await command(run, "side-effect", "effect", "review", 1);
  assert.equal(await write(2, []), true);
  assert.equal(await command(run, "side-effect", "effect", "confirm", 2), null);
});

