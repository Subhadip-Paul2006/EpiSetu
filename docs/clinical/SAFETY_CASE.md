# Safety case

Phase 2 adds a local operation allowlist with denial of diagnosis, medication advice, individualized risk, emergency triage and other unsupported clinical operations. The gate evaluates typed operation identifiers. See the [Phase 2 report](../governance/PHASE_2_IMPLEMENTATION_REPORT.md).

**Claim:** this documentation describes safeguards and gaps; it does not establish clinical safety. Do not use the prototype for care decisions. The Python deterministic checker is narrow and unvalidated. Phase 1 TypeScript handlers do not classify free text, call a model, persist clinical content, or provide treatment guidance. They return a provisional non-diagnostic notice for non-command text and uploads; no clinician-reviewed emergency detection or translation exists.

| Hazard | Existing evidence / mitigation | Verification gap / residual risk |
|---|---|---|
| Urgent event proceeds normally | Checks ongoing with supplied duration ≥300 seconds, repetition without recovery, breathing concern, injury concern; wrapper short-circuits | Missing duration can evade first rule; no full triage, clinical validation, tests, or reviewed multilingual script |
| Narrative mistaken for diagnosis | Schema docstring calls it patient-reported; Observation labels event as reported | No confirmation/provenance workflow |
| Unsafe medicine/taper guidance | No feature in current code | No interaction policy or red-team tests |
| Unsupported retrieved claim | FTS5 only | No citation/abstention subsystem |
| Unreviewed export | Draft serializer | No approval persistence or profile validator |
| Ambiguous prescription becomes schedule | Synthetic prescription candidates require source verification and version-bound clarification. Phase 3 separates instruction and occurrence attestation | Real OCR and live attestation remain pending |
| Reminder mistaken for dose or silently shifted | No reminder engine exists | Deterministic schedule, acknowledgement, DST and outage tests required |
| Remote provider receives identifiers | No privacy gateway exists | Fail-closed redaction and provider review required before egress |
| Telegram response routed to wrong person | Phase 1 checks private chat and callback sender; synthetic cross-user test passes | Cloud callback/authentication and broader patient authorization unverified |

No severity/likelihood scores: hazard analysis and clinical evidence are absent. A qualified clinical safety owner and bilingual review are required but not identified. Emergency wording needs clinician-approved sources and English/Hindi/Bengali parity review. Urgent response must not depend on remote model/GPU availability. Suicidal-ideation handling is not designed. See [boundaries](CLINICAL_AND_REGULATORY_BOUNDARIES.md) and [tests](../evaluation/TEST_MATRIX.md).
