# EpiSetu repository instructions

EpiSetu (Epilepsy Setu / Epilepsy Bridge) is a proposed multilingual, voice-enabled epilepsy journaling and patient-support research platform. The intended primary interface is a Telegram bot. This checkout now contains a **local, synthetic-only Phase 1 TypeScript Telegram foundation** alongside the preserved Python reference scaffold. It has no verified Telegram cloud runtime, remote inference, clinical records, reminder service, or deployment. See [architecture](docs/architecture/SYSTEM_ARCHITECTURE.md), [Phase 0 migration](docs/governance/MIGRATION_REPORT.md), and [Phase 1 report](docs/governance/PHASE_1_IMPLEMENTATION_REPORT.md).

## Working rules
- Treat source and executed tests as implementation truth. Treat official primary sources as external-claim evidence; label proposals and uncertainty. Keep patient/caregiver reports, clinician-confirmed instructions, model drafts, retrieved evidence, calculations, approvals, and exports distinct.
- Use TypeScript-first conventions for future application work: explicit types, small testable deterministic services, validated inputs, timezone-aware instants plus named user time zones. Compile/bundle compatible JavaScript for Telegram Serverless. Node.js may be used for local tooling or separate services; do not assume Node APIs, arbitrary packages, filesystem, cron, or native modules in Telegram's V8 runtime.
- Run deterministic input, consent, authorization, privacy, and clinical safety gates before every model, retrieval, mutation, or external tool, including retries. Emergency-related responses must not depend on an LLM. Never add autonomous diagnosis, definitive seizure classification, prescribing, medication or taper advice, individualized risk prediction, signal interpretation, or autonomous triage.
- Send sensitive material to remote services only through an approved privacy boundary. No raw prescriptions or recordings to public third-party models for redaction. Use synthetic or approved public data only; never add PHI, recordings, secrets, or identifying logs. No claim of clinical safety, regulatory status, certification, accuracy, or production readiness.
- Keep provider and framework choices replaceable. Remote inference and durable scheduling must work independently of the developer laptop. Python may remain in isolated reference, evaluation, OCR, or model-serving components when justified.
- Update relevant docs and status labels when behavior, intended use, data flow, safety, or external evidence changes. Verify links and claims. Use bounded specialist agents or skills for review only when useful; the primary agent owns integration, and agents never make clinical decisions or bypass gates.
- Preserve existing work. Do not commit, push, deploy, provision services, install dependencies, download weights, or use real patient data for docs work.

## Graphify context-efficient development workflow

- Primary and task-specific Codex agents use the project-local `$graphify` skill for broad codebase discovery, cross-module edits, dependency and security investigations. For a trivial known file, inspect the file directly.
- Use `./scripts/graphify-safe.ps1 query "exactSymbol relevantConcept"` first when the local graph is current. Narrow with `explain` or `path`. For shared code use `affected "exactSymbol" --depth 3`.
- Read the source and tests for the relevant paths. Verify security, consent, privacy and domain behavior directly. A graph relationship can be incomplete, inferred or ambiguous. When symbols are missing or Graphify is unavailable, fall back to scoped `rg` and source inspection.
- Keep graph output local and compact. Reserve the full report for architecture audits. Refresh manually after meaningful source changes and after pulls. Use only the wrapper with local AST extraction, disabled model backend and disabled query logging. Keep patient material, secrets and generated tooling out of the graph.
- Graphify helps navigate the code. Archify describes system architecture. Future GraphRAG would use an approved evidence corpus. External provider egress remains denied. See [Graphify tooling](docs/architecture/GRAPHIFY_DEVELOPER_TOOLING.md) and [Archify diagrams](docs/architecture/README.md#interactive-diagrams).

## Done criteria
Report exact changes, checks actually run, unresolved evidence, and repository status. Do not report unrun tests as passing. Read [safety](docs/clinical/SAFETY_CASE.md), [evaluation](docs/evaluation/EVALUATION_STRATEGY.md), and [development](docs/operations/LOCAL_DEVELOPMENT.md) for detail.
