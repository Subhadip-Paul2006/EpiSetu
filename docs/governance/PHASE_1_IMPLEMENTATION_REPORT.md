# Phase 1 local implementation report

- Date: 2026-12-05 (Asia/Calcutta)
- Starting branch/commit: `main`, `c3bf2c9e6d1de3deaa1a105ca954927d24a9b7ef` (`Additions and modifications`); clean working tree.
- Phase 0 baseline: verified canonical TypeScript-first instructions, ADR-0006, roadmap, safety/privacy boundaries and migration report. No blocking contradiction found. Python reference and `eval/` were preserved.
- Scope: local synthetic-only Phase 1. No Phase 2 privacy gateway or clinical safety classifier, AI, medication, voice, OCR, retrieval, cloud deployment or production data.

## Implemented

TypeScript 5.9.3 is the sole pinned development dependency (Apache-2.0); Node.js 22.23.2/npm 10.9.8 were used locally. Strict `tsconfig.json` compiles `src/` to Git-ignored `tgcloud/`: `schema.js`, `handlers/message.js`, `handlers/callback_query.js`, and six `lib/*.js` modules. The handlers use documented Telegram `sdk`/relative imports; a local syntax/import/path verifier passes. `tgcloud.jsonc` contains no Mini App configuration.

The deterministic bot implements `/start`, `/help`, `/privacy`, `/language`, `/withdraw` and confirmed `/delete`. Private-chat and callback sender checks precede state access. Language selection, explicit consent/decline, optional synthetic nickname, patient/caregiver role, adult/minor category and UTC/Asia-Kolkata/Asia-Dhaka choice form the onboarding state machine. Minors stop at guardian-review-required; caregiver choice grants no access to another account. Non-command text and uploads receive a fixed, non-diagnostic refusal and are not stored. English, Hindi and Bengali dictionaries cover user-visible onboarding output; translations are provisional, not clinically reviewed.

An in-memory repository is exercised by tests. A separate Telegram SQLite adapter defines a minimal onboarding table and uses documented SDK reads and parameterized SQL with version-checked updates/deletes. It has **not** been run against Telegram. The locally generated modules are build artifacts, not tracked source.

## Data and safety boundaries

Before consent, the proposed state row contains Telegram numeric user ID, version, language, stage, last callback ID and empty consent/profile fields; automatic expiry is not implemented. After consent, the row can hold consent version/UTC timestamp, optional synthetic nickname, role, age category and chosen time zone. Withdrawal clears profile preferences and keeps a minimal withdrawal marker; confirmed deletion removes the row. Neither operation deletes Telegram chat history or platform logs. No medical content, files, raw message text, AI-provider call, or secret is stored by Phase 1 code. No emergency classification is attempted; the fixed notice is provisional and the bot cannot monitor or dispatch assistance. Real-user release is blocked by cloud privacy, retention, security and clinical review.

## Checks and correction loop

Local commands: `npm ci --ignore-scripts --no-audit --no-fund`, `npm run typecheck`, `npm run build`, `npm test`, and `npm run check`. The full check type-checks, builds, verifies nine emitted JS paths/imports/syntax, and runs **14 synthetic tests: 14 passed, 0 failed**. Tests cover consent, decline, return/resume, three languages and key completeness, invalid/duplicate callbacks, minors/caregiver restrictions, nickname/time-zone rejection, withdrawal/deletion, group and cross-user isolation, medical-content non-persistence, ten independent users, and Telegram-shaped transport with a fake API. Ten local in-memory users are not evidence of cloud scalability.

The first full type check found three contract issues (translation self-reference, nullable callback state and SDK shim column typing); each was corrected and retested. The first build verifier used URL paths unsuitable for Windows; it was corrected to use file URL conversion. Persistence was changed to documented parameterized `db.run` result handling after reviewing the official SDK guide. No cloud command was run.

Final repository checks: `git diff --check` exited 0 with only Git line-ending notices; 59 Markdown files had zero broken local links; JSON config/lockfile parsing passed; a token-prefix scan found no matches; the preserved Python synthetic generator exited 0 with UTF-8 output. `git diff --stat` covers 22 modified tracked files (51 insertions, 36 deletions); 18 new source/config/test/report files are untracked and therefore excluded from that stat. Generated `tgcloud/` and `node_modules/` are correctly ignored.

## Acceptance and outstanding gates

**PHASE 1 LOCAL: PASS** for toolchain, build, handlers, deterministic commands, consent-first onboarding, three provisional languages, tested in-memory state and isolated SQLite adapter, withdrawal/deletion, minor restriction and local checks. **TELEGRAM CLOUD VALIDATION: PENDING**: requires an authorized test bot/credentials, schema migration, real SDK type/behavior validation, restart persistence, concurrent callback/CAS behavior, quotas, retention and encryption assessment. **REAL-PATIENT RELEASE: BLOCKED.**

Phase 2 can begin as synthetic-only engineering, but the Telegram cloud and privacy gates must be resolved before any real-user integration. No commit, push, deployment, cloud resource, model weight or real patient data was used. See [local development](../operations/LOCAL_DEVELOPMENT.md), [architecture](../architecture/SYSTEM_ARCHITECTURE.md), [privacy](../security/PRIVACY_AND_THREAT_MODEL.md), and the official [Telegram Serverless guide](https://core.telegram.org/bots/serverless/).
