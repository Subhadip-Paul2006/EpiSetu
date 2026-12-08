# Deployment options

## Phase 6A local readiness

Both TypeScript handlers construct the onboarding-only application composition. Synthetic workflow adapters are injected by local tests. No live clinical writes, document fetch, model call, reminder delivery, task module or schedule is configured. Run the local build preflight before an authorized platform test. [Application report](../governance/PHASE_6A_IMPLEMENTATION_REPORT.md)

The guide checked on December 8, 2026 documents isolated V8, flat update handlers and optional task modules, relative JavaScript imports and the platform SDK for APIs, asynchronous SQLite and HTTP. The schema DSL rejects foreign-key declarations. Cache can evict and has a 30-day maximum retention without explicit TTL; KV persists without TTL and rejects writes that need more space when full. These stores have limited value sizes and different consistency behavior. Keep health payloads out of both. Native background tasks and UTC schedule ticks are candidate worker triggers with no automatic task retries or missed-tick replay. [Official Telegram guide](https://core.telegram.org/bots/serverless/) · [Reminder queue decision](../adr/ADR-0008-REMINDER-QUEUE.md)

**Current status: local synthetic-only Telegram-shaped modules built; no cloud deployment.** No authenticated Telegram project, app server, remote service, container, cloud configuration, clinic package, or release pipeline exists. `tgcloud/` output is generated locally and ignored by Git; it has not been pushed or migrated.

| Option | Possible research use | Constraints |
|---|---|---|
| Telegram Serverless bot | Preferred candidate for transport/lightweight state | Compile TypeScript to supported JS; test module/runtime, quotas, privacy, storage and external integration |
| Independent bot backend | Fallback candidate if Serverless constraints fail | Hosting, secret rotation, update authentication, availability and cost |
| Secured remote inference and durable scheduler | Candidate separate services | Consent/privacy boundary, queue, GPU capacity, retention and outage recovery |
| Local/clinic workstation | Historical research deployment option | Not the target production server; no user interface or governed PHI controls |

The developer laptop is not a production server. Compare remote options on cost/free-tier quotas, GPU/model availability, concurrency, queueing, cold starts, reliability, persistence, retention/training policies, commercial terms, security and scale-up cost. Colab Free and Kaggle Notebooks are experimentation only. Open weights do not mean free inference. Essential consent, safety, journaling and reminders cannot depend on GPU availability. Distinguish free prototype, controlled demo, reliable pilot and production; no tier is operational. No price/free-tier claim is made. Verify provider terms and Telegram execution, storage, secrets, scheduling and file limits before design lock. Real patient data requires separately approved architecture. See [clinic playbook](CLINIC_DEPLOYMENT_PLAYBOOK.md).
