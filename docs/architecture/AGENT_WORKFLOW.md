# Agent workflow

**Current: Partially implemented wrapper, not a Google ADK graph.** `run_workflow` invokes `check_emergency`; a match returns the existing message and skips the injected intake function. Otherwise it calls that function. Retries, timeouts, graph state, audit events, idempotency, and approval gates are absent.

**Target:** validate typed input/provenance → deterministic safety gate → fixed reviewed emergency response or bounded router → optional retrieval → evidence/citation checks → abstain on inadequate/conflicting evidence → human approval before persistence/export. Define timeout, retry, idempotency key, and tool budget per node. Errors fail closed to a safe non-clinical response.

```mermaid
sequenceDiagram
 participant U as User
 participant G as Safety gate
 participant R as Router (planned)
 participant D as Retrieval (planned)
 participant H as Human approval (planned)
 U->>G: Typed event
 alt Rule matches
  G-->>U: Fixed response and short circuit
 else No match
  G->>R: Continue
  opt Evidence required
   R->>D: Bounded query
   D-->>R: Evidence IDs/passages
  end
  R-->>U: Draft with uncertainty
  R->>H: Approval before mutation/export
 end
```

No model, retrieval, mutation, or tool precedes the safety gate. See [safety case](../clinical/SAFETY_CASE.md).
