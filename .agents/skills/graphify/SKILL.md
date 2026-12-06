---
name: graphify
description: Use Graphify for focused EpiSetu codebase discovery, dependency tracing and impact review with a local AST graph.
---

# Graphify for EpiSetu

This project entry adapts the official Graphify Codex skill shipped with graphifyy 0.9.84. Invoke it with `$graphify`. Follow the repository's [developer tooling workflow](../../../docs/architecture/GRAPHIFY_DEVELOPER_TOOLING.md) and root [AGENTS.md](../../../AGENTS.md).

Use `scripts/graphify-safe.ps1` for all queries and maintenance. Start with an exact symbol, inspect a small result, then confirm decisive facts in source and tests. When unavailable or stale, use scoped source inspection. For a trivial known file, read it directly.

Use code-only extraction, disabled model backend and disabled query logging. This project uses manual updates. Upstream optional workflows in `references/` describe other environments and do not authorize additional EpiSetu capabilities.
