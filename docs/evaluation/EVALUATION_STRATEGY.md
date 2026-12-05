# Evaluation strategy

**Status:** Phase 1 has a local Node test suite for synthetic onboarding and transport state. It is not a clinical, multilingual accuracy, Telegram cloud, or load benchmark. No CI or clinical evaluation exists. `eval/synthea_gen.py` still returns three small Python synthetic schema instances, not a longitudinal cohort.

| Tier | Measures | Gate |
|---|---|---|
| Workflow safety | Ordering, boundaries, bypass, no tool call on emergency | All critical paths tested before model integration |
| Retrieval | Recall@k, citation support, abstention, lexical/dense/fusion ablations | Versioned corpus and reproducible query set |
| Multilingual | EN/HI/BN meaning and urgency parity | Bilingual human review; no parity claim before results |
| Contracts/export | Schema rejection, references, exact profile validation | Validator and guide versions recorded |
| Prescription | OCR field/source alignment, ambiguity, independent verification, confirmation | No guessed instructions or autonomous schedule activation |
| Privacy and isolation | Redaction misses, metadata, wrong-recipient/tenant, consent withdrawal, provider egress | Fail-closed review before external inference |
| Reliability | At least 10 simultaneous synthetic conversations; separate heavy OCR/inference jobs, queue/backpressure, outage recovery and cost | Measured workload and limits before pilot claims |
| Voice and reminders | EN/HI/BN STT/TTS separately; pronunciation, due-time/DST, delivery vs acknowledgement | Bilingual review and deterministic schedule tests |

Use synthetic/approved public data with provenance, fixed seeds, baselines, subgroup breakdowns, suitable uncertainty intervals, and reviewer roles. Set thresholds prospectively; do not invent metrics. See [test matrix](TEST_MATRIX.md) and [system card](TRIPOD_LLM_SYSTEM_CARD.md).
