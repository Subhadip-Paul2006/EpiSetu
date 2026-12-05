# Privacy and threat model

**Status: Scaffolded; no deployed system or verified storage controls.** No persistence, consent, encryption, retention/deletion, backup, or access-control implementation was found.

| Data | Examples | Current boundary |
|---|---|---|
| Sensitive report | Narrative, timestamp, language, observer | In-memory schema only; no production handling authorization |
| Draft output | Extracted structure or summary | Persistent workflow absent |
| Evidence | Clinical passages/citations | No corpus included |
| Secrets | Tokens and keys | Never commit; none needed for scaffold |

**Target — PROPOSED:** a dedicated TypeScript boundary, provisionally `src/security/pii-gateway/`, handles identifier detection, redaction, tokenization, minimization, patient-ID mapping, safe logging, image metadata removal/region masking, uncertain-redaction escalation, prompt protection and privacy tests. It must fail closed before uncontrolled provider disclosure; regex alone is insufficient. Direct identifiers include names, phone/email/address, government IDs, Telegram account IDs and emergency contacts. De-identified clinical information may still be sensitive. Raw prescriptions or audio must not go to a public third-party AI endpoint merely to redact them; controlled OCR/speech and protected representations require review.

Keep separate logical stores for (1) identity/account mapping, (2) consent and authorization, (3) clinical records, (4) knowledge documents/indexes, (5) reminder/job state, and (6) audit/security events. Enforce patient isolation, role-based authorization, encryption in transit/at rest where supported, key management, access audit, retention, deletion, backup/restore and consent withdrawal. Telegram SQLite is a lightweight-state candidate; a separate encrypted clinical vault may be required. Telegram chat history is not a permanent clinical record, and bot conversations must not be presumed end-to-end encrypted. No such controls are implemented.

Threats include Telegram account/device loss, wrong-recipient routing, caregiver overreach, uncertain redaction, narrative logging, backup/export exposure, remote provider retention/training, compromised dependencies, prompt injection, and overbroad tools. Proposed mitigations include minimization, per-patient authorization, synthetic-only demonstrations, allowlists, provider agreements, redacted logs, bounded retention and incident response. Encryption, deletion, residency, provider terms and platform quotas remain PENDING EVALUATION. Do not claim anonymity or regulatory compliance. See [MCP](../architecture/MCP_AND_A2A.md), [observability](../operations/OBSERVABILITY_RUNBOOK.md), and [architecture](../architecture/SYSTEM_ARCHITECTURE.md).
