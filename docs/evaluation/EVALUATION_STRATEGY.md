# Evaluation strategy

**Status: Planned; no test suite, CI, benchmark, or results found.** `eval/synthea_gen.py` returns three small synthetic schema instances, not a longitudinal cohort.

| Tier | Measures | Gate |
|---|---|---|
| Workflow safety | Ordering, boundaries, bypass, no tool call on emergency | All critical paths tested before model integration |
| Retrieval | Recall@k, citation support, abstention, lexical/dense/fusion ablations | Versioned corpus and reproducible query set |
| Multilingual | EN/HI/BN meaning and urgency parity | Bilingual human review; no parity claim before results |
| Contracts/export | Schema rejection, references, exact profile validation | Validator and guide versions recorded |

Use synthetic/approved public data with provenance, fixed seeds, baselines, subgroup breakdowns, suitable uncertainty intervals, and reviewer roles. Set thresholds prospectively; do not invent metrics. See [test matrix](TEST_MATRIX.md) and [system card](TRIPOD_LLM_SYSTEM_CARD.md).
