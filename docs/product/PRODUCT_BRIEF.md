# Product brief

**Status: Scaffolded research prototype.** EpiSetu explores organizing patient/caregiver reports into clinician-reviewable pre-visit material. It is not a complete end-user product.

| Persona | Need | Boundary |
|---|---|---|
| Patient | Record own event description/context | No diagnosis or treatment direction |
| Caregiver | Preserve witnessed sequence and uncertainty | Observation is not a diagnosis |
| Neurologist | Review concise history with provenance | Human remains decision-maker |
| Clinic IT / FDE | Understand local data and integration boundaries | No real-PHI deployment authorization |

Modes: active event journaling; post-remission check-ins with only clinician-confirmed taper information; clinician pre-visit review. The value proposition is clearer longitudinal history, not automated decisions. Non-goals include diagnosis, definitive classification, signal analysis, autonomous triage, medication/taper recommendations, individualized recurrence risk, and certification claims.

Success measures are proposed: provenance completeness, missing-data visibility, safe bypass ordering, evidence traceability, and clinician usability. All need a defined protocol and measurement. See [requirements](REQUIREMENTS.md), [journeys](USER_JOURNEYS.md), and [current capabilities](../../README.md).
