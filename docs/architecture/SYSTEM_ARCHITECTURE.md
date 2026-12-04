# System architecture

## Current (implemented scaffold)

```mermaid
flowchart LR
 L[SeizureLog model] --> S[Deterministic safety checks]
 S -->|match| E[Fixed English message]
 S -->|no match| I[Injected intake callable]
 Q[Query] --> F[SQLite FTS5 lexical retriever]
 L --> O[Draft Observation helper]
 O --> B[Generic collection Bundle helper]
```

No app server, UI, durable store, model adapter, full ADK graph, approval persistence, dense index, deployment, or profile validator is present. `Embedder` is an unused interface seam.

## Target (planned)

Local workstation boundary contains typed contracts, deterministic safety gate, bounded orchestration, licensed/versioned corpus, retrieval with citations and abstention, optional measured embeddings, human approval, and minimized audit events. Clinic integration and cloud synthetic demos require separate data-flow and threat review. No PHI reaches a model/tool without approved architecture. See [workflow](AGENT_WORKFLOW.md), [RAG](HYBRID_RAG.md), [privacy](../security/PRIVACY_AND_THREAT_MODEL.md).
