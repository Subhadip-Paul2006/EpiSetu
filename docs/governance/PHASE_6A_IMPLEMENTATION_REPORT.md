# Phase 6A application integration

**PASS WITH CONDITIONS.** The synthetic application router connects Telegram-shaped messages and callbacks to real local domain services. The handler composition remains onboarding-only. Telegram cloud validation, durable storage, connection to live identity and attestation, and production release remain pending.

## Interaction contracts

- Onboard and consent through the existing flow. Choose language explicitly and send `/menu`. A command such as `/seizure sample` opens a patient-scoped record, and buttons offer only the actions valid for its current status. `/cancel` closes the interaction. Journal draft Cancel and Delete are separate actions.
- Seizure and side-effect entries support original narrative. Sleep accepts a partial note. Synthetic structured input uses `json:` followed by a JSON object with fields from the domain types. That allows explicitly dated and zoned sleep intervals and exact owned medication links. Confirm after review, reopen confirmed records to correct them, or view prior revisions through History. A clipped review cannot authorize confirmation.
- Medication drafts support structured fixture input, revision correction and review. Confirm requires an instruction attestation supplied only by the trusted resolver. Preview additionally requires an attested wall time and zone and creates no job. The existing acknowledgement simulation remains a domain capability.
- The prescription command waits for a synthetic document descriptor. The gated intake adapter maps it to a generated BMP fixture. The router supports review, disputes and a request for the Phase 3 draft. Ambiguity remains pending until a trusted clarification is supplied. The deployed handler configuration has no document intake adapter.

Presentation is intentionally minimal for synthetic testing. Localized controls are provisional. Domain payloads are displayed as structured status and evidence, and the fixture workflow uses typed IDs and structured values instead of a guided form for every field.

## Trust, state and storage

The router requires a private chat whose sender matches the chat. Its local identity port resolves Telegram actor, internal patient, adult role, policy version, consent instant, expiry, permissions and optional test attestations. The router refreshes identity and onboarding before domain calls and revalidates before sensitive output. Existing domain gates still guard mutations. Personal Telegram IDs are transport identifiers. Caregiver and minor routes remain blocked, and withdrawals invalidate the current workflow.

Conversation CAS reserves one transition, then persists metadata only. It stores actor-scoped revision, message high-water mark, active record ID and version, patient and consent binding, mode and expiry. A reserved or expired interaction cannot replay its clinical operation. Restart with the same synthetic stores recovers an input step; reopen the record after interruption or expiry. App callback tokens bind actor, state revision and action. Callback acknowledgements carry no record text. Onboarding, conversations, journal revisions, prescription evidence, medications, jobs and content-free audit remain separate interface boundaries.

Current CAS is process-local and domain writes and conversation completion use separate operations. A future vault must verify transactions and version checks, consent revocation under concurrency, record linkage and deletion/tombstones, audit durability, restart reconciliation and replay across instances. A future scheduler adapter should reserve due rows, dispatch opaque leased references, record delivery outcomes separately from acknowledgement and reconcile missed jobs. Phase 6A creates no delivery adapter or task and does not provision infrastructure.

## Runtime and verification

The baseline at `d153a28271729f8b5a7b968c12d7bbc2902dd6a9` passed 55 tests. The final suite passed all 62 tests with zero failures or skips, including seven Phase 6A cases. Typecheck, build, test, check and Git whitespace validation exited zero. The preflight verified 30 modules for layout, SDK and relative JS imports, syntax, selected Node/timer patterns, credential signatures, onboarding schema and default handler composition. No dependencies were added. The locally installed Telegram CLI reported 0.2.0. Platform-native execution remains pending and no authenticated cloud operation ran. [Deployment notes](../operations/DEPLOYMENT.md) · [Reminder ADR](../adr/ADR-0008-REMINDER-QUEUE.md)

Phase 6B requires approved, versioned evidence and source permissions, a scoped lexical baseline, citation-to-claim validation, abstention, prompt-injection tests and multilingual retrieval evaluation. Hybrid search requires evidence of improvement. Phase 6C requires replaceable STT/TTS interfaces, consent and recording minimization, language-level assessment, and explicit failure and correction behavior. Both are future work.

