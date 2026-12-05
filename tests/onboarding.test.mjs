import test from "node:test";
import assert from "node:assert/strict";
import { createOnboarding, CONSENT_VERSION } from "../tgcloud/lib/onboarding.js";
import { MemoryRepository } from "../tgcloud/lib/memory-repository.js";
import { LOCALIZATION_KEYS, languageOf, t } from "../tgcloud/lib/localization.js";
import { dispatchMessage, dispatchCallback } from "../tgcloud/lib/telegram-transport.js";

const instant = () => new Date("2026-12-05T10:00:00.000Z");
const message = (id, text, type = "private") => ({ from: { id }, chat: { id: type === "private" ? id : -1000, type }, ...(text === undefined ? { document: { file_id: "synthetic" } } : { text }) });
let sequence = 0;
const callback = (id, data, from = id, type = "private", callbackId) => ({
  id: callbackId ?? `synthetic-${++sequence}`,
  from: { id: from }, data,
  message: { chat: { id: type === "private" ? id : -1000, type } },
});
function setup() {
  const repo = new MemoryRepository();
  return { repo, bot: createOnboarding(repo, instant) };
}
async function advance(bot, id, lang = "en", role = "patient", age = "adult", tz = "Asia/Kolkata") {
  await bot.message(message(id, "/start"));
  await bot.callback(callback(id, `lang:${lang}`));
  await bot.callback(callback(id, "consent:yes"));
  await bot.message(message(id, "/skip"));
  await bot.callback(callback(id, `role:${role}`));
  await bot.callback(callback(id, `age:${age}`));
  if (age === "adult") await bot.callback(callback(id, `tz:${tz}`));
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
  await bot.callback(callback(3, "lang:hi"));
  await bot.callback(callback(3, "consent:no"));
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
  const bad = await bot.callback(callback(4, "consent:yes"));
  assert.equal(bad.text, t("en", "invalid"));
  const first = callback(4, "lang:bn", 4, "private", "same-id");
  await bot.callback(first);
  const version = (await repo.read(4)).version;
  assert.equal((await bot.callback(first)).text, t("bn", "duplicate"));
  assert.equal((await repo.read(4)).version, version);
  await bot.callback(callback(4, "tz:UTC"));
  assert.equal((await repo.read(4)).stage, "CONSENT_PENDING");
});

test("minor and caregiver roles stay restricted", async () => {
  const { repo, bot } = setup();
  await advance(bot, 5, "en", "caregiver", "minor");
  const state = await repo.read(5);
  assert.equal(state.role, "caregiver");
  assert.equal(state.stage, "GUARDIAN_REVIEW_REQUIRED");
  assert.equal(state.timeZone, null);
  assert.equal((await bot.callback(callback(5, "tz:UTC"))).text, t("en", "invalid"));
});

test("invalid timezone and nickname are rejected", async () => {
  const { repo, bot } = setup();
  await bot.message(message(6, "/start"));
  await bot.callback(callback(6, "lang:en"));
  await bot.callback(callback(6, "consent:yes"));
  assert.equal((await bot.message(message(6, "/name 12345"))).text, t("en", "nicknameInvalid"));
  assert.equal((await repo.read(6)).stage, "PREFERRED_NAME");
  await bot.message(message(6, "/name Synthetic"));
  assert.equal((await repo.read(6)).nickname, "Synthetic");
  await bot.callback(callback(6, "role:patient"));
  await bot.callback(callback(6, "age:adult"));
  await bot.callback(callback(6, "tz:Mars/Base"));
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
  await bot.callback(callback(7, "age:adult"));
  assert.equal((await repo.read(7)).stage, "CONSENT_WITHDRAWN");
});

test("deletion requires confirmation, cancel works, repeated deletion is safe", async () => {
  const { repo, bot } = setup();
  await advance(bot, 8);
  await bot.message(message(8, "/delete"));
  assert.equal((await repo.read(8)).stage, "DELETE_PENDING");
  await bot.callback(callback(8, "delete:cancel"));
  assert.equal((await repo.read(8)).stage, "COMPLETE");
  await bot.message(message(8, "/delete"));
  await bot.callback(callback(8, "delete:confirm"));
  assert.equal(await repo.read(8), null);
  assert.equal((await bot.message(message(8, "/delete"))).text, t("en", "deleted"));
});

test("other user, group, invalid callback and medical content cannot mutate state", async () => {
  const { repo, bot } = setup();
  await bot.message(message(9, "/start"));
  const version = (await repo.read(9)).version;
  await bot.callback(callback(9, "lang:hi", 99));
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
  await bot.callback(callback(20, "lang:bn"));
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
  assert.equal(sent[0].reply_markup.inline_keyboard[0][0].callback_data, "lang:en");
  await dispatchCallback(api, bot, callback(501, "lang:hi", 501, "private", "owned"));
  assert.equal(acknowledged[0].callback_query_id, "owned");
  assert.equal((await repo.read(501)).language, "hi");
  const before = sent.length;
  await dispatchCallback(api, bot, callback(501, "consent:yes", 777, "private", "foreign"));
  assert.equal(sent.length, before);
  assert.equal((await repo.read(501)).consentStatus, "none");
});
