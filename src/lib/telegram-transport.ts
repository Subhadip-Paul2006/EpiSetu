import type { CallbackQuery, Message, Reply } from "./types.js";

interface Bot {
  message(input: Message): Promise<Reply>;
  callback(input: CallbackQuery): Promise<Reply>;
}
interface Api {
  sendMessage(params: {
    chat_id: number; text: string;
    reply_markup?: { inline_keyboard: ReadonlyArray<ReadonlyArray<{ text: string; callback_data: string }>> };
  }): Promise<unknown>;
  answerCallbackQuery(params: { callback_query_id: string; text?: string }): Promise<unknown>;
}
function send(api: Api, chatId: number, result: Reply): Promise<unknown> {
  const inline_keyboard = result.buttons?.map((row) =>
    row.map((button) => ({ text: button.text, callback_data: button.data })));
  return api.sendMessage({
    chat_id: chatId, text: result.text,
    ...(inline_keyboard ? { reply_markup: { inline_keyboard } } : {}),
  });
}
export async function dispatchMessage(api: Api, bot: Bot, input: Message): Promise<void> {
  await send(api, input.chat.id, await bot.message(input));
}
export async function dispatchCallback(api: Api, bot: Bot, input: CallbackQuery): Promise<void> {
  const result = await bot.callback(input);
  await api.answerCallbackQuery(input.data?.startsWith("app:")
    ? { callback_query_id: input.id }
    : { callback_query_id: input.id, text: result.text.slice(0, 180) });
  const chat = input.message?.chat;
  if (chat?.type === "private" && input.from.id === chat.id) await send(api, chat.id, result);
}
