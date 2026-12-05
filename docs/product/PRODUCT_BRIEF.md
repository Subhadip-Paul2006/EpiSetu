# Product brief

**Status: local synthetic-only Phase 1 Telegram onboarding plus Python reference scaffold; target clinical product PROPOSED.** EpiSetu (Epilepsy Setu / Epilepsy Bridge) explores a consent-based, Telegram-first, English/Hindi/Bengali voice and text support platform for epilepsy journaling, confirmed medication reminders, trusted education, and clinician-reviewable pre-visit material. It is not a complete end-user product.

| Persona | Need | Boundary |
|---|---|---|
| Patient with current epilepsy or prior diagnosis/clinician-confirmed remission | Record own event description/context and review confirmed reminders | No diagnosis or treatment direction |
| Caregiver | Preserve witnessed sequence and uncertainty | Observation is not a diagnosis |
| Neurologist | Review concise history with provenance | Human remains decision-maker |
| Clinic IT / FDE | Understand Telegram, remote inference and vault boundaries | No real-PHI deployment authorization |

Proposed modes: consent-based onboarding; manually confirmed medication records and deterministic reminders; event, sleep and side-effect journaling; post-remission check-ins displaying only clinician-confirmed instructions; bounded cited education; caregiver help; clinician pre-visit review. Voice input/output and prescription extraction require separate protected processing. The value proposition is clearer longitudinal history and support, not automated decisions. Non-goals include diagnosis, definitive classification, signal analysis, autonomous triage, medication/taper recommendations, individualized recurrence risk, and certification claims.

Success measures are proposed: provenance completeness, missing-data visibility, safe bypass ordering, evidence traceability, and clinician usability. All need a defined protocol and measurement. See [requirements](REQUIREMENTS.md), [journeys](USER_JOURNEYS.md), and [current capabilities](../../README.md).
