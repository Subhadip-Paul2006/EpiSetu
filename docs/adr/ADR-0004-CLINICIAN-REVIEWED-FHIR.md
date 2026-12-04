# ADR-0004: Clinician-reviewed FHIR

- Status: **Proposed**
- Date: 2026-12-05

## Context
Draft generic serializers do not establish profile correctness or authority to export.

## Decision
Require explicit human approval and exact profile validation before exchange.

## Alternatives
No export or generic bundle exchange.

## Consequences
Requires approval workflow and official validator/version.

## Risks
Neither exists in current code.

## Verification
Validate against pinned official guide and test references before release.

## Reconsideration triggers
Guide/profile version or governance requirements change.
