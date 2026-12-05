import { integer, json, table } from "sdk/db";

// No raw message text, medical content or uploaded files belong in this table.
export const onboarding = table("onboarding", {
  userId: integer("user_id").primaryKey(),
  version: integer("version").notNull(),
  state: json("state").notNull(),
});
