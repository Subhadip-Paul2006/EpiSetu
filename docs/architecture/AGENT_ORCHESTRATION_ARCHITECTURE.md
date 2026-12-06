# Agent orchestration architecture

**PROPOSED extensions.** Today, onboarding and synthetic domain services have deterministic commands and explicit state. They do not invoke agents. Production training and evaluation datasets exclude patient data.

## 19. Finite State Machine

Use explicit transition table and CAS. Persist terminal outcomes and replay-safe action IDs. It receives Typed event, version and policy receipt. It produces Next state or rejection. Integrates with All workflows. On failure, Reject stale/unknown transitions. Verify with Transition and replay tests.

## 20. Idempotency and Deduplication

Use transactionally reserved keys and immutable target revisions. Reconcile ambiguous sends. It receives Job identity, action scope and revision. It produces Prior result or one authorized effect. Integrates with Dispatch, retries and external effects. On failure, Return prior status or reconcile. Verify with Duplicate/concurrent/crash recovery tests.

## 21. Retry and Circuit Breaker

Backoff with jitter, half-open probe and fresh policy per attempt. Tune by workload. It receives Typed fault, attempt budget, deadline. It produces Retry, open circuit or terminal failure. Integrates with Worker and provider boundaries. On failure, Open circuit and use safe fallback or abstain. Verify with Retry budget and outage drills.

## 22. Queue-based Processing

Use transaction outbox with leases, redelivery and reconciliation. Revalidate before each effect. It receives Opaque job reference and expiry. It produces Lease, completion or terminal event. Integrates with FSM to workers. On failure, Expire stale or unauthorized jobs. Verify with Lost-worker, repeated delivery and restore drills.

## 23. Human-in-the-Loop (HITL)

Bind actor, role, patient, revision and purpose. Never infer approval from silence. It receives Evidence, uncertainty and intended action. It produces Signed approval, clarification, denial or expiry. Integrates with Before protected write or regulated delivery. On failure, Remain pending or abstain. Verify with Wrong actor, expired approval and stale revision tests.

## 24. ReAct

Constrain reasoning/action loop with schema, tool allowlist and fixed budget. FSM owns transitions. It receives Typed state and authorized evidence scope. It produces Observations and suggested next action. Integrates with Optional orchestrator subtask. On failure, Terminate and abstain. Verify with Tool scope and bounded termination.

## 25. Multi-Agent Swarm

Start sequential with one orchestrator and five roles. Release parallelism only after measured benefit. It receives Purpose-scoped ticket with authorized inputs. It produces Evidence packets, verification and draft. Integrates with Read-only workers feed orchestrator. On failure, Fail closed on required worker outage. Verify with Disagreement, permissions, latency and cost.

## Specialized tasks

| Role | Permitted input and tools | Required output |
|---|---|---|
| Orchestrator | Typed event, budget, authorized state and policy receipts. Request scoped specialist tasks and ask the FSM to apply a proposed transition. | Terminal recommendation or authorized transition request, with policy and evidence references. |
| Retrieval specialist | Minimal approved query and eligible corpus. Read-only retrieval and expansion. | Document/revision IDs, spans, scope, conflict and missing-evidence signals. |
| Evidence verifier | Candidate claims and underlying authorized evidence. Independent exact-span and support checks. | Claim-level pass, unsupported, conflict or abstain with cited evidence. |
| Safety/privacy reviewer | Scoped action, evidence and policy metadata. Read-only policy checks. | Denial, permitted scope or required human review. Deterministic policy has precedence. |
| Response composer | Authorized evidence, language and permitted template. Compose or revise within the task budget. | Draft with per-claim evidence and clearly marked uncertainty. |

Workers cannot write records, dispatch reminders, change access, select a clinician identity or create approvals. When workers disagree, the coordinator follows deterministic denial first and requires independent evidence validation. Unresolved material conflicts go to a human reviewer or abstain. The final answer is delivered only by the FSM after current authorization, successful verification and required human approval.

Start sequential with a proposed maximum of one corrective retrieval and one retry for a transient worker failure. Use an initial five-second worker deadline and 15-second synchronous request budget as design hypotheses, to be validated and adjusted by workload tests. Long jobs need explicit expiry and lease ceilings. Required worker failures yield pending or abstention. Parallel execution is an optional optimization after latency, quality and cost tests.

Every durable attempt rechecks purpose, consent, revision, approval and deadline. The idempotency key identifies the effect across attempts. The attempt counter limits recovery. Retry only typed transient failures. Deadlines, lost authorization, stale versions and exhausted budgets lead to terminal outcomes. Human approvals bind exact versions and never schedule or activate by implication. The urgent safety path remains independent of workers, queues and agents. [Queue ADR](../adr/ADR-0008-REMINDER-QUEUE.md)

