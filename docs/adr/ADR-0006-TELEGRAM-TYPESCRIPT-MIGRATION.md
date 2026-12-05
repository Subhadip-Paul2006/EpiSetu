# ADR-0006: TypeScript-first Telegram architecture

- Status: PROPOSED
- Recorded: 2026-12-05
- Supersedes: [ADR-0001](ADR-0001-LOCAL-FIRST-ARCHITECTURE.md) as the primary application architecture; retains its privacy and offline-constraint findings.

## Decision
Design the application in TypeScript with a Telegram bot as primary interface. Evaluate Telegram Serverless as preferred hosting candidate; emit compatible JavaScript under its documented `tgcloud/` layout. Keep safety, consent, privacy, domain logic, scheduling, inference, retrieval, and persistence separate. Remote inference and durable jobs must not depend on a developer laptop. Keep the existing Python scaffold as a reference until parity tests and explicit retirement approval.

## Alternatives and trade-offs
An independent bot backend may be needed if Telegram Serverless runtime, security, callback, scheduling, or data constraints fail evaluation. Local-first workstation deployment remains a historical research option, not the application baseline. A framework is not required: compare small custom TypeScript workflows with LangGraph.js and Mastra for runtime compatibility, dependency footprint, licensing, deterministic control, structured outputs, observability, concurrency, and deployment complexity. No framework is selected.

## Gates
Before cloud or real-user integration, verify runtime module imports, compiled TypeScript compatibility, resource limits, storage and encryption, identity/consent, secret management, reliable scheduler, privacy posture, model terms, and realistic cost. Phase 1 local compilation is recorded in the [implementation report](../governance/PHASE_1_IMPLEMENTATION_REPORT.md); it does not establish V8 compatibility or clinical/production suitability. See [system architecture](../architecture/SYSTEM_ARCHITECTURE.md), [decision log](../governance/DECISION_LOG.md), and [evidence ledger](../governance/RESEARCH_EVIDENCE_LEDGER.md).
