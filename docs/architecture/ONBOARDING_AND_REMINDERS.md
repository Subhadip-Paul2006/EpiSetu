# Onboarding, prescriptions and reminders

**All workflows are PROPOSED; none are implemented.** Every transition validates consent, authorization, input and deterministic safety before mutation or external processing.

## Consent-first onboarding
`welcome/limitations → informed consent → patient or authorized caregiver role → preferred name or nickname → language → age band and adult/minor/guardian requirement → time zone → text/voice mode and voice/tone preference → patient-reported epilepsy journey → wake/sleep and reminder preferences → optional emergency contact → optional protected prescription upload → review → explicit confirmation → feature activation`. Consent withdrawal must disable future processing and start the documented retention/deletion workflow. Collect only necessary identifiers. Do not infer clinical facts from onboarding. Formal, friendly and optionally playful reminders require consent and no shame or coercion.

## Prescription confirmation
`controlled intake → OCR with source regions → privacy checks/protected representation → constrained medical extraction → independent source examination → deterministic field validation → patient/caregiver review → clinician clarification for ambiguous instructions → explicit confirmation → schedule persistence → reminder activation`. Store medication name as written, strength, prescribed dose, frequency, route, timing, food relationship, duration, additional instructions, source references, field confidence, provenance and confirmation state. Missing means unknown. Ambiguous handwriting, decimals, names and directions are never guessed. Human confirmation alone does not resolve ambiguous clinical instructions. AI cannot alter a confirmed schedule.

## Deterministic reminder contract
The scheduler owns due times, named time zone and DST policy, acknowledgements, snooze, bounded retries, quiet hours, cancellation, idempotency, escalation preferences, delivery failures, history, and outage recovery. Notification delivery is not evidence that medication was taken. Wake and meal workflows may change conversational presentation only; they cannot silently delay or suppress a clinician-confirmed medication schedule. Food-related reminders follow confirmed instructions. Never advise doubling a missed dose. A durable remote scheduler and queue must be evaluated; Telegram native cron is unverified.

See [privacy](../security/PRIVACY_AND_THREAT_MODEL.md), [safety](../clinical/SAFETY_CASE.md), and [roadmap](../product/ROADMAP.md).
