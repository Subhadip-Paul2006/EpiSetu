# System architecture

The [architecture index](README.md) links the current and target architecture, component responsibilities, evidence contracts and interactive diagrams.

## Current implementation

The TypeScript build emits local JavaScript to ignored `tgcloud/`. The Telegram handlers run consent-first onboarding with provisional English/Hindi/Bengali text. Separate callable domain services implement Phase 2 access/privacy policies, Phase 3 synthetic medication/reminders, Phase 4 fixture-backed prescription review and Phase 5 journals. Prescription candidates and each journal kind use separate in-memory revision stores. Telegram SQLite is scoped to onboarding. Vault, durable scheduler, real inference and cloud execution remain pending. The Python reference scaffold is preserved. [Phase 4 report](../governance/PHASE_4_IMPLEMENTATION_REPORT.md) · [Phase 5 report](../governance/PHASE_5_IMPLEMENTATION_REPORT.md)

## Target direction — PROPOSED, not implemented

```mermaid
flowchart LR
 U[Patient or authorized caregiver] --> T[Telegram handler]
 T --> C[Consent and identity]
 C --> V[Input validation]
 V --> S[Deterministic clinical safety]
 S -->|urgent rule| F[Fixed reviewed response]
 S --> R[Intent and task router]
 R --> D[Deterministic domain services]
 R --> P[Privacy gateway]
 P --> Q[Durable queue when needed]
 Q --> M[Secured remote model or retrieval]
 M --> I[Independent evidence verification]
 I --> X[Deterministic validation]
 D --> X
 X --> H[Human confirmation where required]
 H --> A[Authorized persistence]
 A --> T
```

Consent, authorization, safety, and privacy checks must precede each model, retrieval, mutation, or external tool call, including retries and resumed jobs. The urgent response path must not depend on a model. Verification is independent examination of source regions and cited evidence; agreement between models is not clinical proof. Failures abstain or use reviewed non-clinical wording. See [workflow](AGENT_WORKFLOW.md) and [safety](../clinical/SAFETY_CASE.md).

| Boundary | Proposed responsibility |
|---|---|
| Telegram-facing application | Update handlers, message delivery, localized interaction; no clinical decision in transport |
| Domain logic | Typed state, consent-aware tasks, journaling, deterministic schedule and validation |
| Privacy and identity | Separate identity mapping, minimization, redaction, tokenization, access control, retention |
| Clinical safety | Deterministic screening, prohibited-output checks, escalation and abstention |
| Remote inference | Secured capability-specific OCR, medical extraction, verifier, speech, embeddings |
| Orchestration | Explicit task routing, bounded retries/timeouts/circuit breakers, audit events |
| Scheduling | Durable independent scheduler/queue; no presumed native Telegram cron |
| Persistence | Separate logical identity, consent, clinical, evidence, job, and audit stores |
| Retrieval | Versioned approved corpus, lexical/semantic candidates, provenance and citation checks |
| Evaluation | Synthetic load, multilingual safety, reliability, privacy and clinical review |

TypeScript is the application development language. [Telegram Serverless](https://core.telegram.org/bots/serverless/) deploys plain `.js` modules inside `tgcloud/`: flat `handlers/` by update type, flat Mini App `endpoints/`, nested `lib/`, and `schema.js`; `tgcloud.jsonc` is project config. The Phase 1 build emits this layout; a local import/syntax scan passes, while actual V8 and SDK behavior remain untested. Mini App endpoints authenticate Mini App callers and are not assumed to receive arbitrary external callbacks. The runtime is V8, not Node.js; Node.js is used only for local build/tests. No Mini App endpoint exists.

Telegram's published guide documents Bot API access, SQLite-backed database, outbound HTTP, and file helpers. Its page does not establish EpiSetu's required storage quota, retention, encryption, FTS5/vector extensions, background scheduling, execution budget, webhook callback support, or suitability for sensitive records. These remain PENDING EVALUATION. Do not treat Telegram chat history as a clinical database or assume bot chats are end-to-end encrypted. A separate encrypted clinical vault and durable scheduler may be required. See [deployment](../operations/DEPLOYMENT.md) and [privacy](../security/PRIVACY_AND_THREAT_MODEL.md).

The developer laptop is only a development device. Remote inference, reminders, and persistent state must remain available without it. Free interactive GPU notebooks are experimentation environments, not availability guarantees. Scope labels: free prototype, controlled demonstration, reliable pilot, and production deployment each require distinct evidence and controls. None is operational here.
