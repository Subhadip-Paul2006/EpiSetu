# Current system architecture

Both handlers now construct `createApplication(new TelegramRepository())`. The default composition forwards onboarding commands and blocks protected workflows. The synthetic harness supplies typed domain adapters and uses the same transport. [Phase 6A integration](../governance/PHASE_6A_IMPLEMENTATION_REPORT.md)

[Graphify](GRAPHIFY_DEVELOPER_TOOLING.md) is a developer-side index of this source tree. The executable paths below use the TypeScript application and its own storage interfaces.

## Executable paths

- **Telegram onboarding.** The [message handler](../../src/handlers/message.ts) and [callback handler](../../src/handlers/callback_query.ts) route through the [application composition](../../src/lib/application/router.ts). The [transport](../../src/lib/telegram-transport.ts) maps replies to the SDK and acknowledges callbacks. [Onboarding](../../src/lib/onboarding.ts) validates the private-chat actor, command and callback freshness, controls consent and profile transitions, and localizes replies. The [repository](../../src/lib/telegram-repository.ts) uses parameterized versioned operations against the minimal [onboarding schema](../../src/schema.ts). The synthetic harness substitutes memory and local fixtures.
- **Protected local calls.** Trusted resolvers pass access context to [access control](../../src/lib/security/access-control.ts). [`evaluateLocal`](../../src/lib/security/local-boundary.ts) applies operation allowlists, consent and patient binding, optional exact-text PII inspection, and a content-free policy audit. [`createSyntheticGate`](../../src/lib/security/protected-synthetic.ts) adds adult/patient binding to journals and prescriptions. [Provider egress](../../src/lib/security/provider-egress.ts) denies transmission.
- **Medication and reminder simulation.** [`createMedicationService`](../../src/lib/medication/service.ts) validates revision and wording, uses distinct review/instruction-attestation/occurrence-attestation checks, and updates records and jobs through [`PatientStore`](../../src/lib/medication/domain.ts) CAS. [Wall-time conversion](../../src/lib/medication/time.ts) rejects DST folds and gaps. Delivery and acknowledgement are separate simulated events.
- **Prescription pipeline.** [`inspectImage`](../../src/lib/prescription/intake.ts) bounds and canonicalizes BMP pixels. [Fixture adapters](../../src/lib/prescription/evidence.ts) return OCR regions, source-aligned fields and verifier findings. [`createPrescriptionService`](../../src/lib/prescription/service.ts) gates processing, clears its pixel buffer, retains provenance and uncertainty, requires review or exact-revision clarification, and seals a recoverable handoff to a Phase 3 draft.
- **Journals.** [`createJournalService`](../../src/lib/journal/service.ts) accepts three [report shapes](../../src/lib/journal/domain.ts), uses patient-scoped [revision stores](../../src/lib/security/synthetic-revisions.ts), and supports save, review, confirmation, correction, history, cancellation and deletion. Corrections preserve prior confirmed data, and deletion leaves a payload-free replay tombstone. Medication links identify a confirmed, owned revision. Sleep intervals are deterministic elapsed time from explicitly dated inputs.

## Implementation status inventory

| Capability | Status | Implementation evidence |
|---|---|---|
| Onboarding, localization, consent and callback freshness | IMPLEMENTED AND TESTED | [Phase 1 suite](../../tests/onboarding.test.mjs) |
| Telegram SDK adapter and SQLite schema | IMPLEMENTED WITH CONDITIONS | Parameterized adapter and build checks. Live runtime, migration and retention are unverified. |
| Telegram cloud validation | BLOCKED BY EXTERNAL DEPENDENCY | Serverless access waitlisted. [Deployment](../operations/DEPLOYMENT.md) |
| Local authorization, PII gateway and audit contract | IMPLEMENTED WITH CONDITIONS | [Phase 2 tests](../../tests/phase2.test.mjs). Detection is pattern based, and trusted live identity and durable audit are pending. |
| Medication versioning and reminder simulator | IMPLEMENTED AND TESTED | [Phase 3 suite](../../tests/phase3.test.mjs). Scope is memory and synthetic attestations. |
| Prescription evidence, review and draft handoff | IMPLEMENTED WITH CONDITIONS | [Phase 4 suite](../../tests/phase4.test.mjs). BMP and fixtures only. |
| OCR evaluation | PARTIALLY IMPLEMENTED | [Labelled fixture evaluation](../evaluation/PHASE_4_5_OCR_EVALUATION.md) passes. Approved engine and runtime evaluation are pending. |
| All three synthetic journal lifecycles | IMPLEMENTED AND TESTED | [Phase 5 suite](../../tests/phase5.test.mjs) |
| Patient-data vault, durable worker, attestation service and TypeScript RAG | PROPOSED | [Target architecture](TARGET_SYSTEM_ARCHITECTURE.md) |
| PDF intake, speech and advanced optional retrieval | DEFERRED | Separate workload, policy and evidence gates. |

The [TypeScript configuration](../../tsconfig.json) emits ES2022 JavaScript to ignored `tgcloud/`. The [build verifier](../../scripts/verify-build.mjs) checks syntax, layout and local import resolution with SDK exceptions. The Node test runner exercises five phase suites. The [legacy Python mapping](LEGACY_PYTHON_MAPPING.md) describes the separate FTS5, safety, schema and FHIR reference scaffold. The TypeScript build does not import it. The current evidence supports a synthetic prototype. Cloud security, release and clinical review remain open.

