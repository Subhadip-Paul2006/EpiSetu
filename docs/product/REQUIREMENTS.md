# Product requirements

Acceptance criteria describe future verification. Tests are absent; no requirement is marked implemented merely because a partial field/helper exists.

| ID | Requirement / rationale | Acceptance / dependency | Status | Verification |
|---|---|---|---|---|
| PRD-ACT-01 | Preserve patient/caregiver wording, language, time, uncertainty | Typed provenance model; consent/data design | Partially implemented | Schema/provenance tests missing |
| PRD-ACT-02 | Gather witness details without diagnosis | Clinically reviewed questions | Planned | Clinician review |
| PRD-REM-01 | Display only clinician-confirmed taper schedule | No inferred dose/schedule; confirmation | Planned | Boundary tests and clinical review |
| PRD-CLIN-01 | Traceable pre-visit brief | Confirmed input, citations, uncertainty, approval | Planned | Citation and review protocol |
| PRD-CLIN-02 | Profile-validated export after approval | Exact guide and validator | Scaffolded | Draft helpers only; validation absent |
| SAFE-01 | Safety checks before model/tool | Bypass on all paths | Partially implemented | Wrapper exists; tests missing |
| SAFE-02 | No diagnosis or medication direction | Safe refusal and red-team evidence | Planned | Red-team/human review |
| NFR-01 | Local-first boundary | Offline operation and storage controls | Planned | Threat/deployment evidence |
| NFR-02 | EN/HI/BN safety parity | Reviewed translations and measured parity | Planned | Evaluation absent |

See [journeys](USER_JOURNEYS.md), [safety](../clinical/SAFETY_CASE.md), and [test matrix](../evaluation/TEST_MATRIX.md).
