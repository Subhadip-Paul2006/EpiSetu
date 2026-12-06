# EpiSetu architecture

Start with the executable system, then follow the target and implementation gates. Current paths and proposed capabilities are distinguished throughout.

| Document | Use |
|---|---|
| [Current system](CURRENT_SYSTEM_ARCHITECTURE.md) | Entry points, source evidence, runtime boundaries and status inventory |
| [Target system](TARGET_SYSTEM_ARCHITECTURE.md) | Proposed service ownership, deployment and trust boundaries |
| [Retrieval and RAG](RETRIEVAL_AND_RAG_ARCHITECTURE.md) | Query-to-evidence pipeline, 18 retrieval and trust techniques, fallback behavior |
| [Agent orchestration](AGENT_ORCHESTRATION_ARCHITECTURE.md) | FSM, queue, idempotency, retries, HITL, ReAct and bounded agent roles |
| [Data and evidence](DATA_AND_EVIDENCE_ARCHITECTURE.md) | Versioning, citations, retention and cross-store boundaries |
| [Responsibility matrix](COMPONENT_RESPONSIBILITY_MATRIX.md) | Inputs, outputs, implementation, dependencies, failure, privacy, phase and verification |
| [Architecture decisions](ARCHITECTURE_DECISIONS.md) | Options, open decisions and reversal criteria |
| [Graphify developer tooling](GRAPHIFY_DEVELOPER_TOOLING.md) | Local query, impact and refresh workflow. Archify diagrams document architecture and GraphRAG remains proposed. |
| [Roadmap and acceptance gates](../product/ROADMAP.md#architecture-delivery-gates) | Dependencies and phase ownership |

The [system overview](SYSTEM_ARCHITECTURE.md), [RAG baseline](HYBRID_RAG.md), [workflow notes](AGENT_WORKFLOW.md), [onboarding and reminders](ONBOARDING_AND_REMINDERS.md), [data and FHIR](DATA_MODEL_AND_FHIR.md), [model options](MODEL_RUNTIME_MATRIX.md), [MCP/A2A](MCP_AND_A2A.md) and [Python mapping](LEGACY_PYTHON_MAPPING.md) provide supporting context.

## Interactive diagrams

Download or open each standalone HTML file locally. The source links in current diagrams point to the inspected Git revision. Each JSON candidate can be edited and rerendered with the project-local [Archify skill](../../.agents/skills/archify/SKILL.md).

| Diagram | Scope | Editable source |
|---|---|---|
| [Current EpiSetu runtime](diagrams/archify/current-runtime.html) | Current local | [JSON](diagrams/archify/current-runtime.json) |
| [Target EpiSetu system · proposed](diagrams/archify/target-runtime.html) | Proposed | [JSON](diagrams/archify/target-runtime.json) |
| [Local consent, identity and privacy](diagrams/archify/privacy.html) | Current local | [JSON](diagrams/archify/privacy.json) |
| [Synthetic prescription intake and handoff](diagrams/archify/prescription.html) | Current local | [JSON](diagrams/archify/prescription.json) |
| [Medication and reminder attestation](diagrams/archify/medication.html) | Current local | [JSON](diagrams/archify/medication.json) |
| [Synthetic journal lifecycle](diagrams/archify/journals.html) | Current local | [JSON](diagrams/archify/journals.json) |
| [Hybrid evidence retrieval · proposed](diagrams/archify/retrieval.html) | Proposed | [JSON](diagrams/archify/retrieval.json) |
| [Citation verification and HITL · proposed](diagrams/archify/citations.html) | Proposed | [JSON](diagrams/archify/citations.json) |
| [Queue, retry and idempotency · proposed](diagrams/archify/queue.html) | Proposed | [JSON](diagrams/archify/queue.json) |
| [ReAct and bounded agents · proposed](diagrams/archify/orchestration.html) | Proposed | [JSON](diagrams/archify/orchestration.json) |

To regenerate, run the Archify CLI from the repository root with `finalize architecture <candidate.json> <output.html> --quality showcase --json`. Add `--repo-root .` for candidates with pinned repository sources. Follow the native receipt for layout and browser diagnostics.

