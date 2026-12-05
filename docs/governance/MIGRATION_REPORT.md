# Phase 0 architecture migration report

- Date: 2026-12-05 (Asia/Calcutta)
- Original branch/commit: `main` at `85189b7 Additions`; initial working tree clean.
- Scope: architecture, documentation and Codex governance only. No application implementation, dependency installation, commit, push, deployment or cloud resource change.
- Inventory: [all 77 original tracked files](MIGRATION_INVENTORY.md) reviewed and classified: 48 UPDATE, 2 SUPERSEDE, 13 LEGACY and 14 RETAIN. Final working tree has 50 modified tracked files and 8 new files (58 changed files total). The Python source, evaluation utility and `requirements.txt` remain as reference. No source behavior was changed.

## Completed changes

Canonical `AGENTS.md`, README, product requirements/roadmap, Telegram/TypeScript architecture and ADR-0006 now distinguish the proposed platform from the implemented Python scaffold. ADR-0001 is explicitly superseded for the primary application. Privacy, safety, evidence retrieval, model routing, onboarding, prescription confirmation, deterministic reminders, evaluation, deployment and operations documents reflect separate trust boundaries. A module-by-module Python-to-TypeScript parity map preserves the reference. Six existing native Codex reviewer TOMLs were revised; two bounded Telegram/reliability reviewer TOMLs were added. Six `.agents/skills` and the legacy FHIR skill notes were reviewed and aligned. The historical bootstrap prompt is visibly superseded. `.tgcloud/` is ignored for future local CLI state.

## Decisions and unresolved evidence

TypeScript-first development and Telegram bot as primary interface are PROPOSED; Telegram Serverless is a preferred candidate, not selected production hosting. The official [Telegram Serverless guide](https://core.telegram.org/bots/serverless/) documents the `tgcloud/` JavaScript layout, Bot API/SQLite access, outbound HTTP and file helpers. Compile/import compatibility, execution/quotas, storage/encryption/retention, FTS5/vector availability, secrets, native scheduling and external callback requirements need a prototype and security review. Mini App endpoints are not assumed general HTTP callbacks. A separate clinical vault and durable scheduler are pending evaluation.

Model/OCR/embedding/voice artifacts, language suitability, licenses, provider retention, GPU hosting and cost remain candidates pending exact source and measured review. The [MedGemma 2 model card](https://huggingface.co/google/medgemma-2-E4B-it) supports existence of candidate variants, not clinical suitability. Custom TypeScript orchestration, LangGraph.js and Mastra are compared as candidates; none is selected. The developer laptop is not a production dependency. No clinical safety, multilingual parity, performance, regulatory, FHIR conformance or production claim is established.

## Validation checkpoint

Executed repository inventory, reference-source inspection, official-source review, old-architecture search, TOML/JSON and skill-metadata parsing, local Markdown link scan, `git diff --check`, secret-pattern scan, and a Python synthetic-fixture smoke command. Final link/metadata scan: 58 Markdown files, 9 TOML files, 6 skills, zero broken local links and all 77 tracked files inventoried. TOML/JSON parsing passed. `git diff --check` passed (line-ending notices only). Secret-pattern scan found no matching token prefixes. The first Python command failed because Windows console CP1252 could not print Hindi/Bengali characters; rerun with `PYTHONIOENCODING=utf-8` passed and printed three synthetic cases. No configured TypeScript build, test suite, CI or clinical evaluation exists to run.

## Phase 1 readiness

Documentation can guide a synthetic-only Phase 1 spike. Implementation is blocked on a verified TypeScript-to-`tgcloud/` build contract, Telegram runtime and privacy feasibility, identity/consent/retention design, pinned toolchain and synthetic tests. Clinical or real-patient deployment is not ready.
