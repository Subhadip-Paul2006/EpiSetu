# Local development

Run `npm run check` for the Phase 6A runtime preflight and full regression. After `npm run build`, run `node --test tests/phase6a.test.mjs` for the focused in-process Telegram transport harness. The default handler configuration is onboarding-only. [Synthetic workflow commands and boundaries](../governance/PHASE_6A_IMPLEMENTATION_REPORT.md)

For cross-module navigation, [build and query the local Graphify index](../architecture/GRAPHIFY_DEVELOPER_TOOLING.md). The index is optional for running or testing EpiSetu.

**Phase 1 local baseline:** Node.js 22.23.2 and npm 10.9.8 were available. `package.json` pins TypeScript 5.9.3 (Apache-2.0) as the only development dependency; `package-lock.json` makes installation reproducible. `tsconfig.json` enables strict checking and emits ES2022 JavaScript from `src/` to ignored `tgcloud/`. The [Node.js release page](https://nodejs.org/en/about/previous-releases) lists v22 as LTS; Telegram's [Serverless guide](https://core.telegram.org/bots/serverless/) documents Node 18+ for its CLI and a separate V8 runtime for bot modules. No Telegram CLI package, token, cloud project, formatter, linter or CI is configured.

PowerShell local setup and checks (synthetic data only):

```powershell
npm ci --ignore-scripts
npm run typecheck
npm run build
npm test
npm run check
```

`npm run check` type-checks, builds, scans emitted module paths/imports and JavaScript syntax, then runs Node's built-in test runner. Generated `tgcloud/` files are reproducible and Git-ignored. They include `schema.js`, `handlers/message.js`, `handlers/callback_query.js`, and `lib/*.js`. Tests use an in-memory repository plus a temporary file-backed restart fixture and synthetic Telegram-shaped payloads; they do not access Telegram, an AI provider, or a real SQLite database. Local check success is not cloud validation.

Optional preserved Python reference setup (not part of Phase 1):

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m eval.synthea_gen
```

The Python command prints three synthetic examples and does not start the bot. `requirements.txt` remains for reference/research code. Do not run authenticated `tgcloud push` or `migrate` in this phase. Do not use real data or install model weights. See [README](../../README.md), [Phase 1 report](../governance/PHASE_1_IMPLEMENTATION_REPORT.md), and [deployment](DEPLOYMENT.md).
