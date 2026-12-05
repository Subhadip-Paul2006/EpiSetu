declare module "sdk" {
  export const api: {
    sendMessage(params: {
      chat_id: number; text: string;
      reply_markup?: { inline_keyboard: ReadonlyArray<ReadonlyArray<{ text: string; callback_data: string }>> };
    }): Promise<unknown>;
    answerCallbackQuery(params: { callback_query_id: string; text?: string }): Promise<unknown>;
  };
  interface Query {
    from(table: unknown): Query;
    where(condition: unknown): Query;
    get(): Promise<unknown>;
  }
  export const db: {
    select(): Query;
    run(statement: string, params: Record<string, string | number>): Promise<{ rowsAffected: number }>;
  };
}
declare module "sdk/db" {
  interface Column {
    primaryKey(): Column;
    notNull(): Column;
  }
  export function integer(name: string): Column;
  export function json(name: string): Column;
  export function table<T extends Record<string, Column>>(name: string, columns: T): T;
  export function eq(column: Column, value: unknown): unknown;
}
