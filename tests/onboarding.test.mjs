import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createOnboarding, CONSENT_VERSION } from "../tgcloud/lib/onboarding.js";
import { MemoryRepository } from "../tgcloud/lib/memory-repository.js";
import { LOCALIZATION_KEYS, languageOf, t } from "../tgcloud/lib/localization.js";
import { dispatchMessage, dispatchCallback } from "../tgcloud/lib/telegram-transport.js";

const instant = () => new Date("2026-12-05T10:00:00.000Z");
const message = (id, text, type = "private") => ({ from: { id }, chat: { id: type === "private" ? id : -1000, type }, ...(text === undefined ? { document: { file_id: "synthetic" } } : { text }) });
let sequence = 0;
const botRepositories = new WeakMap();
const callback = (id, data, from = id, type = "private", callbackId) => ({
  id: callbackId ?? `synthetic-${++sequence}`,
  from: { id: from }, data,
  message: { chat: { id: type === "private" ? id : -1000, type } },
});
async function activeCallback(bot, id, action, from = id, type = "private", callbackId) {
  const state = await botRepositories.get(bot).read(id);
  return callback(id, `${action}~${state?.promptToken ?? "missing"}`, from, type, callbackId);
}
function setup() {
  const repo = new MemoryRepository();
  const bot = createOnboarding(repo, instant);
  botRepositories.set(bot, repo);
  return { repo, bot };
}
async function advance(bot, id, lang = "en", role = "patient", age = "adult", tz = "Asia/Kolkata") {
  await bot.message(message(id, "/start"));
  await bot.callback(await activeCallback(bot, id, `lang:${lang}`));
  await bot.callback(await activeCallback(bot, id, "consent:yes"));
  await bot.message(message(id, "/skip"));
  await bot.callback(await activeCallback(bot, id, `role:${role}`));
  await bot.callback(await activeCallback(bot, id, `age:${age}`));
  if (age === "adult") await bot.callback(await activeCallback(bot, id, `tz:${tz}`));
}

test("pre-consent state stores only minimal metadata and help/privacy do not create a row", async () => {
  const { repo, bot } = setup();
  await bot.message(message(1, "/help"));
  await bot.message(message(1, "/privacy"));
  assert.equal(await repo.read(1), null);
  const out = await bot.message(message(1, "/start"));
  assert.equal(out.buttons[0].length, 3);
  const state = await repo.read(1);
  assert.equal(state.stage, "LANGUAGE_SELECTION");
  assert.equal(state.nickname, null);
  assert.equal(state.consentStatus, "none");
  assert.equal(state.role, null);
  assert.equal(state.timeZone, null);
});

test("explicit consent, complete onboarding, and state restoration", async () => {
  const { repo, bot } = setup();
  await advance(bot, 2);
  const state = await repo.read(2);
  assert.equal(state.stage, "COMPLETE");
  assert.equal(state.consentStatus, "accepted");
  assert.equal(state.consentVersion, CONSENT_VERSION);
  assert.equal(state.consentAt, "2026-12-05T10:00:00.000Z");
  assert.equal(state.role, "patient");
  assert.equal(state.ageCategory, "adult");
  assert.equal(state.timeZone, "Asia/Kolkata");
  const resumed = createOnboarding(repo, instant);
  assert.match((await resumed.message(message(2, "/start"))).text, /complete/);
});

test("English, Hindi and Bengali full synthetic onboarding", async () => {
  for (const [index, lang] of ["en", "hi", "bn"].entries()) {
    const { repo, bot } = setup();
    await advance(bot, 10 + index, lang);
    assert.equal((await repo.read(10 + index)).language, lang);
    assert.equal((await repo.read(10 + index)).stage, "COMPLETE");
    assert.equal((await bot.message(message(10 + index, "/help"))).text, t(lang, "help"));
  }
});

test("all localized keys are nonempty UTF-8 strings", () => {
  for (const language of ["en", "hi", "bn"]) {
    for (const key of LOCALIZATION_KEYS) {
      assert.ok(t(language, key).trim().length > 0, `${language}:${key}`);
    }
  }
  assert.match(t("hi", "welcome"), /[\u0900-\u097f]/u);
  assert.match(t("bn", "welcome"), /[\u0980-\u09ff]/u);
});

test("decline blocks profile and restart requires new affirmative consent", async () => {
  const { repo, bot } = setup();
  await bot.message(message(3, "/start"));
  await bot.callback(await activeCallback(bot, 3, "lang:hi"));
  await bot.callback(await activeCallback(bot, 3, "consent:no"));
  assert.equal((await repo.read(3)).stage, "CONSENT_DECLINED");
  assert.equal((await repo.read(3)).consentStatus, "declined");
  await bot.message(message(3, "/name Synthetic"));
  assert.equal((await repo.read(3)).nickname, null);
  await bot.message(message(3, "/start"));
  assert.equal((await repo.read(3)).consentStatus, "none");
});

test("invalid transitions and duplicate callbacks cannot advance state", async () => {
  const { repo, bot } = setup();
  await bot.message(message(4, "/start"));
  const bad = await bot.callback(await activeCallback(bot, 4, "consent:yes"));
  assert.equal(bad.text, t("en", "invalid"));
  const first = await activeCallback(bot, 4, "lang:bn", 4, "private", "same-id");
  await bot.callback(first);
  const version = (await repo.read(4)).version;
  assert.equal((await bot.callback(first)).text, t("bn", "duplicate"));
  assert.equal((await repo.read(4)).version, version);
  await bot.callback(await activeCallback(bot, 4, "tz:UTC"));
  assert.equal((await repo.read(4)).stage, "CONSENT_PENDING");
});

test("minor and caregiver roles stay restricted", async () => {
  const { repo, bot } = setup();
  await advance(bot, 5, "en", "caregiver", "minor");
  const state = await repo.read(5);
  assert.equal(state.role, "caregiver");
  assert.equal(state.stage, "GUARDIAN_REVIEW_REQUIRED");
  assert.equal(state.timeZone, null);
  assert.equal((await bot.callback(await activeCallback(bot, 5, "tz:UTC"))).text, t("en", "invalid"));
});

test("invalid timezone and nickname are rejected", async () => {
  const { repo, bot } = setup();
  await bot.message(message(6, "/start"));
  await bot.callback(await activeCallback(bot, 6, "lang:en"));
  await bot.callback(await activeCallback(bot, 6, "consent:yes"));
  assert.equal((await bot.message(message(6, "/name 12345"))).text, t("en", "nicknameInvalid"));
  assert.equal((await repo.read(6)).stage, "PREFERRED_NAME");
  await bot.message(message(6, "/name Synthetic"));
  assert.equal((await repo.read(6)).nickname, "Synthetic");
  await bot.callback(await activeCallback(bot, 6, "role:patient"));
  await bot.callback(await activeCallback(bot, 6, "age:adult"));
  await bot.callback(await activeCallback(bot, 6, "tz:Mars/Base"));
  assert.equal((await repo.read(6)).stage, "TIME_ZONE");
});

test("withdrawal erases preferences and blocks consent-dependent actions", async () => {
  const { repo, bot } = setup();
  await advance(bot, 7);
  await bot.message(message(7, "/withdraw"));
  const state = await repo.read(7);
  assert.equal(state.stage, "CONSENT_WITHDRAWN");
  assert.equal(state.consentStatus, "withdrawn");
  assert.equal(state.nickname, null);
  assert.equal(state.role, null);
  assert.equal(state.timeZone, null);
  await bot.callback(await activeCallback(bot, 7, "age:adult"));
  assert.equal((await repo.read(7)).stage, "CONSENT_WITHDRAWN");
});

test("deletion requires confirmation, cancel works, repeated deletion is safe", async () => {
  const { repo, bot } = setup();
  await advance(bot, 8);
  await bot.message(message(8, "/delete"));
  assert.equal((await repo.read(8)).stage, "DELETE_PENDING");
  await bot.callback(await activeCallback(bot, 8, "delete:cancel"));
  assert.equal((await repo.read(8)).stage, "COMPLETE");
  await bot.message(message(8, "/delete"));
  await bot.callback(await activeCallback(bot, 8, "delete:confirm"));
  assert.equal(await repo.read(8), null);
  assert.equal((await bot.message(message(8, "/delete"))).text, t("en", "deleted"));
});

test("other user, group, invalid callback and medical content cannot mutate state", async () => {
  const { repo, bot } = setup();
  await bot.message(message(9, "/start"));
  const version = (await repo.read(9)).version;
  await bot.callback(await activeCallback(bot, 9, "lang:hi", 99));
  await bot.message(message(9, "/start", "group"));
  await bot.message(message(9, undefined));
  await bot.message(message(9, "I have symptoms"));
  await bot.message(message(9, "/unknown"));
  assert.equal((await repo.read(9)).version, version);
  assert.equal((await repo.read(99)), null);
  assert.equal((await bot.message(message(9, "I have symptoms"))).text, t("en", "medical"));
});

test("language fallback and language command after completion", async () => {
  const { repo, bot } = setup();
  assert.equal(languageOf("xx"), "en");
  await advance(bot, 20);
  await bot.message(message(20, "/language"));
  await bot.callback(await activeCallback(bot, 20, "lang:bn"));
  assert.equal((await repo.read(20)).stage, "COMPLETE");
  assert.equal((await repo.read(20)).language, "bn");
});

test("ten synthetic users remain isolated during concurrent updates", async () => {
  const { repo, bot } = setup();
  await Promise.all(Array.from({ length: 10 }, (_, i) => advance(bot, 100 + i, i % 2 ? "hi" : "bn")));
  const states = await Promise.all(Array.from({ length: 10 }, (_, i) => repo.read(100 + i)));
  assert.equal(states.filter((state) => state?.stage === "COMPLETE").length, 10);
  assert.equal(new Set(states.map((state) => state?.userId)).size, 10);
  await bot.message(message(100, "/withdraw"));
  assert.equal((await repo.read(101)).stage, "COMPLETE");
});

test("Telegram-shaped transport sends only fixed output and rejects cross-user callback delivery", async () => {
  const { repo, bot } = setup();
  const sent = [];
  const acknowledged = [];
  const api = {
    async sendMessage(value) { sent.push(value); },
    async answerCallbackQuery(value) { acknowledged.push(value); },
  };
  await dispatchMessage(api, bot, message(501, "/start"));
  assert.equal(sent[0].chat_id, 501);
  assert.match(sent[0].reply_markup.inline_keyboard[0][0].callback_data, /^lang:en~[a-z0-9]+$/);
  await dispatchCallback(api, bot, await activeCallback(bot, 501, "lang:hi", 501, "private", "owned"));
  assert.equal(acknowledged[0].callback_query_id, "owned");
  assert.equal((await repo.read(501)).language, "hi");
  const before = sent.length;
  await dispatchCallback(api, bot, await activeCallback(bot, 501, "consent:yes", 777, "private", "foreign"));
  assert.equal(sent.length, before);
  assert.equal((await repo.read(501)).consentStatus, "none");
});

test("old consent buttons cannot accept consent in a new generation", async () => {
  const { repo, bot } = setup();
  await bot.message(message(601, "/start"));
  await clickLanguage(bot, 601, "en");
  const oldConsent = await activeCallback(bot, 601, "consent:yes", 601, "private", "old-consent-id");
  await bot.message(message(601, "/withdraw"));
  await bot.message(message(601, "/start"));
  await clickLanguage(bot, 601, "hi");
  const before = await repo.read(601);
  assert.equal(before.stage, "CONSENT_PENDING");
  assert.equal(before.consentStatus, "none");
  assert.equal((await bot.callback(oldConsent)).text, t("hi", "invalid"));
  assert.equal((await bot.callback({ ...oldConsent, id: "fresh-query-old-button" })).text, t("hi", "invalid"));
  assert.deepEqual(await repo.read(601), before);
  const active = await activeCallback(bot, 601, "consent:yes");
  assert.notEqual(active.data, oldConsent.data);
  await bot.callback(active);
  assert.equal((await repo.read(601)).consentStatus, "accepted");
  assert.equal((await repo.read(601)).stage, "PREFERRED_NAME");
});

async function clickLanguage(bot, id, language) {
  return bot.callback(await activeCallback(bot, id, `lang:${language}`));
}

test("language selection is idempotent at start and resumes consent", async () => {
  const { repo, bot } = setup();
  await bot.message(message(602, "/start"));
  const first = await repo.read(602);
  await bot.message(message(602, "/language"));
  await bot.message(message(602, "/language"));
  assert.equal((await repo.read(602)).version, first.version);
  assert.equal((await repo.read(602)).resumeStage, null);
  await clickLanguage(bot, 602, "bn");
  assert.equal((await repo.read(602)).stage, "CONSENT_PENDING");
});

test("language selection resumes consent and preferred name without losing profile state", async () => {
  const { repo, bot } = setup();
  await bot.message(message(603, "/start"));
  await clickLanguage(bot, 603, "en");
  await bot.message(message(603, "/language"));
  const first = await repo.read(603);
  assert.equal(first.resumeStage, "CONSENT_PENDING");
  await bot.message(message(603, "/language"));
  assert.equal((await repo.read(603)).resumeStage, "CONSENT_PENDING");
  await clickLanguage(bot, 603, "hi");
  assert.equal((await repo.read(603)).stage, "CONSENT_PENDING");
  await bot.callback(await activeCallback(bot, 603, "consent:yes"));
  await bot.message(message(603, "/language"));
  await bot.message(message(603, "/language"));
  await clickLanguage(bot, 603, "bn");
  const resumed = await repo.read(603);
  assert.equal(resumed.stage, "PREFERRED_NAME");
  assert.equal(resumed.consentStatus, "accepted");
  assert.equal(resumed.language, "bn");
});

test("language after completion preserves completed preferences and rejects prior buttons", async () => {
  const { repo, bot } = setup();
  await bot.message(message(604, "/start"));
  await clickLanguage(bot, 604, "en");
  await bot.callback(await activeCallback(bot, 604, "consent:yes"));
  await bot.message(message(604, "/skip"));
  const oldRole = await activeCallback(bot, 604, "role:caregiver");
  await bot.callback(await activeCallback(bot, 604, "role:patient"));
  await bot.callback(await activeCallback(bot, 604, "age:adult"));
  await bot.callback(await activeCallback(bot, 604, "tz:Asia/Kolkata"));
  await bot.message(message(604, "/language"));
  const first = await repo.read(604);
  await bot.message(message(604, "/language"));
  assert.equal((await repo.read(604)).version, first.version);
  await clickLanguage(bot, 604, "hi");
  const completed = await repo.read(604);
  assert.equal(completed.stage, "COMPLETE");
  assert.equal(completed.role, "patient");
  assert.equal(completed.timeZone, "Asia/Kolkata");
  assert.equal((await bot.callback(oldRole)).text, t("hi", "invalid"));
  assert.deepEqual(await repo.read(604), completed);
});

test("repeated deletion keeps the original stage and stale confirmations are inert", async () => {
  const { repo, bot } = setup();
  await advance(bot, 605);
  await bot.message(message(605, "/delete"));
  const first = await repo.read(605);
  const oldConfirm = await activeCallback(bot, 605, "delete:confirm");
  await bot.message(message(605, "/delete"));
  assert.deepEqual(await repo.read(605), first);
  await bot.callback(await activeCallback(bot, 605, "delete:cancel"));
  assert.equal((await repo.read(605)).stage, "COMPLETE");
  assert.equal((await bot.callback(oldConfirm)).text, t("en", "invalid"));
  await bot.message(message(605, "/delete"));
  const second = await repo.read(605);
  assert.notEqual(second.promptToken, first.promptToken);
  assert.equal((await bot.callback({ ...oldConfirm, id: "new-query-old-confirm" })).text, t("en", "invalid"));
  assert.deepEqual(await repo.read(605), second);
  await bot.callback(await activeCallback(bot, 605, "delete:confirm"));
  assert.equal(await repo.read(605), null);
  assert.equal((await bot.callback(oldConfirm)).text, t("en", "invalid"));
  assert.equal(await repo.read(605), null);
});

test("deletion only removes the requesting user's application state", async () => {
  const { repo, bot } = setup();
  await advance(bot, 606);
  await advance(bot, 607);
  const other = await repo.read(607);
  await bot.message(message(606, "/delete"));
  await bot.callback(await activeCallback(bot, 606, "delete:confirm"));
  assert.equal(await repo.read(606), null);
  assert.deepEqual(await repo.read(607), other);
});

test("deletion during language selection preserves its prior resume stage", async () => {
  const { repo, bot } = setup();
  await advance(bot, 610);
  await bot.message(message(610, "/language"));
  assert.equal((await repo.read(610)).resumeStage, "COMPLETE");
  await bot.message(message(610, "/delete"));
  assert.equal((await repo.read(610)).deleteResumeStage, "LANGUAGE_SELECTION");
  await bot.message(message(610, "/language"));
  assert.equal((await repo.read(610)).stage, "DELETE_PENDING");
  await bot.callback(await activeCallback(bot, 610, "delete:cancel"));
  assert.equal((await repo.read(610)).stage, "LANGUAGE_SELECTION");
  assert.equal((await repo.read(610)).resumeStage, "COMPLETE");
  await clickLanguage(bot, 610, "bn");
  assert.equal((await repo.read(610)).stage, "COMPLETE");
});

test("prompt generation survives a bot restart with file-backed state", async () => {
  const directory = await mkdtemp(join(tmpdir(), "episetu-phase1-"));
  const file = join(directory, "session.json");
  class FileRepository {
    async read(userId) {
      try {
        const state = JSON.parse(await readFile(file, "utf8"));
        return state.userId === userId ? state : null;
      } catch (error) {
        if (error.code === "ENOENT") return null;
        throw error;
      }
    }
    async compareAndSet(userId, expectedVersion, next) {
      const current = await this.read(userId);
      if ((current?.version ?? null) !== expectedVersion) return false;
      if (next === null) await rm(file, { force: true });
      else await writeFile(file, JSON.stringify(next), "utf8");
      return true;
    }
  }
  try {
    const bot = createOnboarding(new FileRepository(), instant);
    await bot.message(message(608, "/start"));
    const language = (await new FileRepository().read(608)).promptToken;
    await bot.callback(callback(608, `lang:en~${language}`));
    const oldToken = (await new FileRepository().read(608)).promptToken;
    const oldConsent = callback(608, `consent:yes~${oldToken}`);
    await bot.message(message(608, "/withdraw"));
    const restarted = createOnboarding(new FileRepository(), instant);
    await restarted.message(message(608, "/start"));
    const newLanguage = (await new FileRepository().read(608)).promptToken;
    await restarted.callback(callback(608, `lang:en~${newLanguage}`));
    const before = await new FileRepository().read(608);
    assert.equal((await restarted.callback(oldConsent)).text, t("en", "invalid"));
    assert.deepEqual(await new FileRepository().read(608), before);
    await restarted.callback(callback(608, `consent:yes~${before.promptToken}`));
    assert.equal((await new FileRepository().read(608)).consentStatus, "accepted");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("all callback data stays within 64 bytes and inline-only context is rejected", async () => {
  const { repo, bot } = setup();
  const check = (output) => {
    for (const row of output.buttons ?? []) for (const button of row) {
      assert.ok(Buffer.byteLength(button.data, "utf8") <= 64, button.data);
    }
  };
  check(await bot.message(message(609, "/start")));
  check(await clickLanguage(bot, 609, "en"));
  const before = await repo.read(609);
  const inlineOnly = await activeCallback(bot, 609, "consent:yes");
  delete inlineOnly.message;
  inlineOnly.inline_message_id = "synthetic-inline-id";
  assert.equal((await bot.callback(inlineOnly)).text, t("en", "private"));
  assert.deepEqual(await repo.read(609), before);
  check(await bot.callback(await activeCallback(bot, 609, "consent:yes")));
  check(await bot.message(message(609, "/skip")));
  check(await bot.callback(await activeCallback(bot, 609, "role:patient")));
  check(await bot.callback(await activeCallback(bot, 609, "age:adult")));
  check(await bot.message(message(609, "/delete")));
});
