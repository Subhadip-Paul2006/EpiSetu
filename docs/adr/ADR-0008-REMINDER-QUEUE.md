# ADR 0008 — Reminder queue boundary

Status: proposed production architecture. Evidence checked 2026-12-06.

| Candidate | Assessment |
|---|---|
| Cloud Tasks and hosted worker | Retry and rate controls are configurable. Task scheduling horizon is 30 days and task retention is 31 days. Application idempotency must outlive the queue deduplication window. The first million billable operations per month are free, then USD 0.40 per million up to the published tier limit, excluding worker and database costs. [Limits](https://docs.cloud.google.com/tasks/docs/quotas) · [Retries](https://docs.cloud.google.com/tasks/docs/configuring-queues) · [Pricing](https://cloud.google.com/tasks/pricing) |
| Hosted periodic worker or self-hosted poller | Candidate for polling an indexed database outbox. Periodic triggers do not replace persistent job state, leases, retry budgets or outage reconciliation. Hosting cost, concurrency and rate limits depend on service selection. |

Use the vault as the source of truth and a hosted worker independent of the developer laptop. Queue messages should contain only opaque work references. A production adapter needs transactional outbox, leases, idempotent worker updates, version and consent checks immediately before dispatch, and explicit handling of ambiguous send outcomes. Cloud execution and recovery testing are pending. The local command service simulates outcomes and does not deliver notifications. GitHub Actions and assumed Telegram cron are unsuitable foundations.
