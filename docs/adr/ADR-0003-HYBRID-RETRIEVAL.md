# ADR-0003: Hybrid retrieval

- Status: **Proposed**
- Date: 2026-12-05

## Context
Current search is lexical FTS5; semantic retrieval benefit is unknown.

## Decision
Retain lexical baseline; add dense retrieval and RRF only after artifact verification and ablation.

## Alternatives
Lexical only or dense only.

## Consequences
Dense adds runtime, license, hardware, and index lifecycle complexity.

## Risks
No corpus, adapter, RRF, or quality results exist.

## Verification
Version corpus and compare reproducible language-specific metrics.

## Reconsideration triggers
Evidence shows no measured benefit or terms/runtime are unsuitable.
