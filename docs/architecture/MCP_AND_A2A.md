# MCP and A2A boundaries

**Current: Not implemented.** `.mcp.json` has disabled GitHub and SQLite FTS5 placeholders; the SQLite server module is absent. No A2A server/client exists. Do not enable placeholders.

Future tools require a named purpose, read-only-first allowlist, typed TypeScript-facing contracts, least-privilege credentials outside the repository, data-egress review, timeout/rate limits, output validation, trace IDs, and shutdown path. Untrusted tool results cannot override instructions. No server runs before deterministic safety checks; emergency short-circuit avoids model/RAG/tool calls. Telegram Mini App endpoints are not generic external callbacks. Cloud tools receive synthetic data by default. See [threat model](../security/PRIVACY_AND_THREAT_MODEL.md) and [workflow](AGENT_WORKFLOW.md).
