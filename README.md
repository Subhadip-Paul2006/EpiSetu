# EpiSetu

EpiSetu is an open-source research prototype for multilingual epilepsy event logging, local retrieval, and clinician-reviewed pre-visit briefs.

**Research Prototype. Not a Class C Medical Device.** Do not use for diagnosis, treatment, emergency triage, or autonomous clinical decisions. In an emergency, seek local emergency medical care.

## Architecture

1. Patient intake in Hindi, Bengali, or English is validated into a timezone-aware `SeizureLog`.
2. Deterministic emergency rules run before any model or retrieval call.
3. The local SQLite FTS5 retriever supplies traceable text hits. EmbeddingGemma 2 vector search is an interface seam, not yet wired in.
4. The workflow function provides the safety-first boundary for a future Google ADK 2.0 graph and local MedGemma 2 E4B/Gemma 4 E4B adapters.
5. Draft FHIR R4 resources require clinician review and profile-aware validation against NRCeS ABDM v6.5.0 before exchange.

## Development

Use Python 3.11+. Create a virtual environment, install `requirements.txt`, and run `python -m eval.synthea_gen` for synthetic fixtures. No model weights, frontend, FastAPI route, MCP server, or production ADK graph is included yet; the files define their boundaries.

## Licensing

This scaffold does not include a license grant. Choose and add an open-source `LICENSE` file before accepting external contributions or distributing releases. Model weights and clinical source materials may have separate licenses.
