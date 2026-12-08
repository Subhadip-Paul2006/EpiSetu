import { test } from "node:test";
import assert from "node:assert/strict";
import { createApplication } from "../tgcloud/lib/application/router.js";
import { SyntheticConversationStore } from "../tgcloud/lib/application/conversation.js";
import { createSyntheticWorkflows } from "../tgcloud/lib/application/workflows.js";
import { MemoryRepository } from "../tgcloud/lib/memory-repository.js";
import { SyntheticPatientStore } from "../tgcloud/lib/medication/domain.js";
import { SyntheticRevisionStore } from "../tgcloud/lib/security/synthetic-revisions.js";
import { fixtureOcr, fixtureExtraction, fixtureVerification } from "../tgcloud/lib/prescription/evidence.js";
import { inspectImage } from "../tgcloud/lib/prescription/intake.js";
import { dispatchCallback, dispatchMessage } from "../tgcloud/lib/telegram-transport.js";

function harness({ ambiguous = false, live = false } = {}) {
  const repo = new MemoryRepository(), store = new SyntheticConversationStore(), medication = new SyntheticPatientStore();
  const journals = { seizure: new SyntheticRevisionStore(), sleep: new SyntheticRevisionStore(), "side-effect": new SyntheticRevisionStore() };
  const prescriptions = new SyntheticRevisionStore(), audits = [], notifications = [];
  const sessionProof = new Map(), clarification = new Map();
  let sequence = 0, now = Date.parse("2026-12-08T10:00:00Z"), received = 0;
  const clock = () => now;
  const bytes = new Uint8Array(58), header = new DataView(bytes.buffer);
  bytes.set([66, 77]);
  for (const [offset, value] of [[2, 58], [10, 54], [14, 40], [18, 1], [22, 1]]) header.setUint32(offset, value, true);
  header.setUint16(26, 1, true);
  header.setUint16(28, 24, true);
  const upload = { mime: "image/bmp", bytes };
  const lines = ["name: Fictional-X", "strength: synthetic strength", "dose: synthetic dose",
    "frequency: fixture", ambiguous ? "timing: ?" : "timing: fixture"];
  const ocr = fixtureOcr(inspectImage("fixture", upload), {
    pagesProcessed: 1, status: "complete", language: "en",
    regions: lines.map((text, i) => ({ id: "r" + i, text, page: 0, bounds: [0, 0, 1, 1], confidence: .99, uncertain: text.endsWith("?") })),
  });
  const resolve = async (actor, session) => ({
    telegramActor: actor, consentVersion: session.consentVersion, consentAt: session.consentAt, adult: true,
    access: { actorId: "p" + actor, patientId: "p" + actor, role: "patient", consent: "accepted", expiresAt: now + 60000,
      permissions: ["journal:read", "journal:write", "journal:delete", "medication:draft", "medication:review",
        "prescription:review", "prescription:process", "reminder:synthetic"] },
    ...sessionProof.get(actor),
  });
  const execute = createSyntheticWorkflows({ medication, journals, audit: event => audits.push(event), clock,
    prescriptions: { store: prescriptions, ocr, extraction: fixtureExtraction, verification: fixtureVerification,
      clarify: async patient => clarification.get(patient) ?? null },
    document: { async fixture(message) { received++; return message.document?.fixture === true ? upload : null; } },
  });
  const mode = live ? { kind: "onboarding-only" } : { kind: "synthetic", store, resolve, execute };
  let bot;
  const restart = () => { bot = createApplication(repo, mode, clock); };
  restart();
  const api = { async sendMessage(reply) { notifications.push(reply); }, async answerCallbackQuery(reply) { notifications.push(reply); } };
  function message(actor, payload) {
    return { from: { id: actor }, chat: { id: actor, type: "private" }, message_id: ++sequence,
      ...(typeof payload === "string" ? { text: payload } : payload) };
  }
  const callback = (actor, data) => ({ id: "f" + ++sequence, from: { id: actor }, data,
    message: { chat: { id: actor, type: "private" } } });
  async function send(actor, payload) {
    await dispatchMessage(api, bot, message(actor, payload));
    return notifications.at(-1);
  }
  async function tap(actor, data) {
    await dispatchCallback(api, bot, callback(actor, data));
    return notifications.at(-1);
  }
  async function onboard(actor, lang = "en", role = "patient", age = "adult") {
    await send(actor, "/start");
    const choose = async action => tap(actor, action + "~" + (await repo.read(actor)).promptToken);
    await choose("lang:" + lang);
    await choose("consent:yes");
    await send(actor, "/skip");
    await choose("role:" + role);
    await choose("age:" + age);
    if (age === "adult") await choose("tz:UTC");
  }
  return { repo, store, medication, journals, prescriptions, audits, notifications, sessionProof, clarification,
    send, tap, onboard, restart, message, callback, bot: () => bot, received: () => received,
    expire: () => { now += 11 * 60 * 1000; } };
}
function button(reply, action) {
  const value = reply.reply_markup?.inline_keyboard.flat().find(row => row.callback_data.endsWith(":" + action))?.callback_data;
  assert.ok(value, "Missing " + action + " button in " + reply.text);
  return value;
}
async function input(h, id, command, value) {
  const menu = await h.send(id, command);
  await h.tap(id, button(menu, "edit"));
  return h.send(id, value);
}
const med = "json:" + JSON.stringify({ name: "Fixture-X", strength: "fixture", dose: "fixture", frequency: "fixture",
  timing: "fixture", food: "NO_SPECIFIED_RELATIONSHIP" });

test("Phase 6A onboarding, explicit Bengali localization and protected seizure lifecycle through the transport", async () => {
  const h = harness();
  await h.onboard(11, "bn");
  assert.match((await h.send(11, "/menu")).text, /প্রধান/);
  const narrative = " আসল নমুনা। नमूना! ";
  const draft = await input(h, 11, "/seizure event", narrative);
  assert.match(draft.text, /draft/);
  const review = await h.tap(11, button(draft, "review"));
  const confirmed = await h.tap(11, button(review, "confirm"));
  assert.match(confirmed.text, /confirmed/);
  assert.equal(h.notifications.at(-2).text, undefined);
  assert.equal((await h.journals.seizure.read("p11", "event")).at(-1).reported.narrative, narrative);
  await h.send(11, "/language");
  await h.tap(11, "lang:hi~" + (await h.repo.read(11)).promptToken);
  assert.match((await h.send(11, "/menu")).text, /मुख्य/);
});

test("partial sleep, edit and correction history survive router restart; duplicates and stale callbacks fail", async () => {
  const h = harness();
  await h.onboard(12);
  const open = await h.send(12, "/sleep night");
  const edit = button(open, "edit");
  await h.tap(12, edit);
  assert.match((await h.send(12, "   ")).text, /expired/);
  assert.match((await h.send(12, "a".repeat(12001))).text, /expired/);
  h.restart();
  const msg = h.message(12, 'json:{"notes":"অসম্পূর্ণ"}');
  await Promise.all([h.bot().message(msg), h.bot().message(msg)]);
  let rows = await h.journals.sleep.read("p12", "night");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].calculated, undefined);
  assert.match((await h.tap(12, edit)).text, /expired/);
  assert.match((await h.tap(12, "app:broken")).text, /expired/);
  const opened = await h.send(12, "/sleep night");
  const review = await h.tap(12, button(opened, "review"));
  const confirm = await h.tap(12, button(review, "confirm"));
  await h.tap(12, button(confirm, "edit"));
  const correction = await h.send(12, "corrected");
  const history = await h.tap(12, button(correction, "history"));
  assert.match(history.text, /অসম্পূর্ণ/);
  rows = await h.journals.sleep.read("p12", "night");
  assert.equal(rows.at(-1).correctsVersion, 3);
  await h.tap(12, button(history, "delete"));
  assert.equal((await h.journals.sleep.read("p12", "night")).length, 0);
  assert.match((await h.send(12, "/cancel")).text, /closed/);
  assert.match((await h.send(12, "/menu")).text, /Main menu/);
});

test("medication requires server-side instruction and occurrence proof, and side-effect link is patient-reported", async () => {
  const h = harness();
  await h.onboard(13);
  const draft = await input(h, 13, "/medication med", med);
  const review = await h.tap(13, button(draft, "review"));
  const denied = await h.tap(13, button(review, "confirm"));
  assert.match(denied.text, /expired/);
  h.sessionProof.set(13, { verifiedInstruction: { recordId: "med", version: 1 } });
  const confirmed = await h.tap(13, button(denied, "confirm"));
  assert.match(confirmed.text, /CONFIRMED/);
  assert.match((await h.tap(13, button(confirmed, "preview"))).text, /expired/);
  const reopening = await h.send(13, "/medication med");
  h.sessionProof.set(13, { verifiedOccurrence: { recordId: "med", version: 1, local: "2026-12-09T10:00", zone: "UTC" } });
  assert.match((await h.tap(13, button(reopening, "preview"))).text, /previewUtc/);
  assert.deepEqual((await h.medication.read("p13")).jobs, []);
  const side = await input(h, 13, "/side-effect side", 'json:{"narrative":"Fixture","medication":{"id":"med","version":1}}');
  assert.match(side.text, /patient_reported_possible_association/);
});

test("prescription fixture review hands off a draft, and ambiguous data waits for clarification", async () => {
  for (const ambiguous of [false, true]) {
    const h = harness({ ambiguous });
    await h.onboard(14);
    await h.send(14, "/prescription sample");
    const accepted = await h.send(14, { document: { fixture: true } });
    assert.match(accepted.text, /awaiting_review/);
    const reviewed = await h.tap(14, button(accepted, "review"));
    assert.match(reviewed.text, new RegExp(ambiguous ? "clarification_required" : "reviewed"));
    const handoff = await h.tap(14, button(reviewed, "handoff"));
    const state = await h.medication.read("p14");
    assert.equal(state.records[0]?.status, ambiguous ? undefined : "DRAFT");
    assert.equal(state.jobs.length, 0);
    if (ambiguous) {
      const instruction = JSON.parse(med.slice(5));
      h.clarification.set("p14", { provenance: "synthetic-clinician", patientId: "p14", candidateId: "sample", version: 2, instruction });
      assert.match((await h.tap(14, button(handoff, "handoff"))).text, /sealed/);
      assert.equal((await h.medication.read("p14")).records[0].status, "DRAFT");
    }
  }
});

test("deployment mode, caregiver, minor, expiry, revocation and cross-patient access fail closed", async () => {
  const live = harness({ live: true });
  await live.onboard(15);
  assert.match((await live.send(15, { document: { fixture: true } })).text, /unavailable/);
  assert.equal(live.received(), 0);
  const h = harness();
  await h.onboard(16, "en", "caregiver");
  await h.onboard(17, "en", "patient", "minor");
  for (const actor of [16, 17]) assert.match((await h.send(actor, "/seizure event")).text, /unavailable/);
  await h.onboard(18);
  await h.onboard(19);
  const draft = await input(h, 18, "/seizure same", "private synthetic narrative");
  assert.doesNotMatch((await h.send(19, "/seizure same")).text, /private synthetic narrative/);
  assert.match((await h.tap(19, button(draft, "review"))).text, /expired/);
  h.expire();
  assert.match((await h.tap(18, button(draft, "review"))).text, /expired/);
  const current = await h.send(18, "/seizure same");
  await h.send(18, "/withdraw");
  assert.match((await h.tap(18, button(current, "review"))).text, /unavailable/);
  assert.equal((await h.journals.seizure.read("p18", "same")).length, 1);
  assert.doesNotMatch(JSON.stringify(h.audits), /private synthetic narrative/);
});

test("conversation CAS enforces revisions, isolation and one winner under concurrency", async () => {
  const repo = new SyntheticConversationStore();
  const next = { revision: 1, lastMessage: 1, pending: null, active: null };
  assert.deepEqual((await Promise.all([repo.compareAndSet(1, null, next), repo.compareAndSet(1, null, next)])).sort(), [false, true]);
  const read = await repo.read(1);
  read.lastMessage = 9;
  assert.equal((await repo.read(1)).lastMessage, 1);
  assert.equal(await repo.read(2), null);
  assert.equal(await repo.compareAndSet(1, 1, { ...next, revision: 3 }), false);
});

test("truncated review and re-consent cannot authorize an old confirmation", async () => {
  const h = harness();
  await h.onboard(20);
  const oversized = await input(h, 20, "/seizure long", "ন".repeat(3600));
  const review = await h.tap(20, button(oversized, "review"));
  assert.ok(review.text.endsWith("…"));
  assert.ok(!review.reply_markup.inline_keyboard.flat().some(row => row.callback_data.endsWith(":confirm")));
  const short = await input(h, 20, "/seizure short", "synthetic");
  const ready = await h.tap(20, button(short, "review"));
  await h.send(20, "/withdraw");
  await h.onboard(20);
  assert.match((await h.tap(20, button(ready, "confirm"))).text, /expired/);
  assert.equal((await h.journals.seizure.read("p20", "short")).at(-1).status, "reviewed");
});

