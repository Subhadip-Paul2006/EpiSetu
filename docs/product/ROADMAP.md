# Proposed implementation roadmap

Phase 0 documentation migration is recorded in the [migration report](../governance/MIGRATION_REPORT.md). Phases 1–5 have local synthetic implementations, with conditions on Phase 3 durability and Phase 4 inference. Telegram cloud verification remains pending. Phase 6A has local synthetic integration. Phases 6B, 6C, 7 and 8 remain proposed. Every phase uses synthetic or approved public data until separate clinical, security, privacy, ethics, and regulatory review permits otherwise.

| Phase | Scope and deliverable | Dependencies | Acceptance and test strategy | Safety gate and exclusions |
|---|---|---|---|---|
| 0 | Migrate architecture, instructions, agents, skills, evidence and legacy mapping | Current source inventory; primary docs | Links, syntax, source/status scan, diff review and migration ledger | Preserve Python scaffold; no app, deployment or clinical claim |
| 1 | Telegram handler foundation, consent-first onboarding, English/Hindi/Bengali localization and state | Runtime feasibility, identity/retention design | **Local tests pass**; [Phase 1 report](../governance/PHASE_1_IMPLEMENTATION_REPORT.md). Cloud migration, restart and privacy validation pending | Synthetic only; no inference, medication activation, or real patient data |
| 2 | Privacy gateway, access control and deterministic safety | Phase 1; clinical/privacy threat review | Redaction false-negative tests, tenant isolation, authorization and emergency bypass tests | Fail closed before model/tool/mutation; no claim of clinical validation |
| 3 | Manually confirmed medication record and durable deterministic reminders | Phases 1–2; scheduler and vault decision; clinician-reviewed wording | Time-zone/DST, duplicate, outage, snooze, delivery and acknowledgement tests | No inferred schedule, missed-dose advice, or automatic schedule changes |
| 4 | Local BMP intake, evidence-backed synthetic prescription adapters and Phase 3 draft handoff | Real OCR and provider evidence pending | [Phase 4 report](../governance/PHASE_4_IMPLEMENTATION_REPORT.md) | Trusted clarification for ambiguity, separate instruction and occurrence attestation |
| 4.5 | Labelled prescription fixture evaluation completed | Approved OCR runtime and artifact pending | [Evaluation report](../evaluation/PHASE_4_5_OCR_EVALUATION.md) | Real OCR accuracy remains unmeasured |
| 5 | Local seizure-event, sleep and side-effect journal contracts | Consent, provenance and safety gates | [Phase 5 report](../governance/PHASE_5_IMPLEMENTATION_REPORT.md) | Patient-reported observations and deterministic sleep intervals |
| 6A | Application workflow integration and Serverless readiness | Existing typed domains and local tooling | [Local implementation and tests](../governance/PHASE_6A_IMPLEMENTATION_REPORT.md) | Telegram handlers default to onboarding only |
| 6B | Bounded evidence RAG | Approved corpus, permissions, provenance and ACL-aware lexical baseline | Citation support, abstention, injection and multilingual retrieval tests | Measure hybrid benefit before enabling |
| 6C | Replaceable speech adapters | Consent, recording minimization and approved runtime | Per-language STT/TTS, correction and failure tests | Voice capture and processing remain proposed |
| 7 | Authorized caregiver features, clinician review reports, future FHIR interoperability | Role/consent model, clinical review, exact guide/version | Delegation/revocation, export approval, terminology and profile-validator tests | No autonomous clinician decision or conformance claim |
| 8 | Reliability, synthetic concurrency evaluation, clinical/security review, release decision | Earlier phase evidence; incident/backup plan | At least 10 simultaneous conversation load; separate heavy-job load, recovery, privacy and clinical protocol | Pilot/production remain blocked until governance and review; no automatic release |

See [requirements](REQUIREMENTS.md), [test matrix](../evaluation/TEST_MATRIX.md), and [deployment](../operations/DEPLOYMENT.md).

## Architecture delivery gates

| Milestone | Dependencies | Required evidence |
|---|---|---|
| Phases 1–5 synthetic foundation | Local TypeScript toolchain | Existing phase suites and [current status inventory](../architecture/CURRENT_SYSTEM_ARCHITECTURE.md) |
| 6A local application integration | Phases 1–5 | Synthetic conversation journeys and local module checks |
| 6B approved evidence baseline | Source review, version metadata, ACL and lexical index | Multilingual recall, span support, no cross-scope evidence and abstention on missing or expired sources |
| Optional 6B retrieval enhancements | Lexical baseline and approved inference boundaries | Stage ablations for dense, RRF, rewriting, correction, reranking, diversity and advanced methods. Document quality, latency and cost. |
| 6C voice | Approved adapters and recording policy | Per-language accuracy, correction, fallback and deletion tests |
| 7 reviewed clinical integration | Trusted role and identity, scoped delegation and clinician identity | Revocation, version-bound review and interoperability validation for the chosen profile |
| 8 reliability and release gates | Vault, hosted scheduler, approved environments and clinical/privacy review | Isolation, restore and deletion, replay and outage drills, synthetic concurrency and release approval |
| Optional 8a agent specialization | Deterministic coordinator, independent verification and tool contracts | Measurable quality, latency or cost gain alongside bounded disagreement and worker-failure handling |
