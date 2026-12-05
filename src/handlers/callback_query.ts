import { api } from "sdk";
import { createOnboarding } from "../lib/onboarding.js";
import { TelegramRepository } from "../lib/telegram-repository.js";
import { dispatchCallback } from "../lib/telegram-transport.js";
import type { CallbackQuery } from "../lib/types.js";

const bot = createOnboarding(new TelegramRepository());

export default async function handleCallback(callback: CallbackQuery): Promise<void> {
  await dispatchCallback(api, bot, callback);
}
