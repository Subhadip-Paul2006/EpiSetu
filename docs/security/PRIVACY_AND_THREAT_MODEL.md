# Privacy and threat model

**Status: Scaffolded; no deployed system or verified storage controls.** No persistence, consent, encryption, retention/deletion, backup, or access-control implementation was found.

| Data | Examples | Current boundary |
|---|---|---|
| Sensitive report | Narrative, timestamp, language, observer | In-memory schema only; no production handling authorization |
| Draft output | Extracted structure or summary | Persistent workflow absent |
| Evidence | Clinical passages/citations | No corpus included |
| Secrets | Tokens and keys | Never commit; none needed for scaffold |

Threats include device loss, unauthorized access, narrative logging, backup/export exposure, cloud egress, malicious retrieved instructions, compromised dependencies, and overbroad MCP tools. Proposed mitigations: minimization, local-first default, synthetic cloud demos, allowlists, redaction, retention/deletion design, incident process. Encryption at rest/in transit and zero-knowledge behavior are not established. Consent, purpose, retention, deletion, identity/access remain undecided. See [MCP](../architecture/MCP_AND_A2A.md) and [observability](../operations/OBSERVABILITY_RUNBOOK.md).
