# Data and evidence architecture

**Target design.** The local implementation keeps synthetic stores in memory, with Phase 1 Telegram SQLite scoped to onboarding.

| Domain | Record ownership and retention design |
|---|---|
| Identity and consent | Trusted actor-to-patient link, policy epoch and consent receipt. Isolate from clinical payloads. Revocation invalidates future protected access and pending jobs. |
| Vault | Separate reported observations, clinician instructions, prescription candidates, human approvals and calculated values. Preserve immutable revisions and explicit supersession. Apply category-specific retention and account deletion, including backups and restore-time reconciliation. |
| Approved corpus | Curated evidence only. Ingestion records publisher, exact edition, source URI, approved language and audience, licence, approval, validity interval, checksum and supersession. Retire stale revisions and invalidate index/cache references. |
| Retrieval index | Stable chunk IDs derived from document/revision and structured region. Carry tenant, allowed audience, language, section, start/end offsets, and extraction version. Propagate restrictions to parents, embeddings, summaries and graph nodes. |
| Evidence and citations | Bundle document ID, revision ID, chunk ID, canonical span coordinates, source URI, scope and retrieval date. Map each material claim to independently checked spans. Preserve contradictory evidence and reason-coded abstentions. |
| Queue and audit | Opaque job references and idempotency keys in the queue. Keep audit events restricted and content-free. Retain only required decision codes and correlation identifiers. |

Cross-store references use opaque patient-bound IDs and exact versions. Validate ownership and lifecycle at every dereference. A deleted source can leave historical references without exposing its payload. Define transaction or outbox guarantees before enabling concurrent production writes. Withdrawal, deletion, legal retention and access to backups require explicit policy and tested recovery procedures. See [vault ADR](../adr/ADR-0007-PATIENT-DATA-VAULT.md), [privacy model](../security/PRIVACY_AND_THREAT_MODEL.md) and [source register](../clinical/GUIDELINE_SOURCE_REGISTER.md).

