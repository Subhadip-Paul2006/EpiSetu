# Target system architecture

Phase 6A verifies the local router and synthetic workflows. Live scope resolution, storage and worker dispatch require separately approved adapters. [Integration evidence](../governance/PHASE_6A_IMPLEMENTATION_REPORT.md)

**Status: PROPOSED.** [Current implementation](CURRENT_SYSTEM_ARCHITECTURE.md) identifies executable boundaries.

Future GraphRAG would use the approved evidence corpus. The [Graphify developer graph](GRAPHIFY_DEVELOPER_TOOLING.md) indexes local code for development, and the [Archify diagrams](README.md#interactive-diagrams) describe the architecture.

| Boundary | Proposed design |
|---|---|
| Telegram application | Validate platform sender, private context and callback freshness. Send minimal replies and opaque job references. Keep SDK wiring and limited onboarding storage separate from clinical data. |
| Identity and policy | Resolve trusted actor, patient, delegation scope, consent epoch and expiry. Deny uncertain identity. Recheck before protected output, dispatch, approval and writes. |
| TypeScript domain services | Keep medication, prescriptions and journals as explicit, testable workflows. Compare record versions transactionally. Keep approvals and user reports distinct. |
| Deterministic safety | Typed operation policy and locally executable, reviewed urgent-response path. Clinical recognition and wording require evaluation. Urgent handling has no model, agent or queue dependency. |
| Retrieval and knowledge | Independently deploy a read-only approved corpus service. Enforce ACL before candidate scoring and expansion. Return versioned spans to the evidence verifier. |
| OCR and inference | Capability-specific workers receive only policy-approved minimum input. Approved local OCR must have resource limits and verified artifacts. Any remote route requires separate permission and retention review. Egress stays denied today. |
| Orchestration and review | A deterministic FSM owns execution. Bounded specialists return typed suggestions. Human approvals bind exact revisions and authorize only the recorded purpose. |
| Queue and scheduler | Durable jobs carry opaque references, expiry, revision and dedupe keys. Outbox, worker leases and reconciliation couple state and dispatch. Scheduler owns occurrences and notification lifecycle. |
| Patient-data vault | Independent protected store and access ledger. Managed keys, deletion and restore controls require verification. Clinical data stay separate from the approved corpus and onboarding. |
| Observability and audit | Measure latency, saturation, retries and policy outcomes with bounded labels. Protected audit records establish authorized transitions. Redact traces and omit content. |

Deploy heavy workers independently of the Telegram runtime and developer laptop. Service contracts support replacement and rollback. Deliver capabilities only after [dependency and acceptance gates](../product/ROADMAP.md#architecture-delivery-gates). See [data boundaries](DATA_AND_EVIDENCE_ARCHITECTURE.md) and [decisions](ARCHITECTURE_DECISIONS.md).

