# Graphify developer tooling

EpiSetu uses Graphify to locate code relationships before reading the decisive source. The graph is a local AST-derived navigation aid for developers and Codex agents. [Archify](README.md#interactive-diagrams) explains current and proposed architecture through authored diagrams. Proposed [GraphRAG](RETRIEVAL_AND_RAG_ARCHITECTURE.md) would retrieve from an approved application evidence corpus.

## Setup on Windows

This checkout was verified with graphifyy 0.9.84 on Python 3.13.15. Reuse an existing compatible installation. For a new workstation use the official isolated installer. [Graphify installation](https://github.com/Graphify-Labs/graphify#install)

```powershell
uv tool install graphifyy
.\scripts\graphify-safe.ps1 --version
.\scripts\graphify-safe.ps1 extract .
.\scripts\graphify-safe.ps1 cluster-only .
```

The checked-in project skill is [`$graphify`](../../.agents/skills/graphify/SKILL.md). Upstream 0.9.84 installed the Codex integration in `.codex/skills/graphify/`. EpiSetu places it under `.agents/skills/` and uses shared guidance in [AGENTS.md](../../AGENTS.md). The installer-generated no-op desktop hook was removed to keep refresh manual.

## Query and verify

```powershell
.\scripts\graphify-safe.ps1 query "createJournalService createSyntheticGate"
.\scripts\graphify-safe.ps1 explain "createPrescriptionService"
.\scripts\graphify-safe.ps1 path "createPrescriptionService" "createMedicationService"
.\scripts\graphify-safe.ps1 affected "evaluateLocal" --depth 3
```

Primary and specialist agents share the same workflow. Start with focused symbols for broad discovery or cross-module work. Follow with exact source and relevant tests. For security-sensitive work trace the actual consent, access, privacy and mutation checks. A known one-file task can start directly in source. If a graph result is missing, stale, truncated or ambiguous, try an exact symbol, `explain`, then `path` or scoped `rg`. A dependency edge cannot establish the conditions under which it runs.

The wrapper forces backend `none`, query logging off, two AST workers and HTML visualization off in its process. It scopes maintenance to this checkout. `.graphifyrc` is read by the wrapper and sets `--budget 1400` for query and `--depth 2` for impact analysis. Graphify 0.9.84 has a default two-hop query traversal and no supported query-depth flag. Budget and impact-depth overrides remain available.

## Refresh and recover

```powershell
.\scripts\graphify-safe.ps1 check-update .
.\scripts\graphify-safe.ps1 update .
.\scripts\graphify-safe.ps1 explain "evaluateLocal"
```

Run the manual update after source pulls and meaningful code changes. Compare the graph's `built_at_commit` to `git rev-parse HEAD` and check whether working-tree source changes occurred after the last build. The commit alone cannot prove working-tree freshness. After a CLI or schema change, or if the graph is malformed, move the generated directory aside after verifying its path, then repeat initial extraction and clustering. If symbols are missing, check exclusions, supported extensions, extractor warnings and the exact spelling against source.

`graphify-out/` keeps graph JSON, report, manifest, and cache local and ignored. `.graphifyignore` excludes Archify and Codex skill distributions, generated runtime JS, documents/media, dependency directories, environments, private data, credentials, model weights and backups. It supplements the existing Git ignores. TypeScript, tests, scripts, package manifests and the Python reference remain eligible. The PowerShell wrapper and Telegram JSONC configuration lack reliable symbol coverage on the installed version.

Local AST, query-first guidance, bounded output and manual freshness are enabled. Local MCP, hooks, continuous watching, semantic extraction and parallel agent extraction remain deferred. Consider them only after measured repeated friction or improvement and a scope/privacy review. Hosted MCP, cloud upload, external inference and patient-facing Graphify are outside this configuration. Use only source intended for the developer graph. See [benchmark](../evaluation/GRAPHIFY_TOKEN_BENCHMARK.md).

