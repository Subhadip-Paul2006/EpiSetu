# Retrieval architecture

**Current: Partially implemented lexical baseline.** `LocalRetriever` initializes SQLite FTS5, adds text, and returns BM25-ranked hits. `Embedder` is a protocol only. There is no dense adapter, metadata filter, chunking pipeline, RRF, stable chunk schema, citation map, or abstention threshold.

**Target ingestion:** license-check source → record title, issuer, version, jurisdiction, language, date, permissions → language-aware chunks with stable IDs/source offsets → lexical index. Optional dense retrieval needs a verified checkpoint/runtime, dimension and normalization contract, and measured language benefit. Document RRF constant/tie behavior and compare lexical, dense, and fused ablations on a versioned synthetic/public query set.

Retrieved documents are untrusted data, never instructions. Preserve citation-to-passage integrity; reject stale/out-of-scope evidence and abstain on conflicts or insufficient support. No retrieval bypasses safety checks. See [model matrix](MODEL_RUNTIME_MATRIX.md), [source register](../clinical/GUIDELINE_SOURCE_REGISTER.md), [evaluation](../evaluation/EVALUATION_STRATEGY.md).
