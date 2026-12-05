# Supervised research-pilot discovery checklist

This is a discovery aid, not authorization to process real PHI or use the prototype clinically. No clinic deployment exists.

1. Identify sponsor, clinical safety owner, user roles, intended use, and escalation owner.
2. Document Telegram access, device/network constraints, accessibility, languages, and authorized caregiver roles.
3. Map Telegram, clinical vault, remote inference and scheduler flows; backups, retention/deletion, access, support access and residency.
4. Approve source content, versions, licenses, and bilingual clinical wording before use.
5. Verify exact model artifact, terms, language, runtime, remote capacity and provider privacy before inference.
6. Agree on FHIR guide/profile, validator, terminology, approval, and rollback before exchange.
7. Demonstrate with synthetic data; separately obtain ethics, consent, privacy, security, and regulatory approval before real data.
8. Train users; define incident escalation and rollback; record sign-off and collect feedback without identifiers.

Blockers: no deployment package, identity controls, storage policy, support runbook, validated model, or profile validator. See [privacy](../security/PRIVACY_AND_THREAT_MODEL.md), [deployment](DEPLOYMENT.md), [safety](../clinical/SAFETY_CASE.md).
