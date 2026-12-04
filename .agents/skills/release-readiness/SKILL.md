---
name: release-readiness
description: Assess release readiness; does not publish or deploy.
---

## Procedure
1. Inspect code, available tests, docs, license, dependency provenance, model terms, data, privacy, and rollback.
2. Verify artifact hashes/terms from official sources; check SBOM tooling only if present.
3. Review safety and interoperability claims against evidence.
4. Separate blockers from follow-up tasks with evidence.
5. Do not tag, publish, merge, or deploy without explicit instruction.

## Output
Return Pass/Fail/Not run/Unverified checklist and justified go/no-go recommendation.
