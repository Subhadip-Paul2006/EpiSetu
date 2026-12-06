import type { PatientStore } from "../medication/domain.js";
import type { AuditEvent } from "../security/local-boundary.js";
import { createSyntheticGate, syntheticId, type SyntheticScope } from "../security/protected-synthetic.js";
import type { ErasableRevisionStore } from "../security/synthetic-revisions.js";
import { hasObservation, recordTexts, validateReport, type JournalInput, type JournalRecord, type Kind } from "./domain.js";

export type JournalCommand = { kind: "start"; report: JournalInput; caregiverRelay?: boolean } |
  { kind: "save" | "correct"; version: number; report: JournalInput } |
  { kind: "review" | "confirm" | "cancel" | "delete"; version: number } |
  { kind: "view" | "history" };

export interface JournalOptions {
  stores: Record<Kind, ErasableRevisionStore<JournalRecord>>;
  medicationStore: PatientStore;
  resolve: () => Promise<SyntheticScope | null>;
  audit: (event: AuditEvent) => void | Promise<void>;
  clock?: () => number;
}

export function createJournalService(options: JournalOptions) {
  const { stores, medicationStore, resolve, audit, clock = Date.now } = options;
  const gate = createSyntheticGate(resolve, audit, clock);

  async function validReferences(patient: string, report: JournalInput) {
    if (report.kind === "seizure" && report.sleepId !== undefined) {
      const sleep = await stores.sleep.read(patient, report.sleepId);
      if (!sleep.some(record => record.status === "confirmed")) return false;
    }
    if (report.kind !== "sleep" && report.medication) {
      const reference = report.medication;
      const { records } = await medicationStore.read(patient);
      return records.some(record => record.patientId === patient && record.id === reference.id && record.version === reference.version &&
        record.status === "CONFIRMED" && record.confirmation?.clinicianInstructionVerified === true);
    }
    return true;
  }

  return async (kind: Kind, id: string, command: JournalCommand) => {
    try {
      if (!syntheticId(id) || (kind !== "seizure" && kind !== "sleep" && kind !== "side-effect")) return null;
      const op = command.kind === "view" || command.kind === "history" ? "journal_read"
        : command.kind === "delete" ? "journal_delete" : "journal_write";
      const scope = await gate(op);
      if (!scope) return null;
      const patient = scope.access.patientId;
      const store = stores[kind];
      const history = await store.read(patient, id);
      const current = history.at(-1);
      const prior = history.filter(record => record.status === "confirmed").at(-1);
      if (command.kind === "view" || command.kind === "history") {
        if (!current) return null;
        const selected = command.kind === "history" ? history : [current, ...(prior && prior !== current ? [prior] : [])];
        return await gate(op, patient, selected.flatMap(recordTexts))
          ? { record: current, ...(prior && prior !== current ? { confirmed: prior } : {}),
            ...(command.kind === "history" ? { history } : {}) } : null;
      }
      if (command.kind !== "start" && (!current || !("version" in command) || command.version !== current.version)) return null;
      if (command.kind === "delete") {
        return await gate(op, patient) && await store.erase(patient, id, history.length) ? { deleted: true } : null;
      }
      const recordedAt = new Date(clock()).toISOString();
      let next: JournalRecord;
      if (command.kind === "start" || command.kind === "save" || command.kind === "correct") {
        if (command.kind === "start" && (current || (command.caregiverRelay !== undefined &&
            (typeof command.caregiverRelay !== "boolean" || (command.caregiverRelay && kind !== "seizure"))))) return null;
        if (command.kind === "save" && current?.status !== "draft") return null;
        if (command.kind === "correct" && (!prior || (current?.status !== "confirmed" && current?.status !== "cancelled"))) return null;
        const validated = validateReport(kind, command.report);
        if (!validated || !await gate(op, patient, validated.texts) || !await validReferences(patient, validated.reported)) return null;
        const { reported, calculated } = validated;
        const reporter: JournalRecord["reporter"] = current?.reporter ?? { actorId: scope.access.actorId,
          attribution: command.kind === "start" && command.caregiverRelay ? "caregiver_report_relayed_by_patient" : "patient_reported" };
        next = { id, patientId: patient, reporter, reported, version: history.length + 1, status: "draft",
          createdAt: current?.createdAt ?? recordedAt, recordedAt,
          ...(calculated ? { calculated } : {}),
          ...(reported.kind === "side-effect" && reported.medication ? { association: "patient_reported_possible_association" } : {}),
          ...(command.kind === "correct" && prior ? { correctsVersion: prior.version } :
            current?.correctsVersion === undefined ? {} : { correctsVersion: current.correctsVersion }) };
      } else {
        if (!current) return null;
        if (command.kind === "review" && current.status !== "draft") return null;
        if (command.kind === "confirm" && current.status !== "reviewed") return null;
        if (command.kind === "cancel" && current.status !== "draft" && current.status !== "reviewed") return null;
        const status = command.kind === "review" ? "reviewed" : command.kind === "confirm" ? "confirmed"
          : command.kind === "cancel" ? "cancelled" : null;
        if (!status) return null;
        if (status === "confirmed" && (!hasObservation(current.reported) ||
            !await gate(op, patient, recordTexts(current)) ||
            !await validReferences(patient, current.reported))) return null;
        next = { ...current, status, recordedAt, version: history.length + 1 };
      }
      return await gate(op, patient, recordTexts(next)) &&
        await store.compareAndSet(patient, id, history.length, [...history, next]) ? { record: next } : null;
    } catch {
      return null;
    }
  };
}

