# ADR 0008 — Reminder queue boundary

Status: proposed production architecture. Telegram documentation checked 2026-12-08.

| Candidate | Assessment |
|---|---|
| Cloud Tasks and hosted worker | Retry and rate controls are configurable. Task scheduling horizon is 30 days and task retention is 31 days. Application idempotency must outlive the queue deduplication window. The first million billable operations per month are free, then USD 0.40 per million up to the published tier limit, excluding worker and database costs. [Limits](https://docs.cloud.google.com/tasks/docs/quotas) · [Retries](https://docs.cloud.google.com/tasks/docs/configuring-queues) · [Pricing](https://cloud.google.com/tasks/pricing) |
| Hosted periodic worker or self-hosted poller | Candidate for polling an indexed database outbox. Periodic triggers do not replace persistent job state, leases, retry budgets or outage reconciliation. Hosting cost, concurrency and rate limits depend on service selection. |
| Telegram tasks and a single UTC schedule | Candidate wake-up transport. Enqueue is limited to 24 hours ahead. Each accepted task runs at most once, has no automatic retry or directly listable/cancellable ID, and can start late. An overlapping tick is skipped and missed ticks are not replayed. [Official task and schedule documentation](https://core.telegram.org/bots/serverless/#background-tasks) |

Keep the approved vault as the source of truth and run workers independently of the developer laptop. A candidate Telegram schedule would sweep due durable rows in UTC, reserve a versioned lease and enqueue an opaque work reference. Reconcile expired leases, skipped ticks and accepted tasks with unknown outcomes from vault state. Before every delivery attempt, recheck consent, active medication version, occurrence attestation, cancellation and retry budget. A stale queued task becomes a no-op. Acceptance, dispatch result and patient acknowledgement are separate events. A production adapter needs transactional outbox, replay-safe job identity and ambiguity handling. Phase 6A exercises preview only. Cloud and failure recovery testing are pending.
