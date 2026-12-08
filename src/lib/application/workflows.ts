import { createJournalService, type JournalCommand, type JournalOptions } from "../journal/service.js";
import { type JournalInput } from "../journal/domain.js";
import type { ManualEntry, PatientStore } from "../medication/domain.js";
import { createMedicationService } from "../medication/service.js";
import { fields, type Field } from "../prescription/evidence.js";
import type { Upload } from "../prescription/intake.js";
import { createPrescriptionService, type PrescriptionOptions } from "../prescription/service.js";
import { evaluateLocal, type AuditEvent } from "../security/local-boundary.js";
import { createSyntheticGate } from "../security/protected-synthetic.js";
import type { Message } from "../types.js";
import type { Request, Result, WorkflowPort } from "./router.js";

export interface SyntheticDocumentIntake {
  // Trusted local test adapter. The input descriptor is never stored or fetched by the application.
  fixture(message: Message, actor: number): Promise<Upload | null>;
}

export interface SyntheticWorkflows {
  medication: PatientStore;
  journals: JournalOptions["stores"];
  prescriptions: Pick<PrescriptionOptions, "store" | "ocr" | "extraction" | "verification" | "clarify">;
  document: SyntheticDocumentIntake;
  audit: (event: AuditEvent) => void | Promise<void>;
  clock?: () => number;
}

const readObject = (text: string): Record<string, unknown> => {
  const parsed: unknown = JSON.parse(text);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw Error("Invalid fixture fields");
  return parsed as Record<string, unknown>;
};
function view(record: { version: number; status: string }, fields: unknown): Result {
  return { record: { version: record.version, status: record.status,
    text: record.status + " · v" + record.version + "\n" + JSON.stringify(fields, null, 2) } };
}
function journalCommand(request: Request): JournalCommand | null {
  const { action, area, text, version } = request;
  if (action === "open") return { kind: "view" };
  if (action === "history") return { kind: "history" };
  if (action === "save" && text !== undefined) {
    const input = text.startsWith("json:") ? readObject(text.slice(5))
      : area === "sleep" ? { notes: text } : { narrative: text };
    const report = { ...input, kind: area } as JournalInput;
    return version === undefined ? { kind: "start", report }
      : { kind: "save", report, version };
  }
  if (version === undefined) return null;
  if (action === "review" || action === "confirm" || action === "cancel" || action === "delete") return { kind: action, version };
  return null;
}

export function createSyntheticWorkflows(deps: SyntheticWorkflows): WorkflowPort {
  const { audit, clock = Date.now, medication, document } = deps;
  return async (request, resolve) => {
    const { area, id, action, version, text, message } = request;
    if (area === "prescription") {
      const run = createPrescriptionService({ ...deps.prescriptions, medicationStore: medication, resolve, audit, clock });
      const base = { kind: "view" } as const;
      let candidate;
      if (action === "upload" && message) {
        const gate = createSyntheticGate(resolve, audit, clock);
        const actor = (await resolve())?.telegramActor;
        const scope = await gate("prescription_process");
        if (!scope || actor === undefined) return null;
        const upload = await document.fixture(message, actor);
        candidate = upload && await run(id, { kind: "process", upload });
      } else if (action === "open") candidate = await run(id, base);
      else if (version !== undefined && (action === "review" || action === "handoff")) {
        candidate = await run(id, { kind: action, version });
      } else if (version !== undefined && action === "dispute" && text) {
        const disputed = text.trim().split(/\s+/);
        if (!disputed.every(value => fields.includes(value as Field))) return null;
        candidate = await run(id, { kind: "review", version, disputed: disputed as Field[] });
      }
      return candidate ? view(candidate, { extracted: candidate.extracted, uncertain: candidate.uncertain,
        disagreements: candidate.disagreements, missing: candidate.missing, disputes: candidate.patientDisputes })
        : action === "open" ? { record: null } : null;
    }

    if (area === "medication") {
      const scope = await resolve();
      if (!scope) return null;
      const gate = async (texts: string[] = []) => (await evaluateLocal({ operation: "medication_review" },
        async () => (await resolve())?.access ?? null, audit, clock, texts, scope.known)).decision.outcome === "ALLOW";
      if (!await gate()) return null;
      const records = (await medication.read(scope.access.patientId)).records;
      const record = records.filter(row => row.id === id && row.patientId === scope.access.patientId).at(-1);
      const show = async (item: NonNullable<typeof record>) =>
        await gate(Object.values(item.entry).filter(value => typeof value === "string")) ? view(item, item.entry) : null;
      if (action === "open") return record ? show(record) : { record: null };
      if ((record?.version ?? 0) !== (version ?? 0)) return null;
      const run = createMedicationService(medication, resolve, audit, clock);
      if (action === "save" && text?.startsWith("json:")) {
        const input = readObject(text.slice(5));
        const entry = { ...input, source: "PATIENT_ENTERED", sourceReference: "manual", ambiguous: false } as unknown as ManualEntry;
        const result = await run(id, { kind: "draft", entry, expectedVersion: version ?? 0 });
        return result.ok && "record" in result && result.record ? show(result.record) : null;
      }
      if (version === undefined || !record) return null;
      if (action === "review" || action === "confirm") {
        const result = await run(id, { kind: action, version });
        return result.ok && "record" in result && result.record ? show(result.record) : null;
      }
      if (action === "preview" && scope.verifiedOccurrence) {
        const { local, zone } = scope.verifiedOccurrence;
        const result = await run(id, { kind: "preview", version, local, zone,
          retry: { maxFollowUps: 0, intervalMinutes: 15, quietHours: [0, 0] } });
        if (result.ok && result.jobs[0]) return view(record, { previewUtc: result.jobs[0].dueAtUtc, zone });
      }
      return null;
    }

    const run = createJournalService({ stores: deps.journals, medicationStore: medication, resolve, audit, clock });
    let command = journalCommand(request);
    if (!command) return null;
    if (command.kind === "save" && version !== undefined) {
      const current = await run(area, id, { kind: "view" });
      if (!current || !("record" in current) || current.record.version !== version) return null;
      if (current.record.status === "confirmed" || current.record.status === "cancelled") {
        command = { kind: "correct", version, report: command.report };
      }
    }
    const result = await run(area, id, command);
    if (!result) return action === "open" ? { record: null } : null;
    if ("deleted" in result) return { record: null };
    return view(result.record, "history" in result && result.history ? result.history.map(row => ({
      version: row.version, status: row.status, reported: row.reported,
    })) : { reported: result.record.reported, calculated: result.record.calculated, association: result.record.association });
  };
}

