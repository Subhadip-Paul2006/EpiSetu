import { evaluateLocal, type AuditEvent } from "../security/local-boundary.js";
import type { AccessContext } from "../security/access-control.js";
import type { KnownIdentifiers } from "../security/pii-gateway/index.js";
import type { ManualEntry, MedicationRecord, PatientState, PatientStore, ReminderJob, RetryPolicy } from "./domain.js";
import { resolveWallTime } from "./time.js";

type Command =
  | { kind: "draft"; entry: ManualEntry; expectedVersion?: number }
  | { kind: "review" | "confirm" | "deactivate"; version: number }
  | { kind: "preview" | "queue"; version: number; local: string; zone: string; retry: RetryPolicy }
  | { kind: "sent" | "failed" | "taken" | "not_taken" | "cancel" | "snooze" | "follow_up"; jobId: string; attempt: number };

export interface TrustedInstructionAttestation {
  recordId: string;
  version: number;
}

export interface MedicationScope {
  access: AccessContext;
  known?: KnownIdentifiers;
  // Trusted synthetic attestation tied to the exact candidate revision.
  verifiedInstruction?: TrustedInstructionAttestation;
  verifiedPrescriptionHandoff?: { recordId: string; entry: ManualEntry };
  verifiedOccurrence?: { recordId: string; version: number; local: string; zone: string };
}
const textFields = ["name", "strength", "dose", "frequency", "timing", "route", "duration", "additional", "sourceReference"] as const;
const required = new Set(["name", "strength", "dose", "frequency", "timing", "sourceReference"]);
const foods = ["BEFORE_FOOD", "WITH_FOOD", "AFTER_FOOD", "NO_SPECIFIED_RELATIONSHIP", "UNKNOWN"];
const sources = ["PATIENT_ENTERED", "CAREGIVER_ENTERED", "PRESCRIPTION_TRANSCRIPTION", "CLINICIAN_CORRECTION"];
const terminal = new Set(["CANCELLED", "EXPIRED", "ACKNOWLEDGED_TAKEN", "ACKNOWLEDGED_NOT_TAKEN"]);
const rejected = { ok: false } as const;

export function createMedicationService(
  store: PatientStore,
  resolve: () => Promise<MedicationScope | null>,
  audit: (event: AuditEvent) => void | Promise<void>,
  clock: () => number = Date.now,
) {
  return async function run(recordId: string, command: Command) {
    try {
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(recordId)) return rejected;
      const now = clock();
      const at = new Date(now).toISOString();
      const scope = await resolve();
      if (!scope) return rejected;
      const patient = scope.access.patientId;
      const operation = command.kind === "draft" ? "medication_draft"
        : command.kind === "review" || command.kind === "confirm" || command.kind === "deactivate" ? "medication_review"
        : "synthetic_reminder";
      const gate = (text?: string) => evaluateLocal({
        operation, ...(text === undefined ? {} : { payload: {
          text, classification: "SENSITIVE_HEALTH", ...(scope.known ? { known: scope.known } : {}),
        } }),
      }, async () => scope.access, audit, clock);
      if ((await gate()).decision.outcome !== "ALLOW") return rejected;
      let entry: ManualEntry | undefined;
      if (command.kind === "draft") {
        const input = command.entry;
        if (!foods.includes(input.food) || !sources.includes(input.source) || typeof input.ambiguous !== "boolean") return rejected;
        const fields: Partial<Record<typeof textFields[number], string>> = {};
        for (const key of textFields) {
          const value = input[key];
          if (value === undefined && !required.has(key)) continue;
          if (typeof value !== "string" || !value.trim() || value.length > 500) return rejected;
          const result = await gate(value);
          // Require clean entry rather than silently altering an instruction.
          if (result.decision.outcome !== "ALLOW" || result.inspection?.findings.length !== 0) return rejected;
          fields[key] = value;
        }
        entry = { ...fields, food: input.food, source: input.source, ambiguous: input.ambiguous } as ManualEntry;
      }
      const state = await store.read(patient);
      const current = state.records.filter(record => record.id === recordId).at(-1);
      const reservedDraft = command.kind === "draft" && !current && recordId.startsWith("rx-");
      const matchesHandoff = (candidate: MedicationScope | null) => {
        const handoff = candidate?.verifiedPrescriptionHandoff;
        return handoff?.recordId === recordId && entry &&
          (Object.keys(entry) as (keyof ManualEntry)[]).every(key => entry[key] === handoff.entry[key]);
      };
      if (reservedDraft && !matchesHandoff(scope)) return rejected;
      const commit = async (next: PatientState) => {
        // Reload authorization before the atomic write, including resumed calls.
        const fresh = await resolve();
        if (reservedDraft && !matchesHandoff(fresh)) return rejected;
        if (command.kind === "confirm" && (fresh?.verifiedInstruction?.recordId !== recordId ||
            fresh.verifiedInstruction.version !== command.version)) return rejected;
        if (command.kind === "queue") {
          const occurrence = fresh?.verifiedOccurrence;
          if (occurrence?.recordId !== recordId || occurrence.version !== command.version ||
              occurrence.local !== command.local || occurrence.zone !== command.zone) return rejected;
        }
        if (!fresh || fresh.access.patientId !== patient ||
            (await evaluateLocal({ operation }, async () => fresh.access, audit, clock)).decision.outcome !== "ALLOW") return rejected;
        return await store.compareAndSet(patient, state.revision, { ...next, revision: state.revision + 1 })
          ? { ok: true, record: next.records.filter(r => r.id === recordId).at(-1), jobs: next.jobs.filter(j => j.recordId === recordId) } as const : rejected;
      };
      const invalidate = () => state.jobs.map(job => job.recordId === recordId && !terminal.has(job.status)
        ? { ...job, status: "CANCELLED" as const } : job);
      if (entry) {
        if (command.kind !== "draft" || (current?.version ?? 0) !== (command.expectedVersion ?? 0)) return rejected;
        const needsClarification = entry.ambiguous || entry.food === "UNKNOWN" ||
          [entry.frequency, entry.timing].some(value => /^(unknown|unclear|\?)$/i.test(value.trim()));
        const record: MedicationRecord = { id: recordId, patientId: patient, enteredBy: scope.access.actorId,
          createdAt: at, version: (current?.version ?? 0) + 1, entry, confirmation: null,
          status: needsClarification ? "NEEDS_CLINICIAN_CLARIFICATION" : "DRAFT" };
        return commit({ ...state, records: [...state.records.map(r => r === current ? { ...r, status: "SUPERSEDED" as const } : r), record], jobs: invalidate() });
      }
      if (!current) return rejected;
      if ("version" in command && command.version !== current.version) return rejected;
      const updateRecord = (record: MedicationRecord, jobs = state.jobs) =>
        commit({ ...state, records: state.records.map(r => r === current ? record : r), jobs });
      switch (command.kind) {
        case "review":
          return current.status === "DRAFT" ? updateRecord({ ...current, status: "PENDING_REVIEW" }) : rejected;
        case "confirm":
          if (current.status !== "PENDING_REVIEW" || scope.verifiedInstruction?.recordId !== recordId ||
              scope.verifiedInstruction.version !== current.version) return rejected;
          return updateRecord({ ...current, status: "CONFIRMED", confirmation: {
            actor: scope.access.actorId, at, clinicianInstructionVerified: true,
          } });
        case "deactivate":
          return updateRecord({ ...current, status: "INACTIVE" }, invalidate());
        case "preview": case "queue": {
          const verified = scope.verifiedOccurrence;
          if (current.status !== "CONFIRMED" || !current.confirmation || verified?.recordId !== recordId ||
              verified.version !== current.version || verified.local !== command.local || verified.zone !== command.zone) return rejected;
          const dueAtUtc = resolveWallTime(command.local, command.zone);
          const { maxFollowUps, intervalMinutes, quietHours } = command.retry;
          if (!dueAtUtc || Date.parse(dueAtUtc) <= now || !Number.isInteger(maxFollowUps) || maxFollowUps < 0 ||
              maxFollowUps > 3 || !Number.isInteger(intervalMinutes) || intervalMinutes < 15 || intervalMinutes > 1440 ||
              quietHours.length !== 2 || !quietHours.every(hour => Number.isInteger(hour) && hour >= 0 && hour <= 23)) return rejected;
          const id = JSON.stringify([patient, recordId, current.version, dueAtUtc]);
          if (state.jobs.some(job => job.recordId === recordId && job.scheduleVersion === current.version && job.zone !== command.zone)) return rejected;
          const job: ReminderJob = { id, patientId: patient, recordId, scheduleVersion: current.version, dueAtUtc,
            nextAtUtc: dueAtUtc, zone: command.zone, food: current.entry.food, status: "QUEUED", attempts: 0,
            retry: { maxFollowUps, intervalMinutes, quietHours: [...quietHours] } };
          if (command.kind === "preview") return { ok: true, jobs: [job] } as const;
          const existing = state.jobs.find(j => j.id === id);
          return existing ? { ok: true, jobs: [existing] } as const : commit({ ...state, jobs: [...state.jobs, job] });
        }
        default: {
          if (!("jobId" in command) || !["cancel", "sent", "failed", "taken", "not_taken", "snooze", "follow_up"].includes(command.kind)) return rejected;
          const job = state.jobs.find(j => j.id === command.jobId && j.recordId === recordId);
          if (!job || current.status !== "CONFIRMED" || current.version !== job.scheduleVersion ||
              terminal.has(job.status) || job.attempts !== command.attempt) return rejected;
          let updated: ReminderJob;
          if (command.kind === "cancel") updated = { ...job, status: "CANCELLED" };
          else if (command.kind === "taken" || command.kind === "not_taken") {
            if (job.status !== "SENT") return rejected;
            updated = { ...job, status: command.kind === "taken" ? "ACKNOWLEDGED_TAKEN" : "ACKNOWLEDGED_NOT_TAKEN" };
          } else {
            if (now < Date.parse(job.nextAtUtc)) return rejected;
            if (command.kind === "follow_up" && job.status !== "SENT") return rejected;
            if (command.kind === "snooze" && job.status !== "SENT") return rejected;
            if ((command.kind === "sent" || command.kind === "failed") &&
                !["QUEUED", "SNOOZED", "DELIVERY_FAILED"].includes(job.status)) return rejected;
            const nextAtUtc = new Date(now + job.retry.intervalMinutes * 60000).toISOString();
            if (job.attempts >= 1 + job.retry.maxFollowUps ||
                now - Date.parse(job.dueAtUtc) >= 24 * 60 * 60 * 1000) updated = { ...job, status: "EXPIRED" };
            else {
              const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: job.zone, hour: "2-digit", hourCycle: "h23" }).format(now));
              const [start, end] = job.retry.quietHours;
              const quiet = start < end ? hour >= start && hour < end : start > end && (hour >= start || hour < end);
              if (command.kind === "follow_up" || command.kind === "snooze") {
                updated = { ...job, status: quiet && command.kind === "follow_up" ? "EXPIRED" : "SNOOZED", nextAtUtc };
              } else if (quiet && job.attempts > 0) updated = { ...job, status: "EXPIRED" };
              else updated = { ...job, status: command.kind === "sent" ? "SENT" : "DELIVERY_FAILED",
                attempts: job.attempts + 1, nextAtUtc };
            }
          }
          return commit({ ...state, jobs: state.jobs.map(j => j === job ? updated : j) });
        }
      }
    } catch {
      return rejected;
    }
  };
}
