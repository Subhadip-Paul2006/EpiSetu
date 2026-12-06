export type Food = "BEFORE_FOOD" | "WITH_FOOD" | "AFTER_FOOD" | "NO_SPECIFIED_RELATIONSHIP" | "UNKNOWN";
export type Source = "PATIENT_ENTERED" | "CAREGIVER_ENTERED" | "PRESCRIPTION_TRANSCRIPTION" | "CLINICIAN_CORRECTION" | "AI_DRAFT";
export interface ManualEntry {
  name: string;
  strength: string;
  dose: string;
  frequency: string;
  timing: string;
  route?: string;
  duration?: string;
  additional?: string;
  food: Food;
  source: Source;
  sourceReference: string;
  ambiguous: boolean;
}
export interface MedicationRecord {
  id: string;
  patientId: string;
  enteredBy: string;
  createdAt: string;
  version: number;
  entry: ManualEntry;
  status: "DRAFT" | "PENDING_REVIEW" | "NEEDS_CLINICIAN_CLARIFICATION" | "CONFIRMED" | "INACTIVE" | "SUPERSEDED";
  confirmation: { actor: string; at: string; clinicianInstructionVerified: true } | null;
}
export type JobStatus = "QUEUED" | "SENT" | "DELIVERY_FAILED" | "EXPIRED" | "SNOOZED" | "CANCELLED" | "ACKNOWLEDGED_TAKEN" | "ACKNOWLEDGED_NOT_TAKEN";
export interface ReminderJob {
  id: string;
  patientId: string;
  recordId: string;
  scheduleVersion: number;
  dueAtUtc: string;
  nextAtUtc: string;
  zone: string;
  food: Food;
  status: JobStatus;
  attempts: number;
  retry: RetryPolicy;
}
export interface RetryPolicy {
  maxFollowUps: number;
  intervalMinutes: number;
  quietHours: readonly [number, number];
}
export interface PatientState {
  revision: number;
  records: MedicationRecord[];
  jobs: ReminderJob[];
}
export interface PatientStore {
  read(patientId: string): Promise<PatientState>;
  compareAndSet(patientId: string, expected: number, next: PatientState): Promise<boolean>;
}
export class SyntheticPatientStore implements PatientStore {
  private readonly rows = new Map<string, PatientState>();
  async read(patientId: string): Promise<PatientState> {
    return copy(this.rows.get(patientId) ?? { revision: 0, records: [], jobs: [] });
  }
  async compareAndSet(patientId: string, expected: number, next: PatientState): Promise<boolean> {
    if ((this.rows.get(patientId)?.revision ?? 0) !== expected || next.revision !== expected + 1) return false;
    this.rows.set(patientId, copy(next));
    return true;
  }
}
function copy(state: PatientState): PatientState {
  return JSON.parse(JSON.stringify(state)) as PatientState;
}
