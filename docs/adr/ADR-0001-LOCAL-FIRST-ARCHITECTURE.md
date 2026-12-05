# ADR-0001: Local-first architecture

- Status: **SUPERSEDED for primary application architecture by [ADR-0006](ADR-0006-TELEGRAM-TYPESCRIPT-MIGRATION.md)**; historical privacy/offline findings retained
- Date: 2026-12-05

## Context
Privacy and offline use are goals, but devices, model hardware, storage controls, and data flows are not established.

## Decision
Prefer local-first interfaces and make every cloud path explicit and separately reviewed.

## Alternatives
Cloud-only processing; defer locality decisions.

## Consequences
Requires device discovery and does not make a local system inherently secure.

## Risks
Hardware, patching, backup, and local access risks remain unmeasured.

## Verification
No runtime/deployment proves this decision implemented.

## Reconsideration triggers
Measured inability to operate offline or an approved governed cloud architecture.
