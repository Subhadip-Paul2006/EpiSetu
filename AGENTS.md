# EpiSetu repository instructions

EpiSetu is a local-first, multilingual epilepsy journaling and clinician pre-visit documentation research prototype. The checkout is a small scaffold; consult [system architecture](docs/architecture/SYSTEM_ARCHITECTURE.md) before describing capabilities.

## Working rules
- Treat source/tests as truth for implementation, official primary sources for external claims, and label intended direction or inference.
- Keep patient/caregiver reports, clinician-confirmed facts, model-extracted drafts, retrieved evidence, calculated results, approvals, and exports distinct.
- Deterministic safety checks precede every model, retrieval, mutation, or external tool. Never add diagnosis, definitive classification, medication/taper recommendations, individualized relapse predictions, physiological-signal analysis, or autonomous triage.
- Synthetic or approved public data only. Never add PHI, raw recordings, secrets, or identifying logs. Do not claim clinical safety, regulatory status, certification, or production readiness.
- Use Python 3.11+ conventions, type hints, small testable functions, and timezone-aware datetimes. Pydantic v2 is used where applicable. Do not claim unconfigured tooling exists.
- Update docs when behavior, intended use, data flow, safety, or external evidence changes. Verify links and status labels.
- Preserve existing work. No commits, pushes, deployments, remote changes, dependencies, or weights for docs work.
- Use specialized Codex agents only for bounded review; the primary agent owns integration. Agents never make clinical decisions or bypass gates.

See [safety case](docs/clinical/SAFETY_CASE.md), [architecture](docs/architecture/SYSTEM_ARCHITECTURE.md), [evaluation](docs/evaluation/EVALUATION_STRATEGY.md), and [local development](docs/operations/LOCAL_DEVELOPMENT.md).

## Done criteria
Report exact changes, checks run, unresolved evidence, and repository status. Never report unrun tests as passing.
