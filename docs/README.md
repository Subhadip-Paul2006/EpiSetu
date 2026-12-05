# Documentation map

This describes a Python reference scaffold, a local synthetic-only Phase 1 TypeScript/Telegram foundation, and later proposed capabilities, not a validated product. Decision labels are **CONFIRMED**, **PROPOSED**, **PENDING EVALUATION**, **DEFERRED**, and **SUPERSEDED**. Capability labels are **Implemented locally**, **Implemented (reference only)**, **Partially implemented**, **Planned**, **Unverified**, **Blocked**, and **Not in scope**. Source/tests establish implementation; official sources establish external claims. Update affected documents when code or evidence changes.

| Audience | Start |
|---|---|
| Engineer | [local development](operations/LOCAL_DEVELOPMENT.md), [architecture](architecture/SYSTEM_ARCHITECTURE.md) |
| Forward-deployed engineer / clinic IT | [pilot discovery](operations/CLINIC_DEPLOYMENT_PLAYBOOK.md), [privacy](security/PRIVACY_AND_THREAT_MODEL.md) |
| Clinician reviewer | [product brief](product/PRODUCT_BRIEF.md), [safety](clinical/SAFETY_CASE.md), [boundaries](clinical/CLINICAL_AND_REGULATORY_BOUNDARIES.md) |
| Evaluator | [evaluation](evaluation/EVALUATION_STRATEGY.md), [test matrix](evaluation/TEST_MATRIX.md) |

Product: [requirements](product/REQUIREMENTS.md), [journeys](product/USER_JOURNEYS.md), [roadmap](product/ROADMAP.md). Architecture: [system](architecture/SYSTEM_ARCHITECTURE.md), [workflow](architecture/AGENT_WORKFLOW.md), [onboarding/reminders](architecture/ONBOARDING_AND_REMINDERS.md), [RAG](architecture/HYBRID_RAG.md), [data/FHIR](architecture/DATA_MODEL_AND_FHIR.md), [models](architecture/MODEL_RUNTIME_MATRIX.md), [Python migration](architecture/LEGACY_PYTHON_MAPPING.md), [MCP/A2A](architecture/MCP_AND_A2A.md). Governance: [Phase 1 report](governance/PHASE_1_IMPLEMENTATION_REPORT.md), [evidence ledger](governance/RESEARCH_EVIDENCE_LEDGER.md), [decisions](governance/DECISION_LOG.md), [migration report](governance/MIGRATION_REPORT.md), [architecture ADR](adr/ADR-0006-TELEGRAM-TYPESCRIPT-MIGRATION.md).

Status follows checked-in source; target designs remain proposals. Maintainers should update related docs together.
