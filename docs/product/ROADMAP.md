# Proposed implementation roadmap

All phases are **PROPOSED**. Phase 0 is documentation and architecture migration; no application feature is delivered by it. Every later phase uses synthetic or approved public data until separate clinical, security, privacy, ethics, and regulatory review permits otherwise. Each completion gate requires executed evidence, not a document assertion.

| Phase | Scope and deliverable | Dependencies | Acceptance and test strategy | Safety gate and exclusions |
|---|---|---|---|---|
| 0 | Migrate architecture, instructions, agents, skills, evidence and legacy mapping | Current source inventory; primary docs | Links, syntax, source/status scan, diff review and migration ledger | Preserve Python scaffold; no app, deployment or clinical claim |
| 1 | Telegram handler foundation, consent-first onboarding, English/Hindi/Bengali localization and state | Runtime feasibility, identity/retention design | Synthetic update replay, state transitions, language and consent withdrawal tests | No inference, medication activation, or real patient data |
| 2 | Privacy gateway, access control and deterministic safety | Phase 1; clinical/privacy threat review | Redaction false-negative tests, tenant isolation, authorization and emergency bypass tests | Fail closed before model/tool/mutation; no claim of clinical validation |
| 3 | Manually confirmed medication record and durable deterministic reminders | Phases 1–2; scheduler and vault decision; clinician-reviewed wording | Time-zone/DST, duplicate, outage, snooze, delivery and acknowledgement tests | No inferred schedule, missed-dose advice, or automatic schedule changes |
| 4 | Controlled OCR, protected prescription extraction, independent verification and confirmation | Phases 2–3; secured OCR/model terms; evidence regions | Synthetic handwriting/ambiguity/decimal, missing-field and source-verification tests | Unknown stays unknown; clinician clarification for ambiguity; no automatic activation |
| 5 | Seizure-event journal, sleep and side-effect tracking | Consent, provenance and safety gates | Synthetic multilingual schema, correction, retention and audit tests | Patient reports never become diagnosis or physiological interpretation |
| 6 | Bounded evidence RAG and replaceable speech-to-text/text-to-speech | Approved corpus, provider privacy, model and storage evaluation | Retrieval/citation/abstention, prompt injection, pronunciation and language review | No fabricated citations or unsupported personalized advice |
| 7 | Authorized caregiver features, clinician review reports, future FHIR interoperability | Role/consent model, clinical review, exact guide/version | Delegation/revocation, export approval, terminology and profile-validator tests | No autonomous clinician decision or conformance claim |
| 8 | Reliability, synthetic concurrency evaluation, clinical/security review, release decision | Earlier phase evidence; incident/backup plan | At least 10 simultaneous conversation load; separate heavy-job load, recovery, privacy and clinical protocol | Pilot/production remain blocked until governance and review; no automatic release |

See [requirements](REQUIREMENTS.md), [test matrix](../evaluation/TEST_MATRIX.md), and [deployment](../operations/DEPLOYMENT.md).
