# Decision log

Dates are for newly documented proposals, not historic approvals. All decisions are **Proposed** absent implementation/approval evidence.

| ADR | Status/date | Proposal | Reconsideration |
|---|---|---|---|
| [ADR-0001](../adr/ADR-0001-LOCAL-FIRST-ARCHITECTURE.md) | SUPERSEDED for primary application / 2026-12-05 | Historical local-first proposal; privacy findings retained | [ADR-0006](../adr/ADR-0006-TELEGRAM-TYPESCRIPT-MIGRATION.md) |
| [ADR-0002](../adr/ADR-0002-SAFETY-BEFORE-LLM.md) | Proposed / 2026-12-05 | Deterministic gate precedes model/tool | Safety review; ordering invariant remains |
| [ADR-0003](../adr/ADR-0003-HYBRID-RETRIEVAL.md) | Proposed / 2026-12-05 | Keep FTS5 baseline, measure dense option | Corpus and evaluation available |
| [ADR-0004](../adr/ADR-0004-CLINICIAN-REVIEWED-FHIR.md) | Proposed / 2026-12-05 | Approval and exact profile validation | Official guide/validator changes |
| [ADR-0005](../adr/ADR-0005-SYNTHETIC-DATA-ONLY.md) | Proposed / 2026-12-05 | Synthetic-only until governance approval | Ethics, consent, security, privacy sign-off |
| [ADR-0006](../adr/ADR-0006-TELEGRAM-TYPESCRIPT-MIGRATION.md) | PROPOSED / 2026-12-05 | TypeScript-first Telegram bot; Serverless preferred candidate; remote bounded services | Runtime, privacy, scheduler and cost feasibility |

| Decision | Status | Required evidence |
|---|---|---|
| TypeScript-first application and Telegram bot primary interface | PROPOSED | Phase 1 implementation and usability review |
| Telegram Serverless hosting | PENDING EVALUATION | Compile/import/SDK, execution, SQLite/FTS5, quotas, secrets, scheduling, privacy tests |
| Separate clinical vault and durable scheduler | PENDING EVALUATION | Data classification, retention, outage recovery, vendor review |
| Custom TypeScript vs LangGraph.js vs Mastra | PENDING EVALUATION | Runtime compatibility, licensing, footprint, control, observability tests |
| Remote model/OCR/voice/embedding providers | PENDING EVALUATION | Exact cards/terms, privacy, cost, language and measured suitability |
| Python reference scaffold retention | CONFIRMED for Phase 0 | Source preserved; parity and retirement decision in later phase |
| Production/real-patient deployment | DEFERRED | Clinical, security, privacy, ethics, regulatory and reliability gates |

See [ADR template](../templates/ADR_TEMPLATE.md).
