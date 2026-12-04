---
name: agentic-rag-engineering
description: Design/review evidence retrieval workflows. Use for RAG engineering; not clinical advice.
---

## Procedure
1. Map current retrieval and preserve source/version/language metadata and stable chunk IDs.
2. Keep deterministic checks before model, retrieval, mutation, and tools.
3. Separate FTS5 baseline from optional verified dense retrieval. Document RRF and evaluate ablations before claiming benefit.
4. Require citation mapping, abstention, prompt-injection handling, and bounded tools.
5. Evaluate against reproducible synthetic baseline.

## Output
Report architecture, typed interfaces, risks, tests, and measured results. Label planned components and unrun tests.
