import { resolveWallTime } from "../medication/time.js";
import { syntheticId } from "../security/protected-synthetic.js";

export interface MedicationReference {
  id: string;
  version: number;
}
interface ReportedTime {
  date?: string;
  time?: string;
  zone?: string;
}
export interface SeizureInput extends ReportedTime {
  kind: "seizure";
  narrative?: string;
  before?: string;
  during?: string;
  duration?: string;
  awareness?: string;
  recovery?: string;
  possibleContext?: string;
  sleepId?: string;
  medication?: MedicationReference;
}
export interface SleepInput {
  kind: "sleep";
  date?: string;
  zone?: string;
  bedtime?: string;
  wakeTime?: string;
  interruptions?: string;
  naps?: string;
  quality?: string;
  restfulness?: string;
  notes?: string;
}
export interface SideEffectInput extends ReportedTime {
  kind: "side-effect";
  narrative?: string;
  severity?: "MILD" | "MODERATE" | "SEVERE" | "NOT_SURE";
  medication?: MedicationReference;
}
export type JournalInput = SeizureInput | SleepInput | SideEffectInput;
export type Kind = JournalInput["kind"];

export interface JournalRecord {
  id: string;
  patientId: string;
  version: number;
  reporter: { actorId: string; attribution: "patient_reported" | "caregiver_report_relayed_by_patient" };
  reported: JournalInput;
  calculated?: { bedtimeUtc: string; wakeTimeUtc: string; elapsedMinutes: number };
  association?: "patient_reported_possible_association";
  createdAt: string;
  recordedAt: string;
  status: "draft" | "reviewed" | "confirmed" | "cancelled";
  correctsVersion?: number;
}

const narrativeFields = {
  seizure: ["narrative", "before", "during", "duration", "awareness", "recovery", "possibleContext"],
  sleep: ["interruptions", "naps", "quality", "restfulness", "notes"],
  "side-effect": ["narrative"],
} as const;
const extraFields = {
  seizure: ["time", "sleepId", "medication"],
  sleep: ["bedtime", "wakeTime"],
  "side-effect": ["time", "severity", "medication"],
} as const;

export function hasObservation(report: JournalInput): boolean {
  switch (report.kind) {
    case "seizure":
      return narrativeFields.seizure.some(field => report[field] !== undefined);
    case "sleep":
      return report.bedtime !== undefined || report.wakeTime !== undefined ||
        narrativeFields.sleep.some(field => report[field] !== undefined);
    case "side-effect":
      return report.narrative !== undefined;
  }
}

function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const instant = new Date(value + "T00:00:00Z");
  return Number.isFinite(instant.getTime()) && instant.toISOString().slice(0, 10) === value;
}
function validZone(value: unknown): value is string {
  if (typeof value !== "string" || !/^(UTC|[A-Za-z_]+(?:\/[A-Za-z_+-]+)+)$/.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export function validateReport(kind: Kind, input: JournalInput) {
  if (!input || input.kind !== kind) return null;
  const keys = new Set<string>(["kind", "date", "zone", ...extraFields[kind], ...narrativeFields[kind]]);
  if (Object.keys(input).some(key => !keys.has(key))) return null;
  const { date, zone } = input;
  if ((date !== undefined && !validDate(date)) || (zone !== undefined && !validZone(zone))) return null;

  const snapshot: Record<string, unknown> = { kind };
  if (date !== undefined) snapshot.date = date;
  if (zone !== undefined) snapshot.zone = zone;
  const texts: string[] = [];
  const raw = input as unknown as Record<string, unknown>;
  for (const key of narrativeFields[kind]) {
    const value = raw[key];
    if (value === undefined) continue;
    if (typeof value !== "string" || !value.trim() || value.length > 4000 ||
        /[\u0000\uD800-\uDFFF]/u.test(value)) return null;
    texts.push(value);
    snapshot[key] = value;
  }

  let calculated: JournalRecord["calculated"];
  if (input.kind === "sleep") {
    // The optional entry date labels the night by the reported bedtime date.
    if (date && typeof input.bedtime === "string" && input.bedtime.slice(0, 10) !== date) return null;
    const resolve = (value: string | undefined) =>
      value === undefined ? undefined : typeof value === "string" && zone ? resolveWallTime(value, zone) : null;
    const bed = resolve(input.bedtime);
    const wake = resolve(input.wakeTime);
    if (bed === null || wake === null) return null;
    if (bed && wake && Date.parse(wake) <= Date.parse(bed)) return null;
    if (bed && wake) calculated = { bedtimeUtc: bed, wakeTimeUtc: wake,
      elapsedMinutes: (Date.parse(wake) - Date.parse(bed)) / 60000 };
    if (input.bedtime !== undefined) snapshot.bedtime = input.bedtime;
    if (input.wakeTime !== undefined) snapshot.wakeTime = input.wakeTime;
  } else {
    if (input.time !== undefined) {
      if (typeof input.time !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(input.time) ||
          (date && zone && !resolveWallTime(date + "T" + input.time, zone))) return null;
      snapshot.time = input.time;
    }
    if (input.medication !== undefined) {
      const ref = input.medication;
      if (!ref || typeof ref.id !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(ref.id) ||
          !Number.isSafeInteger(ref.version) || ref.version < 1) return null;
      snapshot.medication = { id: ref.id, version: ref.version };
    }
    if (input.kind === "seizure" && input.sleepId !== undefined) {
      if (!syntheticId(input.sleepId)) return null;
      snapshot.sleepId = input.sleepId;
    }
    if (input.kind === "side-effect" && input.severity !== undefined) {
      if (!["MILD", "MODERATE", "SEVERE", "NOT_SURE"].includes(input.severity)) return null;
      snapshot.severity = input.severity;
    }
  }
  const reported = snapshot as unknown as JournalInput;
  return { reported, texts, calculated };
}

export function recordTexts(record: JournalRecord): string[] {
  const reported = record.reported as unknown as Record<string, unknown>;
  return narrativeFields[record.reported.kind].map(key => reported[key]).filter(
    (value): value is string => typeof value === "string");
}

