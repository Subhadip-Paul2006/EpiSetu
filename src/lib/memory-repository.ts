import type { Session, StateRepository } from "./types.js";

export class MemoryRepository implements StateRepository {
  private readonly rows = new Map<number, Session>();

  async read(userId: number): Promise<Session | null> {
    const row = this.rows.get(userId);
    return row ? { ...row } : null;
  }

  async compareAndSet(userId: number, expectedVersion: number | null, next: Session | null): Promise<boolean> {
    const current = this.rows.get(userId);
    if ((current?.version ?? null) !== expectedVersion) return false;
    if (next === null) this.rows.delete(userId);
    else this.rows.set(userId, { ...next });
    return true;
  }
}
