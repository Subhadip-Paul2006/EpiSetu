---
name: agentic-rag-engineering
description: Design/review evidence retrieval workflows. Use for RAG engineering; not clinical advice.
---

## Procedure
1. Map the retained Python FTS5 baseline and proposed TypeScript retrieval separately; preserve approved source/version/evidence level/language metadata and stable chunk IDs.
2. Keep deterministic checks before model, retrieval, mutation, and tools.
3. Verify FTS5/vector support for the selected production store; do not infer Telegram SQLite extensions from local Python. Document optional dense/RRF and evaluate ablations before claiming benefit.
4. Require citation mapping, abstention, prompt-injection handling, and bounded tools.
5. Evaluate against reproducible synthetic baseline.

## Output
Report TypeScript-facing architecture, privacy boundary, typed interfaces, risks, tests and measured results. Label planned components and unrun tests.
