# Test matrix

No test files or test runner were found. Every case is **Missing** until written and run.

| ID | Case | Evidence/status |
|---|---|---|
| T-SAFE-01 | Ongoing below/at/above 300s | Missing; code checks ≥300 only if ongoing and duration supplied |
| T-SAFE-02 | Missing/unknown duration | Missing; first rule does not trigger |
| T-SAFE-03 | Repeated without recovery | Missing; flag check exists |
| T-SAFE-04 | Breathing/injury flags | Missing; flag checks exist |
| T-LANG-01 | Preserve `hi`, `bn`, `en`; no parity inference | Missing |
| T-RAG-01 | Citation and unsupported-claim abstention | Missing; features absent |
| T-SEC-01 | Retrieved prompt injection | Missing; policy absent |
| T-BOUND-01 | Medication/taper boundary | Missing; interaction policy absent |
| T-HITL-01 | Unauthorized export blocked | Missing; approval absent |
| T-FHIR-01 | References/profile invalidity | Missing; profile validator absent |
| T-PRIV-01 | Redaction/log minimization | Missing; production logging absent |
| T-OPS-01 | Remote outage, bounded retry, idempotency and recovery | Missing; app runtime absent |
| T-CONSENT-01 | Onboarding transitions, guardian/role and withdrawal | Missing |
| T-PRIV-02 | Identifier/image redaction, uncertain cases and provider egress | Missing |
| T-RX-01 | Missing/ambiguous prescription fields and source regions | Missing |
| T-REM-01 | Time zone/DST, snooze, duplicate, outage and acknowledgement | Missing |
| T-LOAD-01 | Ten simultaneous synthetic conversations and separate heavy-job load | Missing |
| T-VOICE-01 | EN/HI/BN STT/TTS and code-mixed meaning/pronunciation | Missing |

See [strategy](EVALUATION_STRATEGY.md) and [development](../operations/LOCAL_DEVELOPMENT.md).
