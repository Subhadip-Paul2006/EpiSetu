export function resolveWallTime(local: string, zone: string): string | null {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(local) || !/^(UTC|[A-Za-z_]+(?:\/[A-Za-z_+-]+)+)$/.test(zone)) return null;
  const base = Date.parse(local + ":00Z");
  if (!Number.isFinite(base) || new Date(base).toISOString().slice(0, 16) !== local) return null;
  try {
    const format = new Intl.DateTimeFormat("sv-SE", {
      timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    });
    const matches: number[] = [];
    // Enumerate minute offsets across the full civil offset range.
    for (let minutes = -840; minutes <= 840; minutes++) {
      const instant = base + minutes * 60000;
      if (format.format(instant).replace(" ", "T") === local) matches.push(instant);
    }
    return matches.length === 1 ? new Date(matches[0]!).toISOString() : null;
  } catch {
    return null;
  }
}
