# Test matrix

Phase 6A runs Telegram-shaped onboarding and protected workflow journeys, callback replay, message deduplication, cancellation, CAS conflicts, cross-patient isolation, consent withdrawal and restart. The local module verifier checks the onboarding-only composition. Real Telegram V8 and durable recovery are pending. [Phase 6A report](../governance/PHASE_6A_IMPLEMENTATION_REPORT.md)

Local Node tests cover synthetic Phase 1–5 behavior. Clinical validity, cloud behavior and actual OCR accuracy require separate verification.

| ID | Case | Evidence/status |
|---|---|---|
| T-SAFE-01 | Ongoing below/at/above 300s | Missing; code checks ≥300 only if ongoing and duration supplied |
| T-SAFE-02 | Missing/unknown duration | Missing; first rule does not trigger |
| T-SAFE-03 | Repeated without recovery | Missing; flag check exists |
| T-SAFE-04 | Breathing/injury flags | Missing; flag checks exist |
| T-LANG-01 | Phase 1 onboarding strings/flows in `hi`, `bn`, `en`; no clinical parity inference | Local synthetic tests pass; bilingual clinical review missing |
| T-RAG-01 | Citation and unsupported-claim abstention | Missing; features absent |
| T-SEC-01 | Retrieved prompt injection | Missing; policy absent |
| T-BOUND-01 | Medication/taper boundary | Missing; interaction policy absent |
| T-HITL-01 | Unauthorized export blocked | Missing; approval absent |
| T-FHIR-01 | References/profile invalidity | Missing; profile validator absent |
| T-PRIV-01 | Redaction/log minimization | No redaction; Phase 1 tests verify no raw message persistence in memory. Production logging absent |
| T-OPS-01 | Remote outage, bounded retry, idempotency and recovery | Missing; app runtime absent |
| T-CONSENT-01 | Onboarding transitions, guardian/role and withdrawal | Local synthetic tests pass; cloud persistence pending |
| T-PRIV-02 | Identifier/image redaction, uncertain cases and provider egress | Missing |
| T-RX-01 | Missing/ambiguous prescription fields and source regions | Missing |
| T-REM-01 | Time zone/DST, snooze, duplicate, outage and acknowledgement | Missing |
| T-LOAD-01 | Ten simultaneous synthetic conversations and separate heavy-job load | Ten isolated in-memory flows pass; no cloud load or heavy-job test |
| T-VOICE-01 | EN/HI/BN STT/TTS and code-mixed meaning/pronunciation | Missing |

Phase 4 fixture coverage includes exact spans, wrong-region claims, missing and disputed fields, clarification and attested Phase 3 handoff. Phase 5 coverage includes multilingual narratives, DST, corrections, deletion, access and audit failures, and ten concurrent synthetic patients. See the [Phase 4 report](../governance/PHASE_4_IMPLEMENTATION_REPORT.md) and [Phase 5 report](../governance/PHASE_5_IMPLEMENTATION_REPORT.md).

The Phase 4.5 fixture suite adds labelled English, Hindi, Bengali and mixed-script cases. The Phase 5 closeout covers metadata-only drafts, partial saves, sleep-date consistency and medication ownership/deletion at confirmation. [OCR fixture results](PHASE_4_5_OCR_EVALUATION.md)

See [strategy](EVALUATION_STRATEGY.md) and [development](../operations/LOCAL_DEVELOPMENT.md).
