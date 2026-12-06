# ADR 0007 — Patient-data vault boundary

Status: proposed production architecture, local synthetic adapter implemented. Evidence checked 2026-12-06.

| Candidate | Assessment |
|---|---|
| Managed Cloud SQL for PostgreSQL | Private networking and managed backups are available. CMEK and backup retention have their own configuration. PostgreSQL supports portable exports and transaction-based patient isolation at the application layer. Compute, storage, networking and recovery cost depend on region and configuration. [Overview](https://docs.cloud.google.com/sql/docs/postgres/introduction) · [CMEK](https://docs.cloud.google.com/sql/docs/postgres/cmek) · [Backups](https://docs.cloud.google.com/sql/docs/postgres/backup-recovery/backups) · [Pricing](https://cloud.google.com/sql/pricing) |
| Self-managed PostgreSQL | Candidate when the operator can maintain encryption, managed keys, access auditing, patching and tested backup recovery. Operator effort and hosting must be budgeted. Region, terms and cost pending. |
| Telegram SQLite | Keep this limited to onboarding. The required patient-data guarantees and deletion semantics remain unverified. |

Prefer a PostgreSQL-compatible vault behind a TypeScript service. Separate identity mapping from records, jobs and audit. Require encrypted transport and storage, managed key rotation, least privilege, patient isolation, export and verified deletion across restore paths. Establish region, commercial terms, audit settings, free usage, retention and workload cost before selection. Transport and storage encryption alone do not establish end-to-end encryption. The Phase 3 store is memory-only and compares revisions atomically within one process.
