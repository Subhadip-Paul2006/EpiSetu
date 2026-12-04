# Codex repository configuration

Native project paths: `AGENTS.md` is canonical; `CODEX.md` is a pointer; `.codex/config.toml` is minimal project configuration; `.codex/agents/*.toml` are custom agents; `.agents/skills/*/SKILL.md` are reusable skills. No lifecycle hook is active.

Existing `.codex/agents/*.md`, `commands/*.md`, `rules/*.md`, `skills/`, and JSON settings are preserved archival drafts with useful project notes, not native Codex agents, slash commands, skills, or runtime settings. Their unique content is reflected in current guidance. `.codex/settings.local.json` is unchanged. Root `.mcp.json` has disabled GitHub and SQLite placeholders; no SQLite MCP implementation exists. `hooks/validate-fhir.sh` is a manual structural checker, not a registered hook or profile validator. See [hooks](hooks/README.md).
