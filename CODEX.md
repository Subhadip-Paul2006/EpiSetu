# EpiSetu

EpiSetu is an open-source research prototype for multilingual epilepsy journaling, retrieval-assisted education, and clinician-reviewed pre-visit summaries. The intended local stack is MedGemma 2 E4B for clinical tool-calling, Gemma 4 E4B for Hindi/Bengali/English intake, EmbeddingGemma 2 for local retrieval, and Google ADK 2.0 for workflow orchestration. Model availability, weights, licenses, and runtime compatibility must be verified before enabling inference.

**Research Prototype. Not a Class C Medical Device.** EpiSetu is not validated for diagnosis, treatment, emergency triage, or autonomous clinical decision-making. It does not replace a neurologist, emergency service, or regulatory review. Never describe the repository as CDSCO/FDA cleared or ABDM certified.

## Clinical coding conventions

- Keep patient-reported facts separate from model inference and retrieved evidence. Preserve source language and timestamps.
- Run deterministic emergency checks before any model, retrieval, or agent call. Surface emergency guidance immediately when a seizure is reported as ongoing for five minutes or longer, repeated without recovery, or when breathing/injury concerns are reported.
- Do not generate medication changes, diagnoses, or patient-specific treatment instructions. Require clinician review for clinical briefs and FHIR exports.
- Use synthetic data in tests and documentation. Never commit PHI, credentials, raw audio, or identifiable logs.
- Validate structured outputs with Pydantic v2; reject uncertain or unsupported values rather than invent them.
- Use ILAE terminology only where supported by the recorded observations. Treat evolving 2025 guidance as a versioned reference to verify.
- FHIR R4 output must be checked against the NRCeS ABDM v6.5.0 implementation guide and a profile-aware validator before exchange.

See `.codex/rules/` for coding, testing, and safety details.
