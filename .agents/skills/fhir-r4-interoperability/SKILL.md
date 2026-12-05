---
name: fhir-r4-interoperability
description: Review FHIR R4 mappings and exact guide/profile conformance.
---

## Procedure
1. Map confirmed fields only from authorized records; preserve provenance and separate Telegram reports, clinician-confirmed instructions and AI drafts.
2. Record FHIR release and exact official profile version.
3. Separate structural syntax, base resource, terminology, and profile validation.
4. Identify missing resources/references/extensions and require consent, authorization and explicit clinician approval before export. The target mapper is TypeScript; current Python helpers are reference only.
5. Never describe generic Bundle as ABDM-conformant.

## Output
Provide mapping, validator/version evidence, failures, and remaining claims.
