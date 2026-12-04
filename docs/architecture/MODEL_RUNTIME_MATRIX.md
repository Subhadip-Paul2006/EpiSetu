# Model/runtime matrix

No model weights or inference adapter are in the repository. Candidate names are research hypotheses, not install recommendations. Official source review access date: 2026-12-05.

| Intended role / claimed name | Official evidence | Terms/runtime/hardware | Status / fallback |
|---|---|---|---|
| Clinical synthesis: “MedGemma 2 E4B” | Exact checkpoint not verified | Modality, terms, runtime, hardware unverified | Unverified; no model needed by scaffold |
| Multilingual intake: “Gemma 4 E4B” | Exact checkpoint/language fit not verified | No language parity, terms, or hardware inference | Unverified; preserve typed language |
| Embedding: “EmbeddingGemma 2” | Google AI for Developers describes the family and Apache 2.0 weights | Exact artifact/hash, project runtime, hardware, EN/HI/BN performance not evaluated | Family evidence verified; project compatibility unverified; use lexical FTS5 |
| Orchestration: “Google ADK 2.0” | Exact official Python release not verified | Requirements constraint is not implementation | Unverified; current wrapper is plain Python |

Before support, record artifact ID/hash, applicable terms, modality/languages, runtime, hardware measurement, offline behavior, and fallback. See [evidence ledger](../governance/RESEARCH_EVIDENCE_LEDGER.md).
