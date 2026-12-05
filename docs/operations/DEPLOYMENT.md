# Deployment options

**Current status: local synthetic-only Telegram-shaped modules built; no cloud deployment.** No authenticated Telegram project, app server, remote service, container, cloud configuration, clinic package, or release pipeline exists. `tgcloud/` output is generated locally and ignored by Git; it has not been pushed or migrated.

| Option | Possible research use | Constraints |
|---|---|---|
| Telegram Serverless bot | Preferred candidate for transport/lightweight state | Compile TypeScript to supported JS; test module/runtime, quotas, privacy, storage and external integration |
| Independent bot backend | Fallback candidate if Serverless constraints fail | Hosting, secret rotation, update authentication, availability and cost |
| Secured remote inference and durable scheduler | Candidate separate services | Consent/privacy boundary, queue, GPU capacity, retention and outage recovery |
| Local/clinic workstation | Historical research deployment option | Not the target production server; no user interface or governed PHI controls |

The developer laptop is not a production server. Compare remote options on cost/free-tier quotas, GPU/model availability, concurrency, queueing, cold starts, reliability, persistence, retention/training policies, commercial terms, security and scale-up cost. Colab Free and Kaggle Notebooks are experimentation only. Open weights do not mean free inference. Essential consent, safety, journaling and reminders cannot depend on GPU availability. Distinguish free prototype, controlled demo, reliable pilot and production; no tier is operational. No price/free-tier claim is made. Verify provider terms and Telegram execution, storage, secrets, scheduling and file limits before design lock. Real patient data requires separately approved architecture. See [clinic playbook](CLINIC_DEPLOYMENT_PLAYBOOK.md).
