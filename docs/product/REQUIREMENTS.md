# Product requirements

Phase 6A adds a deterministic application router and local protected conversation tests. Live Telegram composition exposes onboarding and help while protected capture is disabled. See the [Phase 6A report](../governance/PHASE_6A_IMPLEMENTATION_REPORT.md).

Acceptance criteria describe future verification. Phase 1 synthetic onboarding tests exist; clinical, cloud and later-feature evidence remains absent.

| ID | Requirement / rationale | Acceptance / dependency | Status | Verification |
|---|---|---|---|---|
| PRD-ACT-01 | Preserve patient/caregiver wording, language, time, uncertainty | Typed provenance model; consent/data design | Scaffolded reference only | Schema/provenance tests missing |
| PRD-ACT-02 | Gather witness details without diagnosis | Clinically reviewed questions | Planned | Clinician review |
| PRD-REM-01 | Deliver deterministic reminders from explicitly confirmed instructions | No inferred dose/schedule; durable scheduler, time zone and acknowledgement | Proposed | Boundary, DST, outage and clinical review tests missing |
| PRD-CLIN-01 | Traceable pre-visit brief | Confirmed input, citations, uncertainty, approval | Planned | Citation and review protocol |
| PRD-CLIN-02 | Profile-validated export after approval | Exact guide and validator | Proposed; draft Python helper only | Validation and approval absent |
| SAFE-01 | Safety checks before model/tool | Bypass on all paths | Partially implemented | Wrapper exists; tests missing |
| SAFE-02 | No diagnosis or medication direction | Safe refusal and red-team evidence | Planned | Red-team/human review |
| NFR-01 | Telegram-first TypeScript/JavaScript deployment boundary | Compile compatible JS; verify runtime and remote privacy/storage | Local build implemented | Module syntax/import scan passes; cloud runtime and privacy evaluation missing |
| NFR-02 | EN/HI/BN safety parity | Reviewed translations and measured parity | Planned | Evaluation absent |
| PRD-CONSENT-01 | Consent-first onboarding, roles and withdrawal | State machine and revocation tests | Local synthetic implementation | 14 Node tests pass; Telegram cloud state unverified |
| PRD-PRIV-01 | Minimize and protect identifiers before external inference | Fail-closed gateway and tenant isolation | Proposed | No implementation or privacy validation |
| PRD-OCR-01 | Source-grounded prescription draft and independent verification | Unknown fields remain unknown; clinician clarification on ambiguity | Proposed | No OCR/model/provider selected |
| PRD-RAG-01 | Trusted versioned evidence and validated citations | Abstention on missing/conflicting support | Proposed | No approved corpus or citation validator |
| NFR-CONC-01 | Evaluate at least 10 simultaneous conversations | Separate heavy OCR/inference load and recovery tests | Proposed | No load evidence |

See [journeys](USER_JOURNEYS.md), [safety](../clinical/SAFETY_CASE.md), and [test matrix](../evaluation/TEST_MATRIX.md).
