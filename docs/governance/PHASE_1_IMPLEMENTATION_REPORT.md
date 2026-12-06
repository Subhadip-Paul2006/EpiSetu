# Phase 1 local implementation report

Final verification at `fb3a5eb8f7d364d98093e3376c76c6ccaf0b9277` passed all 23 existing tests before Phase 2. Phase 1 handlers were preserved. **TELEGRAM CLOUD VALIDATION: PENDING — TELEGRAM SERVERLESS WAITLIST.** See the [Phase 2 report](PHASE_2_IMPLEMENTATION_REPORT.md) for combined verification.

- Date: 2026-12-05 (Asia/Calcutta)
- Starting branch/commit: `main`, `c3bf2c9e6d1de3deaa1a105ca954927d24a9b7ef` (`Additions and modifications`); clean working tree.
- Audit remediation baseline: `main`, `887055ef2b5638c4a26426d32d0de8ae3eb5e389`; clean working tree before the targeted changes below.
- Phase 0 baseline: verified canonical TypeScript-first instructions, ADR-0006, roadmap, safety/privacy boundaries and migration report. No blocking contradiction found. Python reference and `eval/` were preserved.
- Scope: local synthetic-only Phase 1. No Phase 2 privacy gateway or clinical safety classifier, AI, medication, voice, OCR, retrieval, cloud deployment or production data.

## Implemented

TypeScript 5.9.3 is the sole pinned development dependency (Apache-2.0); Node.js 22.23.2/npm 10.9.8 were used locally. Strict `tsconfig.json` compiles `src/` to Git-ignored `tgcloud/`: `schema.js`, `handlers/message.js`, `handlers/callback_query.js`, and six `lib/*.js` modules. The handlers use documented Telegram `sdk`/relative imports; a local syntax/import/path verifier passes. `tgcloud.jsonc` contains no Mini App configuration.

The deterministic bot implements `/start`, `/help`, `/privacy`, `/language`, `/withdraw` and confirmed `/delete`. Private-chat and callback sender checks precede state access. Language selection, explicit consent/decline, optional synthetic nickname, patient/caregiver role, adult/minor category and UTC/Asia-Kolkata/Asia-Dhaka choice form the onboarding state machine. State-changing buttons carry a compact prompt freshness marker checked against the persisted session; stage transitions rotate or invalidate it atomically with the existing compare-and-set update. This marker is not an authentication secret; the private-chat sender check remains the authorization boundary. The implementation supports message-based private-chat callbacks and safely rejects callbacks without a message context, including `inline_message_id`-only delivery. Telegram bot callback settings must retain message-based delivery until an alternative is designed and tested. Minors stop at guardian-review-required; caregiver choice grants no access to another account. Non-command text and uploads receive a fixed, non-diagnostic refusal and are not stored. English, Hindi and Bengali dictionaries cover user-visible onboarding output; translations are provisional, not clinically reviewed.

An in-memory repository is exercised by tests. A separate Telegram SQLite adapter defines a minimal onboarding table and uses documented SDK reads and parameterized SQL with version-checked updates/deletes. It has **not** been run against Telegram. The locally generated modules are build artifacts, not tracked source.

## Data and safety boundaries

Before consent, the proposed state row contains Telegram numeric user ID, version, language, stage, prompt marker, last callback ID, resume-stage metadata and empty consent/profile fields; automatic expiry is not implemented. After consent, the row can hold consent version/UTC timestamp, optional synthetic nickname, role, age category and chosen time zone. Withdrawal clears profile preferences and invalidates the active prompt while keeping a minimal withdrawal marker; confirmed deletion removes the row. Neither operation deletes Telegram chat history or platform logs. No medical content, files, raw message text, AI-provider call, or secret is stored by Phase 1 code. No emergency classification is attempted; the fixed notice is provisional and the bot cannot monitor or dispatch assistance. Real-user release is blocked by cloud privacy, retention, security and clinical review.

## Checks and correction loop

The original implementation used `npm ci --ignore-scripts --no-audit --no-fund`, `npm run typecheck`, `npm run build`, `npm test`, and `npm run check`. The remediation reran the four validation scripts without installing dependencies. The full check type-checks, builds, verifies nine emitted JS paths/imports/syntax, and runs **23 synthetic tests: 23 passed, 0 failed**. The original 14 tests remain, with nine regression tests for stale consent/deletion buttons, language resume and idempotence, deletion isolation, a file-backed bot restart, callback byte length, and missing callback message context. Ten local in-memory users are not evidence of cloud scalability.

### Independent audit remediation

The independent read-only audit reproduced three local defects: an old consent callback could be accepted in a new flow, `/language` at initial language selection could loop back to itself, and repeated `/delete` could make Cancel report success while deletion stayed pending. The corrections bind every state-changing button to the active persisted prompt marker, preserve a meaningful language resume stage, and keep deletion's original resume stage through repeated requests. Stale callbacks return a fixed invalid response without changing state. The marker uses standard JavaScript `Date.now()` and `Math.random()` only to distinguish prompt generations; collision resistance and actual V8 behavior still require cloud validation. It does not replace Telegram identity checks.

Remediation validation: `npm run typecheck` — passed; `npm run build` — passed; `npm test` — 23 passed, 0 failed; `npm run check` — passed, including nine generated-module checks and 23 tests; `git diff --check` — passed. No Telegram cloud command was run.

The first full type check found three contract issues (translation self-reference, nullable callback state and SDK shim column typing); each was corrected and retested. The first build verifier used URL paths unsuitable for Windows; it was corrected to use file URL conversion. Persistence was changed to documented parameterized `db.run` result handling after reviewing the official SDK guide. No cloud command was run.

Original repository checks: `git diff --check` exited 0 with only Git line-ending notices; 59 Markdown files had zero broken local links; JSON config/lockfile parsing passed; a token-prefix scan found no matches; the preserved Python synthetic generator exited 0 with UTF-8 output. Those checks were part of the original implementation and were not all rerun during remediation. Generated `tgcloud/` and `node_modules/` remain ignored.

## Acceptance and outstanding gates

**PHASE 1 LOCAL: PASS** after targeted remediation and 23 passing synthetic tests. **TELEGRAM CLOUD VALIDATION: PENDING**: requires an authorized test bot/credentials, schema migration, real SDK type/behavior validation, prompt-marker behavior in V8, message-based callback configuration, restart persistence, concurrent callback/CAS behavior, quotas, retention and encryption assessment. **REAL-PATIENT RELEASE: BLOCKED.**

Phase 2 can begin as synthetic-only engineering, but the Telegram cloud and privacy gates must be resolved before any real-user integration. No commit, push, deployment, cloud resource, model weight or real patient data was used. See [local development](../operations/LOCAL_DEVELOPMENT.md), [architecture](../architecture/SYSTEM_ARCHITECTURE.md), [privacy](../security/PRIVACY_AND_THREAT_MODEL.md), and the official [Telegram Serverless guide](https://core.telegram.org/bots/serverless/).
