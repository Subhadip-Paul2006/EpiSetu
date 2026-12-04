# ADR-0002: Safety before LLM

- Status: **Proposed**
- Date: 2026-12-05

## Context
Generative and retrieval components can fail or delay deterministic safeguards.

## Decision
Run deterministic checks before every model, retrieval, mutation, and tool.

## Alternatives
Model-led triage or parallel checks.

## Consequences
A narrow rule may miss risk; a match short-circuits normal workflow.

## Risks
Current rules are incomplete and unvalidated.

## Verification
Review all paths and test bypass/tool absence. Existing wrapper only demonstrates a narrow gate.

## Reconsideration triggers
Independent clinical safety review; ordering remains invariant.
