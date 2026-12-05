import { api } from "sdk";
import { createOnboarding } from "../lib/onboarding.js";
import { TelegramRepository } from "../lib/telegram-repository.js";
import { dispatchMessage } from "../lib/telegram-transport.js";
import type { Message } from "../lib/types.js";

const bot = createOnboarding(new TelegramRepository());

export default async function handleMessage(message: Message): Promise<void> {
  await dispatchMessage(api, bot, message);
}
