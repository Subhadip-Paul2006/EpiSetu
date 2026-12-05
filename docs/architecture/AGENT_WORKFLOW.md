# Agent workflow

**Current:** Phase 1 TypeScript has deterministic onboarding and command routing only. It does not invoke models, retrieval, clinical tools or clinical mutations. Separately, the Python reference `run_workflow` invokes `check_emergency` before an injected intake function; it is not a Google ADK graph. Full retries, timeouts, agent state, audit events and approval gates remain absent. Local consent/callback state uses version checks, but Telegram cloud behavior is unverified.

**Target — PROPOSED TypeScript workflow:** Telegram update → consent/identity/authorization → validated typed input/provenance → deterministic safety gate → fixed reviewed emergency response or explicit task router → deterministic service or privacy gateway and controlled remote inference/retrieval → independent source check → deterministic output/citation check → abstention on inadequate/conflicting evidence → explicit human confirmation → authorized persistence and Telegram response. Repeat gates on retries and resumed jobs. Define timeout, bounded retry, circuit breaker, rate limit, idempotency key, and tool budget per task. Errors fail closed to safe non-clinical wording. The Python wrapper is a reference, not the target orchestrator. Compare custom TypeScript orchestration, LangGraph.js and Mastra before selecting a framework; see [ADR-0006](../adr/ADR-0006-TELEGRAM-TYPESCRIPT-MIGRATION.md).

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

## Proposed routing, jobs and failures

The TypeScript router selects a capability by task, data sensitivity and provider eligibility: deterministic journaling/reminder work stays outside AI; controlled OCR precedes protected medical extraction; a separate verifier examines source regions and evidence; RAG runs only for approved education requests; STT and TTS are separate replaceable services. Provider adapters expose structured output schemas, availability checks, privacy policy, timeout, bounded retries, circuit breaker, rate/cost limit and abstention. A fallback must have equivalent reviewed capability and privacy eligibility; provider rotation cannot evade terms. Never call every model for every task.

Heavy jobs need durable IDs, update deduplication, per-user authorization, bounded concurrency, queue capacity/backpressure, cancellation, priority for safety paths, recovery after restart, and secure result routing. Urgent deterministic responses do not wait in the model queue. Evaluate at least ten simultaneous synthetic conversations separately from ten concurrent heavy OCR/inference jobs. No scale, latency or cost claim exists without measurements. See [evaluation](../evaluation/EVALUATION_STRATEGY.md) and [deployment](../operations/DEPLOYMENT.md).
