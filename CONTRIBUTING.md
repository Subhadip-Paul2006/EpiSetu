# Contributing

EpiSetu is a research prototype. Keep changes small and consistent with [clinical boundaries](docs/clinical/CLINICAL_AND_REGULATORY_BOUNDARIES.md).

## Setup and checks
Follow [local development](docs/operations/LOCAL_DEVELOPMENT.md). Phase 1 has a pinned TypeScript manifest, lockfile, build and Node test suite; formatter, linter and CI are not configured. `requirements.txt` is retained for the Python reference only. Run `npm run check` and record the actual result. Do not claim unrun checks pass.

## Data and safety
Use synthetic or approved public data only. Never submit patient records, PHI, raw voice recordings, credentials, tokens, or identifying logs. Do not add model weights. Clinical wording, sources, and language-parity claims need qualified review and evidence. Do not add diagnosis, medication/taper direction, or individualized risk output.

## Interoperability and docs
FHIR helpers produce drafts; structural JSON checks do not establish FHIR or ABDM conformance. See [data/FHIR](docs/architecture/DATA_MODEL_AND_FHIR.md). Update docs and evidence ledger when claims change.

## Git and review
Use a topic branch and focused review. Branch protection and contribution licensing are not defined here; no license grant exists. Do not publish, deploy, or make regulatory claims without authorization.
