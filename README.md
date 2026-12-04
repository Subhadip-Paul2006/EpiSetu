# EpiSetu

EpiSetu is an open-source research prototype exploring multilingual patient/caregiver event journaling and clinician-reviewed pre-visit documentation. It is not a diagnostic system, treatment tool, emergency triage service, or validated clinical product. Do not use it to make care decisions.

## Intended direction
- Active epilepsy event journaling that preserves the person's description and uncertainty.
- Post-remission check-ins displaying only clinician-supplied, confirmed taper information.
- A neurologist pre-visit copilot surfacing provenance, missing data, and review prompts.

These are intended modes, not complete features. See [product brief](docs/product/PRODUCT_BRIEF.md) and [requirements](docs/product/REQUIREMENTS.md).

## What exists now
The Python scaffold includes a timezone-aware Pydantic `SeizureLog` (`hi`, `bn`, `en`), deterministic checks for ongoing reported events at 300 seconds or longer, repeated events without recovery, breathing concern, and injury concern; SQLite FTS5 lexical search; a wrapper that gates an injected intake function; draft Observation/collection Bundle serializers; and a few synthetic examples. These are narrow foundations, not validated or production workflows.

## Architecture status
**Current:** event model → deterministic safety check → injected non-emergency function; separate FTS5 helper and draft serializers. **Target:** reviewed workflow with evidence-grounded retrieval, abstention, human approval, auditability, and profile-validated FHIR R4. Dense retrieval, RRF, full Google ADK graph, UI, persistent approval, profile validation, and deployment are not implemented. Language enum values do not establish model support or clinical parity.

## Safety and privacy
No diagnosis, definitive seizure classification, medication/taper advice, individualized relapse probability, raw physiological-signal analysis, or autonomous emergency triage. Existing checks are incomplete and the English message lacks clinical and multilingual review. Use synthetic examples only; encryption, retention, consent, and deployment guarantees are not established.

See [local development](docs/operations/LOCAL_DEVELOPMENT.md), [contributing](CONTRIBUTING.md), [documentation map](docs/README.md), and [AGENTS.md](AGENTS.md).

## Licensing
No repository license grant is present. Code, model terms, and guideline permissions need separate review. See [evidence ledger](docs/governance/RESEARCH_EVIDENCE_LEDGER.md).
