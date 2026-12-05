# Python reference to TypeScript migration map

**Status: PROPOSED mapping; no TypeScript replacement exists.** The Python files remain a narrow reference. Python 3.11+ and Pydantic v2 apply to retained Python code, not the target Telegram runtime. `requirements.txt` remains for that code; its ADK/FastAPI constraints are not evidence of a deployed app. No Python source or dependency was removed in Phase 0.

| Existing module | Existing behavior | Target TypeScript responsibility and parity | Safety, dependencies, test, phase |
|---|---|---|---|
| `episetu/schemas/ilae_2025.py` | Pydantic patient-reported log, language enum and aware timestamp | Domain contract with validation, timezone, uncertainty and provenance; preserve rejection of missing text/naive time | Do not infer seizure type; synthetic schema parity, phase 2/5 |
| `episetu/safety/emergency_rules.py` | Four narrow flags and fixed English response | Deterministic first gate with reviewed localized wording and explicit unknown-input path | Do not weaken bypass; boundary and language tests, phase 2 |
| `episetu/adk_graph/workflow.py` | Safety check before one injected callable | Bounded TypeScript task router with repeated gates, idempotency, privacy and abstention | Current wrapper is not ADK; bypass/retry tests, phase 2/4/6 |
| `episetu/rag/retriever.py` | Local SQLite FTS5 lexical search; unused embedder interface | Approved versioned corpus and portable lexical adapter, optional evaluated dense fusion | Do not assume Telegram FTS5/vector support; citation and injection tests, phase 6 |
| `episetu/schemas/abdm_fhir.py` | Draft Observation and generic collection Bundle | Approved export mapper with provenance and exact profile validation | No ABDM conformance from current helper; validator and reference tests, phase 7 |
| `eval/synthea_gen.py` | Three synthetic schema instances, no cohort | Reproducible synthetic fixtures and multilingual evaluation harness | No real PHI or benchmark claim; fixture provenance tests, phases 1–8 |
| `episetu/**/__init__.py`, `eval/__init__.py` | Python package markers | No direct runtime mapping | Retain with reference code; retire only after reviewed parity and dependency audit |

Potential isolated Python OCR/model-serving or evaluation services require their own trust boundary, data policy, interface contracts and justification. They are not authorization to run Python Google ADK as the Telegram orchestrator.
