# Codex repository configuration

Native project paths: `AGENTS.md` is canonical; `CODEX.md` is a pointer; `.codex/config.toml` is minimal project configuration; `.codex/agents/*.toml` are custom agents; `.agents/skills/*/SKILL.md` are reusable skills. No lifecycle hook is active.

Existing `.codex/agents/*.md`, `commands/*.md`, `rules/*.md`, `skills/`, and JSON settings are project notes, not verified native Codex agents, slash commands, skills, or runtime settings. `.codex/settings.local.json` is unchanged. Root `.mcp.json` has disabled GitHub and legacy SQLite placeholders; no SQLite MCP implementation exists. `hooks/validate-fhir.sh` is a manual structural checker, not a registered hook or profile validator. The target is TypeScript-first Telegram; retained Python is reference/research only. See [hooks](hooks/README.md) and [ADR-0006](../docs/adr/ADR-0006-TELEGRAM-TYPESCRIPT-MIGRATION.md).
