# Phase 2 local implementation

The Phase 2 foundation evaluates synthetic requests in process. The existing Telegram handlers continue to run Phase 1 onboarding. A trusted application adapter must resolve current actor, patient, permission, expiry and consent on each invocation before wiring any protected workflow. Requests are named by application code. Free text does not select an operation.

| Added file under src/lib | Local contract |
|---|---|
| security/pii-gateway/index.ts | `inspectAndRedact` returns classification, category/action and UTF-16 offsets, redacted text and supported-scan completeness. |
| security/access-control.ts | `accessReason` checks an unexpired context, matching patient identity, affirmative consent and operation permission. Caregiver access is denied. |
| security/provider-egress.ts | `evaluateEgress` always denies transmission. A synthetic simulation flag requires public classification and all eight evidence checks. |
| safety/operation-policy.ts | `safetyDecision` allowlists local operations, denies clinical decisions and handles explicit review. It does not grant persistence or external processing. |
| security/local-boundary.ts | `evaluateLocal` resolves access on every invocation, applies the operation and privacy policies, and returns safe decisions. Evaluation and audit failures deny. |

The classification contract covers PUBLIC, INTERNAL, SENSITIVE_HEALTH, DIRECT_IDENTIFIER, SECRET and UNKNOWN. Health content stays sensitive after redaction. Supported patterns include email, Indian and plus-prefixed international phones, Aadhaar-like and PAN-like strings, labeled Telegram IDs, and supplied identity strings, addresses and external IDs. Bengali and Devanagari digits are recognized in numeric patterns. Secret patterns cover authorization headers, assignments, bearer and bot tokens and private key blocks. Overlapping findings are masked together. Findings carry offsets and categories without detected values. Audit events contain an operation from a fixed allowlist, a UTC timestamp, policy version, outcome and fixed reason. The audit adapter receives no text, findings, identity or exception details.

Pattern detection can miss unknown names, aliases, unlabeled identifiers, addresses, obfuscation and spelling variants. Similar-looking strings can be masked. Completeness means the supported scan finished without a detected review or block condition. It is not proof of anonymization or safety for external use. Malformed, oversized and uncertain input does not clear the local boundary. No OCR, multilingual NER, live provider approval, networking or autonomous emergency classification was added.

Future storage must separate identity mappings from clinical records, encrypt sensitive records, backups and audit data in transit and at rest, and use managed keys with restricted access, rotation and revocation. Define retention by category, audit access and deletion, and validate deletion propagation, backup restoration and recovery before release. Provider disclosure requires a separately reviewed policy. Telegram SQLite, secure audit storage, encryption and key management remain unverified. Clinical and multilingual wording remain pending review. Real-patient release remains blocked.

The five tests in `tests/phase2.test.mjs` cover multilingual redaction with preserved health content, secret detection and invalid inputs, egress evidence and default denial, current patient/consent/permission enforcement with private audit events, and operation allowlists plus policy and audit failures. The 23 Phase 1 tests were preserved.

`npm run typecheck`, `npm run build`, `npm test`, `npm run check` and `git diff --check` passed. The test runner reported 28 passed, zero failed and zero skipped. The verifier inspected 14 emitted modules. A filename-only pattern scan flagged the detector source and the synthetic private-key marker fixture. It was a targeted scan, with no credential values printed. The Python reference and toolchain lockfile were preserved.

**PHASE 2 LOCAL IMPLEMENTATION: PASS** for the synthetic foundation. **TELEGRAM CLOUD VALIDATION: PENDING — ACCESS WAITLISTED.** The SDK execution, SQLite adapter and cloud security controls remain unverified.
