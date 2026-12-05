import { db } from "sdk";
import { eq } from "sdk/db";
import { onboarding } from "../schema.js";
import type { Session, StateRepository } from "./types.js";

type Row = { userId: number; version: number; state: unknown };

function parseRow(row: Row | null): Session | null {
  if (!row) return null;
  const state = row.state;
  if (!state || typeof state !== "object" || !("userId" in state) || !("version" in state)
      || state.userId !== row.userId || state.version !== row.version) {
    throw new Error("Invalid onboarding row");
  }
  return state as Session;
}

// This adapter uses only documented SDK query shapes. Cloud migration and atomic
// behavior remain an explicit acceptance gate; local tests use MemoryRepository.
export class TelegramRepository implements StateRepository {
  async read(userId: number): Promise<Session | null> {
    const row = await db.select().from(onboarding).where(eq(onboarding.userId, userId)).get();
    return parseRow(row as Row | null);
  }

  async compareAndSet(userId: number, expectedVersion: number | null, next: Session | null): Promise<boolean> {
    if (expectedVersion === null) {
      if (!next) return false;
      try {
        const result = await db.run(
          "INSERT INTO onboarding (user_id, version, state) VALUES (:uid, :version, :state)",
          { ":uid": userId, ":version": next.version, ":state": JSON.stringify(next) },
        );
        return result.rowsAffected === 1;
      } catch (error) {
        if (await this.read(userId)) return false; // Unique-key race; caller retries.
        throw error;
      }
    }
    if (next === null) {
      const result = await db.run(
        "DELETE FROM onboarding WHERE user_id = :uid AND version = :expected",
        { ":uid": userId, ":expected": expectedVersion },
      );
      return result.rowsAffected === 1;
    }
    const result = await db.run(
      "UPDATE onboarding SET version = :version, state = :state WHERE user_id = :uid AND version = :expected",
      { ":uid": userId, ":expected": expectedVersion, ":version": next.version, ":state": JSON.stringify(next) },
    );
    return result.rowsAffected === 1;
  }
}
