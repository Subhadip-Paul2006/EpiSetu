export interface RevisionStore<T> {
  read(patient: string, id: string): Promise<readonly T[]>;
  compareAndSet(patient: string, id: string, expected: number, next: readonly T[]): Promise<boolean>;
}

export interface ErasableRevisionStore<T> extends RevisionStore<T> {
  erase(patient: string, id: string, expected: number): Promise<boolean>;
}

export class SyntheticRevisionStore<T> implements ErasableRevisionStore<T> {
  // A null tombstone prevents an old command from targeting a reused ID.
  private readonly rows = new Map<string, readonly T[] | null>();

  async read(patient: string, id: string): Promise<readonly T[]> {
    return copy(this.rows.get(patient + "/" + id) ?? []);
  }

  async compareAndSet(patient: string, id: string, expected: number, next: readonly T[]) {
    const key = patient + "/" + id;
    if (this.rows.get(key) === null) return false;
    if ((this.rows.get(key)?.length ?? 0) !== expected || next.length !== expected + 1) return false;
    this.rows.set(key, copy(next));
    return true;
  }

  async erase(patient: string, id: string, expected: number) {
    const key = patient + "/" + id;
    const row = this.rows.get(key);
    if (!row || row.length !== expected) return false;
    this.rows.set(key, null);
    return true;
  }
}

function copy<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

