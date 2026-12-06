import type { ManualEntry, PatientStore } from "../medication/domain.js";
import { createMedicationService, type MedicationScope } from "../medication/service.js";
import type { AuditEvent } from "../security/local-boundary.js";
import { createSyntheticGate, syntheticId, type SyntheticScope } from "../security/protected-synthetic.js";
import type { RevisionStore } from "../security/synthetic-revisions.js";
import { inspectImage, type Upload } from "./intake.js";
import {
  fields, requiredFields, validateExtraction, validateOcr, type Extraction, type Field, type OcrResult,
  type OcrProvider, type ExtractionProvider, type VerificationProvider,
} from "./evidence.js";

export interface Candidate {
  id: string;
  patientId: string;
  version: number;
  status: "awaiting_review" | "reviewed" | "clarification_required" | "sealed";
  evidence: OcrResult;
  providers: readonly [string, string, string];
  extracted: Extraction;
  missing: readonly Field[];
  uncertain: readonly Field[];
  disagreements: readonly Field[];
  patientDisputes?: readonly Field[];
  verified: boolean;
  reviewedBy?: string;
  clarification?: { provenance: "synthetic-clinician"; reviewedVersion: number };
  handoff?: ManualEntry;
}

export interface TrustedClarification {
  provenance: "synthetic-clinician";
  patientId: string;
  candidateId: string;
  version: number;
  instruction: Omit<ManualEntry, "source" | "sourceReference" | "ambiguous">;
}

export interface PrescriptionOptions {
  store: RevisionStore<Candidate>;
  medicationStore: PatientStore;
  resolve: () => Promise<(SyntheticScope & MedicationScope) | null>;
  audit: (event: AuditEvent) => void | Promise<void>;
  ocr: OcrProvider;
  extraction: ExtractionProvider;
  verification: VerificationProvider;
  clarify?: (patient: string, id: string, version: number) => Promise<TrustedClarification | null>;
  clock?: () => number;
}
type Command = { kind: "process"; upload: Upload } | { kind: "view" } |
  { kind: "retry" | "handoff"; version: number } |
  { kind: "review"; version: number; disputed?: readonly Field[] };

function transcribe(candidate: Candidate): TrustedClarification["instruction"] | null {
  const get = (field: Field) => candidate.extracted[field]?.value;
  const name = get("name"), strength = get("strength"), dose = get("dose"),
    frequency = get("frequency"), timing = get("timing");
  const food = get("food");
  if (!name || !strength || !dose || !frequency || !timing || (food !== undefined &&
      food !== "BEFORE_FOOD" && food !== "WITH_FOOD" && food !== "AFTER_FOOD" && food !== "NO_SPECIFIED_RELATIONSHIP")) return null;
  const optional = {};
  for (const key of ["route", "duration", "additional"] as const) {
    const value = get(key);
    if (value !== undefined) Object.assign(optional, { [key]: value });
  }
  return { name, strength, dose, frequency, timing, food: food ?? "NO_SPECIFIED_RELATIONSHIP", ...optional };
}

export function createPrescriptionService(options: PrescriptionOptions) {
  const { store, medicationStore, resolve, audit, ocr, extraction, verification, clarify, clock = Date.now } = options;
  const gate = createSyntheticGate(resolve, audit, clock);

  return async (id: string, command: Command) => {
    try {
      if (!syntheticId(id)) return null;
      const op = command.kind === "process" || command.kind === "retry" ? "prescription_process" : "prescription_review";
      const scope = await gate(op);
      if (!scope) return null;
      const patient = scope.access.patientId;
      const history = await store.read(patient, id);
      const current = history.at(-1);
      const save = async (next: Candidate, content: readonly string[] = []) => {
        const fresh = await gate(op, patient, content);
        if (!fresh || (next.status === "sealed" && !fresh.access.permissions.includes("medication:draft"))) return null;
        return await store.compareAndSet(patient, id, history.length, [...history, next]) ? next : null;
      };
      const inspectStored = (candidate: Candidate) => {
        const lines = candidate.evidence.regions.map(row => row.text);
        const instruction = Object.values(candidate.handoff ?? {}).filter(value => typeof value === "string");
        return [...lines, ...lines.slice(1).flatMap((line, i) => [lines[i] + line, lines[i] + " " + line]), ...instruction];
      };

      if (command.kind === "process") {
        if (current) return null;
        const adapters = [ocr, extraction, verification] as const;
        if (!adapters.every(adapter => adapter.mode === "synthetic-local" && syntheticId(adapter.version))) return null;
        const image = inspectImage(id, command.upload);
        if (!image) return null;
        let evidence: OcrResult | null;
        try {
          if (!await gate(op, patient)) return null;
          evidence = validateOcr(await ocr.extract(image), image);
        } finally {
          image.pixels.fill(0);
        }
        if (!evidence) return null;
        const texts = evidence.regions.map(region => region.text);
        // Scan regions individually plus adjacent text so split identifiers can be detected.
        const inspection = [...texts, ...texts.slice(1).flatMap((line, i) => [texts[i] + line, texts[i] + " " + line])];
        if (!await gate(op, patient, inspection)) return null;
        const minimal = () => evidence.regions.map(({ id, text }) => ({ id, text }));
        const draft = validateExtraction(await extraction.extract(minimal()), minimal());
        if (!draft || !await gate(op, patient, inspection)) return null;
        const result = await verification.verify(minimal(), JSON.parse(JSON.stringify(draft.values)));
        if (!Array.isArray(result) || result.length > fields.length ||
            !result.every(item => fields.some(field => field === item))) return null;
        const disagreements: Field[] = [...new Set<Field>(result)];
        const missing = fields.filter(field => draft.values[field] === undefined);
        const uncertain = fields.filter(field => {
          const claim = draft.values[field];
          const region = evidence.regions.find(row => row.id === claim?.region);
          return draft.unsupported.includes(field) || !!region && (region.uncertain === true ||
            (region.confidence !== undefined && region.confidence < 0.9) ||
            /[?？]|\b(?:unknown|unclear)\b/i.test(claim?.value ?? ""));
        });
        const candidate: Candidate = { id, patientId: patient, version: 1, status: "awaiting_review", evidence,
          providers: [ocr.version, extraction.version, verification.version], extracted: draft.values, missing, uncertain,
          disagreements, verified: disagreements.length === 0 };
        return save(candidate, inspection);
      }

      if (!current || !await gate(op, patient, inspectStored(current))) return null;
      if (command.kind === "view") return current;
      if (command.version !== current.version) return null;
      if (command.kind === "retry") return current; // Explicit replay by accepted revision.
      const ambiguous = !current.verified || current.evidence.status !== "complete" || current.uncertain.length > 0 ||
        current.evidence.regions.some(region => region.uncertain || (region.confidence ?? 1) < 0.9) ||
        (current.patientDisputes?.length ?? 0) > 0 ||
        requiredFields.some(field => current.missing.includes(field)) || transcribe(current) === null;
      if (command.kind === "review") {
        const disputed = command.disputed ?? [];
        if (current.status === "sealed" || !Array.isArray(disputed) || disputed.length > fields.length ||
            !disputed.every(field => fields.includes(field)) ||
            (current.status !== "awaiting_review" && !disputed.length)) return null;
        const patientDisputes = [...new Set([...current.patientDisputes ?? [], ...disputed])];
        return save({ ...current, version: current.version + 1, reviewedBy: scope.access.actorId,
          patientDisputes, status: ambiguous || patientDisputes.length ? "clarification_required" : "reviewed" },
        inspectStored(current));
      }

      if (current.status === "awaiting_review") return null;
      if (!(await gate(op, patient))?.access.permissions.includes("medication:draft")) return null;
      let sealed = current;
      if (current.status !== "sealed") {
        let instruction = transcribe(current);
        if (current.status === "clarification_required") {
          if (!clarify || !await gate(op, patient)) return null;
          const trusted = await clarify(patient, id, current.version);
          if (trusted?.provenance !== "synthetic-clinician" || trusted.patientId !== patient ||
              trusted.candidateId !== id || trusted.version !== current.version) return null;
          instruction = trusted.instruction;
        }
        if (!instruction) return null;
        const { name, strength, dose, frequency, timing, route, duration, additional, food } = instruction;
        const content = [name, strength, dose, frequency, timing, food, route, duration, additional];
        if (content.slice(0, 6).some(value => typeof value !== "string" || !value.trim()) ||
            content.some(value => value !== undefined && (typeof value !== "string" || !value.trim() || value.length > 500)) ||
            !["BEFORE_FOOD", "WITH_FOOD", "AFTER_FOOD", "NO_SPECIFIED_RELATIONSHIP"].includes(food)) return null;
        const handoff: ManualEntry = { name, strength, dose, frequency, timing, food,
          ...(route === undefined ? {} : { route }), ...(duration === undefined ? {} : { duration }),
          ...(additional === undefined ? {} : { additional }),
          source: ambiguous ? "CLINICIAN_CORRECTION" : "PRESCRIPTION_TRANSCRIPTION",
          sourceReference: "rx-" + id + "-v" + current.version, ambiguous: false };
        const saved = await save({ ...current, handoff, version: current.version + 1, status: "sealed",
          ...(ambiguous ? { clarification: { provenance: "synthetic-clinician", reviewedVersion: current.version } } : {}) },
          [...inspectStored(current), ...content.filter((value): value is string => typeof value === "string")]);
        if (!saved) return null;
        sealed = saved;
      }
      if (!sealed.handoff) return null;
      const entry = sealed.handoff;
      const recordId = "rx-" + id;
      const runMedication = createMedicationService(medicationStore, async () => {
        if (!await gate(op, patient)) return null;
        const fresh = await resolve();
        return fresh?.adult === true && fresh.access.patientId === patient
          ? { ...fresh, verifiedPrescriptionHandoff: { recordId, entry } } : null;
      }, audit, clock);
      const fresh = await gate(op, patient, Object.values(entry).filter(value => typeof value === "string"));
      if (!fresh?.access.permissions.includes("medication:draft")) return null;
      const existing = (await medicationStore.read(patient)).records.find(row => row.id === recordId && row.version === 1);
      if (existing) {
        const keys = Object.keys(entry) as (keyof ManualEntry)[];
        return Object.keys(existing.entry).length === keys.length &&
          keys.every(key => existing.entry[key] === entry[key]) ? sealed : null;
      }
      const result = await runMedication(recordId, { kind: "draft", entry });
      return result.ok ? sealed : null;
    } catch {
      return null;
    }
  };
}

