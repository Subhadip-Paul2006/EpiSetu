# SUPERSEDED HISTORICAL BOOTSTRAP PROMPT

This file preserves the original Python-first/local-first research brief as provenance. **Do not execute its instructions as current repository policy.** Its Google ADK/Python application, FastAPI, local-first production and Pydantic application mandates were superseded by [AGENTS.md](AGENTS.md), [ADR-0006](docs/adr/ADR-0006-TELEGRAM-TYPESCRIPT-MIGRATION.md), and the [current architecture](docs/architecture/SYSTEM_ARCHITECTURE.md). Future work must use the TypeScript-first Telegram target and maintain implementation-status and clinical/privacy boundaries. Historical source claims below require fresh primary-source verification before use.

# Codex Master Prompt — EpiSetu Documentation, Agent Governance & Guardrail Blueprint

> **Historical use only:** Do not paste or execute this prompt. Follow `AGENTS.md` and ADR-0006.
>
> **Scope:** Documentation and Codex project-governance scaffolding only. Do not implement product features, model integrations, database migrations, or UI functionality in this task.

---

## 1. Mission

You are the documentation architect and repository-governance engineer for **EpiSetu**, an open-source, local-first, multilingual epilepsy journaling and clinician pre-visit documentation research prototype.

Your task is to audit the repository, then create a coherent, production-minded documentation system and Codex-native agent configuration that supports the long-term direction of the project:

- A safety-first, multilingual (English, Hindi, Bengali) patient/caregiver event journal.
- Three role-aware product modes: active epilepsy event logging, post-remission / clinician-directed medication-taper tracking, and a neurologist-facing pre-visit copilot.
- An agentic RAG architecture with traceable evidence, typed tool inputs, deterministic calculations, explicit abstention, and human approval gates.
- A local-first Google open-weight model direction, subject to independent verification of model availability, licensing, hardware needs, and runtime compatibility.
- Carefully scoped ABDM / NRCeS FHIR R4 interoperability, with no unsupported conformance claims.
- Synthetic-data-only evaluation until an appropriate ethics, consent, and governance process authorizes otherwise.
- Forward-deployed-engineering quality: reproducible local setup, customer-environment discovery, clear integration boundaries, observable workflows, auditable failures, deployment runbooks, and evidence-based acceptance criteria.

The output must make EpiSetu understandable to a new engineer, a forward-deployed engineer, a security reviewer, and a neurologist reviewing the prototype's intended use.

## 2. Mandatory Codex naming and compatibility rules

**This is an OpenAI Codex repository. Do not create a file named `CLAUDE.md`, `Claude.md`, or any case variant of that name.** Do not copy Claude Code configuration conventions verbatim.

Use Codex-native conventions:

- Root project instructions: `AGENTS.md`.
- Project config: `.codex/config.toml`.
- Custom subagents: one TOML file per agent under `.codex/agents/`.
- Repository skills: `.agents/skills/<skill-name>/SKILL.md`.
- Lifecycle hooks, only when deliberately configured and tested: `.codex/hooks.json` plus scripts under `.codex/hooks/`.
- MCP configuration belongs in Codex TOML configuration when a real, reviewed server is ready. Do not automatically activate placeholder servers.

Do not create arbitrary Markdown files and claim Codex automatically treats them as slash commands, agents, or runtime settings. Existing `.codex/commands/*.md`, `.codex/skills/`, `.codex/agents/*.md`, `.codex/rules/*.md`, `.codex/settings.json`, `.codex/settings.local.json`, `CODEX.md`, and `.mcp.json` must be audited and handled non-destructively.

Keep the existing `CODEX.md` for compatibility/reference, but make `AGENTS.md` the canonical project instruction file. `CODEX.md` should clearly point to `AGENTS.md` and avoid maintaining a conflicting second copy of the rules.

## 3. Non-negotiable execution constraints

1. Start by inspecting `git status`, the current branch, the full tracked file tree, existing docs, package metadata, dependencies, and all current source files relevant to the claims below.
2. Do not overwrite, delete, rename, or move existing files until you have inspected their contents and confirmed whether they contain unique information. Preserve user changes and uncommitted work.
3. Do not commit, push, create a pull request, change branch protection, or modify remote settings.
4. Do not alter runtime source code or implement features in this task. Only create/update documentation and Codex project-governance files explicitly listed below. If a documentation claim requires code changes to become true, record it as a gap; do not implement the feature.
5. Do not add dependencies, install model weights, call paid APIs, create cloud resources, configure secrets, or deploy anything.
6. Do not change the user's Codex approval policy, sandbox mode, permissions, model provider, global configuration, or machine-level settings. Project configuration must remain conservative and portable.
7. Prefer short root instructions and detailed linked documents. Keep `AGENTS.md` within a practical instruction budget; do not turn it into a copy of the entire documentation site.
8. Use clear status labels consistently: **Implemented**, **Partially implemented**, **Scaffolded**, **Planned**, **Unverified**, **Blocked**, and **Not in scope**.
9. Never invent source URLs, clinical facts, model checkpoints, benchmark results, licenses, regulatory status, supported hardware, costs, test results, or deployment status.
10. If web access is available, verify time-sensitive or niche facts against current primary sources, preferably official model cards, official Google / ADK documentation, official ILAE / NICE / Indian Epilepsy Society material, the official ABDM / NRCeS implementation guide, and official regulatory publications. Record the source title, publisher, URL, publication/version date, access date, what exact claim it supports, and confidence. If you cannot verify a claim, label it **Unverified** and explain what evidence is missing.
11. Keep patient safety ahead of feature completeness. No LLM, embedding model, retrieval component, MCP server, or subagent may sit in front of deterministic emergency checks.
12. Use only synthetic or approved public data in examples, fixtures, screenshots, logs, and documentation. Never add patient records, PHI, raw voice recordings, credentials, tokens, or identifying logs.
13. Use Mermaid diagrams where they materially clarify architecture or sequence. Ensure each diagram agrees with the implemented code and is labeled **current** or **target**.
14. Use relative links between Markdown documents and verify that every internal link resolves.
15. Do not claim that documentation makes the system clinically safe, compliant, certified, or production-ready.

## 4. Source-of-truth hierarchy

Use evidence in this order:

1. Current repository code and tests for what is implemented today.
2. Official current primary sources for external standards, APIs, models, licensing, and clinical guidance.
3. The project research brief summarized in Section 5 as the intended product direction.
4. Explicitly labeled engineering inference for design choices that are not yet decided.

When sources conflict, do not silently reconcile them. Record the conflict in `docs/governance/RESEARCH_EVIDENCE_LEDGER.md`, state which source is authoritative for the specific claim, and mark unresolved issues.

## 5. Project research brief — preserve this direction, but verify its claims

The intended product is **EpiSetu (Epilepsy Setu / Epilepsy Bridge)**. Its value proposition is to organize longitudinal patient/caregiver reports and prepare transparent, clinician-reviewable information before neurology appointments. It is a research and educational prototype, not an autonomous doctor or diagnostic system.

### 5.1 Product modes

**Mode A — Active epilepsy journaling**

- Capture short voice or text event descriptions in English, Hindi, Bengali, and code-mixed forms where the actual model/runtime supports them.
- Preserve original utterance, chosen language, timestamps, observer details, uncertainty, and patient-reported facts.
- Structure the chronology of event descriptions without independently diagnosing or assigning a seizure type.
- Distinguish recall and responsiveness when gathering witness details; do not collapse these into a vague “consciousness” question.
- Track patient-entered contextual information such as sleep, missed doses, fever, stress, and adverse effects only where supported by consent and a clear data model.
- Give verified, clinician-authored educational and emergency information. Do not generate a diagnosis or autonomous treatment direction.

**Mode B — Post-remission / clinician-directed taper journal**

- Track reported seizure-free intervals and appointment milestones.
- A taper schedule may be recorded only after a clinician has supplied and confirmed it. The app may display the confirmed schedule and reminders; it must never invent, calculate, accelerate, reverse, or recommend a medication dose or taper.
- Capture patient-reported possible warning events for discussion with the treating clinician.
- Do not display patient-facing individualized recurrence probabilities. Any future risk-model output is restricted to a clearly caveated clinician-facing research view and requires validation and specialist review before use.
- Provide only source-grounded, general education and appointment-preparation questions.

**Mode C — Neurologist pre-visit copilot**

- Prepare a concise, one-page, English-first pre-visit brief from confirmed patient-reported data and traceable retrieved passages.
- Show missing data, contradictions, provenance, timestamps, and uncertainty.
- Present review prompts, not autonomous treatment directives.
- Draft FHIR R4 resources/bundles only after explicit human confirmation and profile-aware validation. Do not claim ABDM interoperability or conformance merely because JSON resembles FHIR.

### 5.2 Intended agentic RAG direction

The research brief proposes a graph-based Google ADK workflow with specialized, typed stages rather than a single all-purpose prompt. The target flow is:

1. Validate and normalize input into typed contracts while preserving the original text/audio provenance.
2. Run deterministic safety checks before any LLM, RAG, database mutation, or external tool.
3. If an emergency condition is detected, short-circuit the normal path and return a fixed, reviewed language-specific response; do not invoke generative components first.
4. For non-emergency requests, route only tasks that need evidence to retrieval.
5. Use a lexical SQLite FTS5 / BM25 baseline and, only when installed and independently tested, a local dense embedding adapter. Fuse ranked results with a documented method such as Reciprocal Rank Fusion (RRF), apply source/version/language/topic metadata filters, and preserve stable chunk IDs.
6. Pass only selected evidence to the synthesis component. Require claim-level citations; abstain when the evidence is insufficient, conflicting, stale, or not applicable.
7. Run deterministic calculators separately from LLM generation. Validate every input and output with typed contracts and unit tests.
8. Pause at explicit human-in-the-loop approval gates before persisting structured records or exporting clinician-facing artifacts.
9. Record trace IDs, tool decisions, evidence IDs, approvals, errors, and model/runtime versions without logging PHI.

The research brief names MedGemma 2 E4B, Gemma 4 E4B, EmbeddingGemma 2, and Google ADK 2.0 as the intended Google-oriented model/orchestration direction. **Do not assume that any exact checkpoint, version, runtime, license, or hardware claim is valid just because it appears in that brief.** Verify the official release, artifact identifier, terms, and execution path before marking it supported. Keep model selection behind replaceable interfaces and configuration; do not pin unavailable models or make live API calls part of the docs task.

### 5.3 Retrieval source families

The research direction identifies these source families:

- ILAE seizure classification / terminology references, with version and publication date recorded.
- Indian Epilepsy Society GEMIND material, with edition/version and permitted-use terms recorded.
- NICE NG217 guidance, including jurisdiction caveats where appropriate.
- A curated English/Hindi/Bengali epilepsy semiology and first-aid lexicon, with clinical review and provenance.

Do not copy large copyrighted guideline passages into the repository. Store metadata, short permitted excerpts where appropriate, and source links. Retrieval content must be versioned and license-reviewed.

### 5.4 Data and interoperability direction

- Use Pydantic v2 contracts for internal data validation.
- Preserve timezone-aware timestamps and original language.
- Target HL7 FHIR R4 and the exact NRCeS / ABDM implementation guide version only after verifying the official profiles and validator.
- Keep patient statements distinct from clinician-entered facts, model-extracted drafts, calculated values, and retrieved evidence.
- Use synthetic longitudinal patient records for development and evaluation.

### 5.5 Safety and regulatory boundaries

The product must remain a diary, patient/caregiver history organizer, general education aid, and clinician pre-visit documentation assistant. It must not:

- Diagnose epilepsy or assign a definitive seizure type.
- Analyze raw EEG, MRI, CT, wearable, or other physiological signals to detect or predict seizures.
- Recommend starting, stopping, increasing, decreasing, or switching antiseizure medication.
- Create or modify a taper plan.
- Replace emergency services or provide autonomous emergency triage.
- Give patients individualized relapse-risk predictions or treatment recommendations.
- Claim CDSCO approval, FDA clearance, regulatory exemption, clinical-grade accuracy, ABDM certification, or validated clinical use.

The emergency threshold and any emergency wording must be verified against clinician-approved sources and reviewed for English/Hindi/Bengali parity. Do not invent translations of emergency scripts. The current code's narrow emergency checks must not be portrayed as a complete triage system.

## 6. Current repository facts — confirm before writing

The public repository is `Subhadip-Paul2006/EpiSetu`, default branch `main`. The inspected tree is a small scaffold, not a complete product. Confirm all facts against the current checkout before relying on this snapshot.

Observed implementation surfaces include:

- `episetu/schemas/ilae_2025.py`: a small Pydantic `SeizureLog` with timezone-aware `occurred_at`, `language` (`hi`, `bn`, `en`), patient description, optional duration, ongoing/repeated flags, breathing/injury concerns, and optional observer description. Despite the filename, it does not yet implement the complete ILAE 2025 classification schema.
- `episetu/safety/emergency_rules.py`: deterministic checks for an ongoing seizure with a supplied duration of at least 300 seconds, repeated seizures without recovery, breathing concern, and injury concern. It returns one English emergency message. This is not a clinically validated triage engine and does not cover every scenario in the research brief.
- `episetu/rag/retriever.py`: a SQLite FTS5 lexical retriever. An `Embedder` protocol exists as an interface seam, but dense embeddings and RRF are not implemented in the inspected version.
- `episetu/adk_graph/workflow.py`: a safety-first wrapper that runs the emergency check before calling an injected intake function. It is not a complete Google ADK graph and does not yet provide HITL persistence/export gates.
- `episetu/schemas/abdm_fhir.py`: draft `Observation` and generic `Bundle` helper functions. The bundle uses `type: collection`; this is not proof of ABDM profile conformance. No profile-aware validator was present in the inspected tree.
- `eval/synthea_gen.py`: a few tiny synthetic `SeizureLog` fixtures. It is not yet a full Synthea-generated longitudinal FHIR cohort.
- `requirements.txt`: includes Google ADK, Pydantic, sqlite-vec, FastAPI, and Uvicorn constraints, but dependency presence does not establish that corresponding application features exist.
- Existing `README.md` and `CODEX.md` accurately describe the project as a research prototype; preserve and improve their factual accuracy.
- Existing `.mcp.json` contains disabled placeholder entries for GitHub and a planned SQLite FTS5 server. Do not enable them; the SQLite MCP adapter is not present in the inspected tree.
- Existing `.codex/` contains Markdown agent, command, skill, and rule drafts, settings JSON files, and `.codex/hooks/validate-fhir.sh`. Audit their content. Codex-native agent files are TOML, repository skills belong under `.agents/skills/`, and project config is TOML. Keep old files until their unique content has been migrated and verified.

At the time of this prompt, the inspected tree did not show a complete frontend, FastAPI app, model adapter, full ADK workflow, dense embedding implementation, questionnaire calculators, production FHIR validation, MCP/A2A server, CI test harness, or deployment configuration. Recheck; never assert their existence without evidence.

## 7. Required target documentation tree

Create the following documents. Every document must contain real project-specific content, current implementation status, and links to relevant adjacent docs. Do not create empty placeholders or generic filler.

```text
AGENTS.md
CODEX.md
README.md
CONTRIBUTING.md

.codex/
  README.md
  config.toml
  agents/
    research-auditor.toml
    rag-architecture-reviewer.toml
    clinical-safety-reviewer.toml
    fhir-interoperability-reviewer.toml
    evaluation-engineer.toml
    privacy-security-reviewer.toml
  hooks/
    README.md
  # Do not add hooks.json unless a real hook is implemented, validated,
  # documented, and safe to enable. Do not repurpose validate-fhir.sh as a
  # lifecycle hook; it is a command-line helper that accepts file paths.

.agents/
  skills/
    research-evidence-audit/SKILL.md
    agentic-rag-engineering/SKILL.md
    clinical-safety-review/SKILL.md
    fhir-r4-interoperability/SKILL.md
    multilingual-evaluation/SKILL.md
    release-readiness/SKILL.md

docs/
  README.md
  product/
    PRODUCT_BRIEF.md
    REQUIREMENTS.md
    USER_JOURNEYS.md
  architecture/
    SYSTEM_ARCHITECTURE.md
    AGENT_WORKFLOW.md
    HYBRID_RAG.md
    DATA_MODEL_AND_FHIR.md
    MODEL_RUNTIME_MATRIX.md
    MCP_AND_A2A.md
  clinical/
    SAFETY_CASE.md
    CLINICAL_AND_REGULATORY_BOUNDARIES.md
    GUIDELINE_SOURCE_REGISTER.md
  security/
    PRIVACY_AND_THREAT_MODEL.md
  evaluation/
    EVALUATION_STRATEGY.md
    TEST_MATRIX.md
    TRIPOD_LLM_SYSTEM_CARD.md
  operations/
    LOCAL_DEVELOPMENT.md
    CLINIC_DEPLOYMENT_PLAYBOOK.md
    DEPLOYMENT.md
    OBSERVABILITY_RUNBOOK.md
  governance/
    RESEARCH_EVIDENCE_LEDGER.md
    DECISION_LOG.md
  adr/
    ADR-0001-LOCAL-FIRST-ARCHITECTURE.md
    ADR-0002-SAFETY-BEFORE-LLM.md
    ADR-0003-HYBRID-RETRIEVAL.md
    ADR-0004-CLINICIAN-REVIEWED-FHIR.md
    ADR-0005-SYNTHETIC-DATA-ONLY.md
  templates/
    ADR_TEMPLATE.md
```

If an equivalent document already exists, update it instead of creating a duplicate. If a planned path conflicts with an existing file, inspect and preserve the original content before deciding how to reconcile it. Keep the target tree coherent and avoid creating duplicate documentation with different sources of truth.

## 8. Per-file authoring specifications

### Root files

**`AGENTS.md`** — The canonical Codex instruction file. Keep it concise and operational. Include: project mission; current-state caveat; source-of-truth rules; safety-first ordering; medical/regulatory prohibitions; no-PHI/synthetic-only rules; Python style and typing standards; test expectations; docs update expectations; safe Git behavior; delegation policy; done criteria. Link to the safety, architecture, evaluation, and operations documents. Do not paste every detailed policy here.

**`CODEX.md`** — Keep this existing file. Reduce it to a short compatibility note and project summary stating that `AGENTS.md` is canonical and should be read first. Do not create a competing instruction set.

**`README.md`** — Rewrite as a truthful public project landing page. Include: clear non-device/research prototype statement; problem and intended users; three modes; current implemented capabilities; explicitly not-yet-implemented capabilities; high-level current-vs-target architecture; local development pointer; safety limits; privacy stance; contribution/docs links; licensing status. Do not use “AI doctor”, “detects seizures”, “predicts seizure/relapse”, “clinical-grade”, “CDSCO/FDA approved”, or “ABDM certified”. Do not claim all code is Apache-2.0 or all model weights are Apache-2.0. State that licensing must be reviewed and that no license grant exists if this is still true.

**`CONTRIBUTING.md`** — Explain repository setup, branch/PR expectations, small reviewable changes, tests, typing/formatting only if configured, synthetic data policy, no PHI/secrets/model weights, clinical source review, FHIR validation limits, and documentation updates. Avoid inventing unavailable commands; mark commands as planned if no tooling exists.

### `.codex/` configuration and agent definitions

**`.codex/README.md`** — Explain Codex-native file locations and the migration mapping from the existing Claude-like layout. Explicitly distinguish runtime-recognized files from archival Markdown. Explain that `.mcp.json` is currently a disabled placeholder and is not enabled by this task. Explain that `.codex/hooks/validate-fhir.sh` is a manual structural helper, not an automatically registered lifecycle hook.

**`.codex/config.toml`** — Use valid Codex TOML only. Keep it portable and minimal. It may set a conservative subagent concurrency cap using the currently documented key `agents.max_concurrent_threads_per_session = 3`. Do not set a fixed model name, provider, API key, network policy, sandbox mode, approval policy, global permissions, or MCP server that is not actually implemented and reviewed. Do not translate the existing JSON settings into fake Codex runtime settings.

Create six specialized `.toml` custom agents. Every file must define `name`, `description`, and `developer_instructions` and use narrow, non-overlapping responsibilities. Do not pin a model unless its availability has been verified and there is a compelling reason.

- **`research-auditor.toml`**: independently verifies clinical, technical, model, benchmark, licensing, and regulatory claims against primary sources; produces claim/source/date/confidence records; no code edits; never upgrades an unverified claim to fact.
- **`rag-architecture-reviewer.toml`**: reviews ingestion, chunk provenance, hybrid retrieval, multilingual retrieval, metadata filters, ranking, evidence thresholds, abstention, prompt injection, and citation traceability; no diagnosis or clinical advice.
- **`clinical-safety-reviewer.toml`**: read-only hazard and boundary reviewer; checks emergency-bypass ordering, unsafe patient-facing wording, medication/taper boundaries, uncertainty, language parity, and clinician approval; escalates unresolved clinical questions instead of deciding them.
- **`fhir-interoperability-reviewer.toml`**: validates FHIR R4 resource semantics and the exact NRCeS/ABDM guide/profile versions; distinguishes generic FHIR JSON from profile conformance; no claim of certification.
- **`evaluation-engineer.toml`**: reviews synthetic datasets, agent trajectories, retrieval metrics, multilingual parity, deterministic calculators, schema checks, reproducibility, and CI gates; cannot fabricate metrics or mark unrun tests as passing.
- **`privacy-security-reviewer.toml`**: read-only privacy/threat-model reviewer covering PHI boundaries, consent, local storage, logs, retention, secrets, MCP tools, dependency/supply-chain risk, and deployment trust boundaries.

### `.agents/skills/` reusable workflows

Each `SKILL.md` must have valid Agent Skills frontmatter with a unique lowercase-hyphenated `name` and a precise `description` describing when it should and should not trigger. Write actionable procedures, inputs, outputs, guardrails, and verification steps. Skills are task workflows, not generic role descriptions.

- **`research-evidence-audit/SKILL.md`**: audit one claim at a time; seek primary sources; record exact source/version/date/access date; classify supported/partially supported/contradicted/unverified; preserve conflicts; distinguish source fact from inference; no uncited claims.
- **`agentic-rag-engineering/SKILL.md`**: design or change ingestion, chunking, metadata, FTS5, optional dense embedding, RRF, routing, citation mapping, abstention, prompt-injection resistance, and retrieval evaluations; require a baseline and ablation before claims of improvement.
- **`clinical-safety-review/SKILL.md`**: inspect intended use and unsafe outputs; verify deterministic emergency checks precede model/RAG/tools; review language parity; block autonomous diagnosis and medication changes; use synthetic cases only; return hazards and evidence rather than clinical advice.
- **`fhir-r4-interoperability/SKILL.md`**: map only confirmed fields; preserve provenance; validate against the exact official profile/version; separate structural validation from profile validation; identify missing required resources/extensions; never overstate ABDM conformance.
- **`multilingual-evaluation/SKILL.md`**: create synthetic English/Hindi/Bengali and code-mixed test cases; evaluate transcription, semantic preservation, emergency urgency parity, retrieval quality, uncertainty, and refusal behavior; never claim parity without measured results and human review where appropriate.
- **`release-readiness/SKILL.md`**: verify code, tests, docs, licenses, model terms, data provenance, privacy, SBOM/dependency status if tooling exists, and release notes; report blockers; do not publish, tag, deploy, or merge without explicit user instruction.

### Product documents

**`docs/README.md`** — Documentation map, intended audiences, status labels, document ownership/update policy, and authoritative links.

**`docs/product/PRODUCT_BRIEF.md`** — Problem statement, target users/personas (patient, caregiver, neurologist, clinic IT / forward-deployed engineer), three modes, value proposition, non-goals, intended use, constraints, success measures, and current status.

**`docs/product/REQUIREMENTS.md`** — Stable requirement IDs (for example `PRD-ACT-*`, `PRD-REM-*`, `PRD-CLIN-*`, `NFR-*`, `SAFE-*`). For every requirement list description, rationale, acceptance criteria, dependencies, status, and verification method. Do not mark a requirement implemented unless the code and tests prove it.

**`docs/product/USER_JOURNEYS.md`** — Patient/caregiver event logging; post-remission check-in with only clinician-authored schedule data; neurologist pre-visit review; clinic IT local installation / data-boundary check. Use Mermaid sequence diagrams where helpful. Show emergency bypass and human approval paths explicitly.

### Architecture documents

**`docs/architecture/SYSTEM_ARCHITECTURE.md`** — Context/container view and data-flow diagrams. Separate current implementation from target architecture. Include local-first boundary, optional clinic workstation, optional cloud demo, storage, agents, RAG, typed domain layer, audit/observability, and trust boundaries. State what is not implemented.

**`docs/architecture/AGENT_WORKFLOW.md`** — Specify graph nodes, typed inputs/outputs, routing decisions, state transitions, retries/timeouts, idempotency, tool budgets, exception handling, emergency short-circuit, explicit approval gates, and audit events. Include a sequence diagram. Mark the full ADK graph as planned unless actual graph code exists.

**`docs/architecture/HYBRID_RAG.md`** — Document sources and ingestion, document licensing, language-aware chunking, chunk IDs, metadata schema, FTS5/BM25, optional dense embedding adapter, dimension/version/normalization only when verified, RRF, retrieval routing, evidence thresholds, abstention, citation integrity, prompt-injection treatment, freshness, evaluation and ablation. Distinguish the existing FTS5 retriever from planned dense/RRF components.

**`docs/architecture/DATA_MODEL_AND_FHIR.md`** — Describe current Pydantic `SeizureLog`, provenance fields, patient report vs clinician-confirmed vs extracted draft vs calculated vs retrieved evidence, timezone handling, data minimization, current Observation/Bundle helpers, exact limitations, and a versioned target FHIR mapping. State that current generic `collection` bundle is not proof of ABDM conformance. Include validation steps and human approval requirements.

**`docs/architecture/MODEL_RUNTIME_MATRIX.md`** — Table of intended model role, exact official model/checkpoint identifier, modality/language support, runtime, memory/hardware, license/terms, local/cloud mode, evidence URL, verification date, status, and fallback. Include MedGemma, Gemma, and EmbeddingGemma only to the extent official sources verify them. If a claimed version cannot be verified, mark it unverified and do not prescribe it as installable. Keep model adapters replaceable and no API key mandatory for local mode.

**`docs/architecture/MCP_AND_A2A.md`** — Define MCP and A2A use cases, trust boundaries, tool allowlists, read-only-first approach, auth/secret handling, data egress rules, timeouts, audit logs, server lifecycle, and threat model. Describe the current `.mcp.json` entries as disabled placeholders. Do not enable or invent an MCP/A2A server implementation.

### Clinical, safety, and governance documents

**`docs/clinical/SAFETY_CASE.md`** — Provide a structured safety argument with hazards, foreseeable misuse, severity/likelihood rationale (do not fabricate scores), mitigations, verification evidence, residual risks, escalation paths, responsible reviewer, and unresolved questions. Include ongoing seizure, repeated events without recovery, breathing concern, injury concern, suicidal-ideation handling only if actually designed and clinician-reviewed. The existing code does not include a validated full triage workflow. Do not invent clinical advice or translations.

**`docs/clinical/CLINICAL_AND_REGULATORY_BOUNDARIES.md`** — State intended use and explicit excluded uses. Distinguish product design boundaries from legal conclusions. Explain that classification depends on actual intended purpose, functionality, jurisdiction, and current law; require qualified regulatory counsel/clinical governance review. Never declare SaMD exemption or non-regulated status as fact.

**`docs/clinical/GUIDELINE_SOURCE_REGISTER.md`** — Register ILAE 2025, Indian Epilepsy Society GEMIND, NICE NG217, first-aid and emergency references, and any other sources actually verified. For each include canonical title, issuing body, URL, edition/version, publication/update date, jurisdiction, relevant sections, license/permission notes, retrieval metadata, and next review date. Do not paste full copyrighted guideline text.

**`docs/governance/RESEARCH_EVIDENCE_LEDGER.md`** — Central claim-by-claim ledger for all numerical, clinical, model, benchmark, licensing, hardware, market, regulatory, and cost statements found in the research brief or current docs. Columns: claim ID, exact claim, category, source URL, source publisher, source date/version, access date, evidence excerpt/section, status (`verified`, `partially verified`, `contradicted`, `unverified`), confidence, product impact, owner/review date. If unsupported, retain it as unverified rather than deleting it without trace.

**`docs/governance/DECISION_LOG.md`** — Decision index with links to ADRs, status, date, context, decision, consequences, and reconsideration triggers. Do not fabricate past decision dates; use the current date for newly documented decisions or label historic dates unknown.

### Security document

**`docs/security/PRIVACY_AND_THREAT_MODEL.md`** — Data inventory and classification; PHI/PII boundaries; on-device vs clinic vs cloud data flows; consent and purpose limitation; encryption-at-rest/in-transit status; retention/deletion policy (mark undecided where not decided); audit-log minimization; backup/export risks; model/provider egress; MCP attack surface; prompt injection and malicious documents; supply-chain risks; STRIDE-style threat table; mitigations and residual risks. Cloud demos must use synthetic data unless a separately approved privacy/security architecture exists. Do not claim encryption or zero-knowledge behavior unless implemented and verified.

### Evaluation documents

**`docs/evaluation/EVALUATION_STRATEGY.md`** — Define evaluation tiers: (1) agent trajectory/tool use/safety order, (2) RAG grounding/retrieval ablations, (3) multilingual EN/HI/BN safety parity and red-team cases, (4) deterministic calculators and FHIR/profile validation. Specify metrics, datasets, seeds, baselines, subgroup breakdowns, confidence intervals where appropriate, human review, and release gates. Clearly label target protocols as planned, not completed.

**`docs/evaluation/TEST_MATRIX.md`** — Requirement-to-test matrix: emergency bypass, threshold boundaries, unknown/missing duration, repeated events, breathing/injury flags, language preservation, source citations, no-evidence abstention, prompt injection, unauthorized medication/taper requests, human approval, FHIR references, invalid profile, PHI redaction, local/offline mode, and failure/retry behavior. Tie every case to a test ID and current test path or mark test missing.

**`docs/evaluation/TRIPOD_LLM_SYSTEM_CARD.md`** — A transparent system-card template aligned with relevant reporting principles. Include intended purpose, stakeholders/PPI, models/checkpoint hashes, prompts/config, retrieval corpus versions/licenses, data sources, synthetic cohort description, evaluation methods/results (leave blank or `Not run` until measured), compute, limitations, subgroup performance, safety incidents, human review, conflicts of interest, and change history. Never invent model hashes, results, PPI activity, or clinician review.

### Operations and forward-deployed engineering documents

**`docs/operations/LOCAL_DEVELOPMENT.md`** — Verify and document the supported Python version, Windows 11 PowerShell path, virtual-environment setup, dependency installation, current runnable commands, test/lint/type-check commands only if configured, local SQLite location, synthetic fixture generation, model setup as optional future work, and troubleshooting. Distinguish commands actually tested from proposed commands.

**`docs/operations/CLINIC_DEPLOYMENT_PLAYBOOK.md`** — A field checklist for a supervised pilot: stakeholder discovery, user roles, network/offline constraints, local device requirements, data-flow review, approved guideline content, installation, access control, backup/retention, model capability check, FHIR profile validation, incident escalation, training, rollback, sign-off, and post-visit feedback. State clearly that this is a research-pilot checklist, not authorization to process real PHI or use clinically.

**`docs/operations/DEPLOYMENT.md`** — Compare local/offline, clinic workstation, and cloud demo options. Record current deployment status. Verify current Cloud Run/Firestore pricing and free-tier constraints before mentioning them; free tiers can change and may require billing setup. State data residency, egress, secrets, logging, region, availability, backup, and rollback requirements. Default to synthetic demo data in cloud.

**`docs/operations/OBSERVABILITY_RUNBOOK.md`** — Define trace IDs, graph-node spans, model/tool version capture, retrieval evidence IDs, latency/error metrics, approval outcomes, safety-bypass counters, and redacted logs. Give incident investigation steps and safe log collection instructions. Never log raw audio, PHI, secrets, or full clinical narratives by default.

### ADR documents

Create these five ADRs using the same structure: status, context, decision, alternatives, consequences, risks, verification, and reconsideration triggers. Label decisions as **Proposed** unless the repository proves they have been implemented/approved.

- **`ADR-0001-LOCAL-FIRST-ARCHITECTURE.md`** — privacy, offline use, hardware constraints, local/cloud trade-offs.
- **`ADR-0002-SAFETY-BEFORE-LLM.md`** — deterministic emergency gate before any model, RAG, or tool.
- **`ADR-0003-HYBRID-RETRIEVAL.md`** — lexical baseline and measured optional dense retrieval with ranking fusion.
- **`ADR-0004-CLINICIAN-REVIEWED-FHIR.md`** — typed draft resources, explicit approval, official profile validation, no conformance overclaim.
- **`ADR-0005-SYNTHETIC-DATA-ONLY.md`** — development/evaluation data governance and approval criteria before any real patient data.

**`docs/templates/ADR_TEMPLATE.md`** — Reusable blank ADR template matching the sections above.

### Hook documentation

**`.codex/hooks/README.md`** — Explain how Codex lifecycle hooks are configured in `.codex/hooks.json` or `.codex/config.toml`, that project hooks run only in trusted projects and must be reviewed before enabling, and that hooks are a development-time safeguard rather than a clinical safety control. Document the existing `validate-fhir.sh` as a manual structural check only; it does not validate full FHIR R4 or NRCeS profiles. Do not add an active hook unless you create a narrowly scoped script, test it on Windows and supported shells, validate its input/output contract against current Codex documentation, and can explain any false-positive/false-negative risks. Do not run scripts automatically on every tool call by default.

## 9. Content and style requirements across all files

- Use precise, plain technical English suitable for an engineer and clinician reviewer.
- Prefer tables for current/target status, interface contracts, hazards, requirements, verification, model compatibility, and evidence.
- Use consistent terminology: patient-reported, caregiver-reported, clinician-confirmed, model-extracted draft, retrieved evidence, calculated result, human-approved, and exported resource.
- Use “seizure event log” or “patient-reported event” unless classification is clinician-confirmed. Avoid treating a narrative as a diagnosis.
- Any numerical clinical score or recurrence model must identify inputs, formula/source, limitations, user role, validation state, and whether it is implemented. Do not invent calculator implementations.
- Any model claim must identify exact checkpoint and model terms, not only a model family name.
- Distinguish open-source code licensing from model-weight licensing and guideline-content licensing.
- Do not expose credentials, sample real-looking patient identifiers, or real PHI in examples.
- Use `Not implemented`, `Not verified`, `Not run`, or `Decision pending` rather than vague wording.
- Add a “Last verified” date only when an actual verification was done during this task.
- Ensure links and file paths are case-correct on case-sensitive systems.

## 10. Required validation before finishing

1. Confirm root `AGENTS.md` exists and is the canonical instruction file. Confirm no `CLAUDE.md` / `Claude.md` file was created.
2. Confirm skills are under `.agents/skills/` and each has valid frontmatter (`name`, `description`) and actionable instructions.
3. Confirm custom agent definitions are `.toml` files under `.codex/agents/` and each has required keys `name`, `description`, `developer_instructions`.
4. Parse `.codex/config.toml` with a TOML parser if available. Do not put JSON in it.
5. Check that `.codex/README.md` explains legacy files and supported Codex paths accurately.
6. Confirm the existing `.mcp.json` remains disabled and no nonexistent MCP server has been enabled.
7. Confirm no feature code, dependencies, model files, secrets, or patient data were added.
8. Verify every Markdown internal link and every referenced path.
9. Cross-check the README and all “implemented” labels against actual code. In particular, do not describe FTS5 as hybrid dense retrieval; do not describe the workflow wrapper as a complete ADK graph; do not describe the generic FHIR Bundle as ABDM-conformant; do not describe three language support as clinically validated parity.
10. Re-run only checks that are available and relevant. If no tests exist, explicitly report that test coverage is not established; do not create fake passing results.
11. Review the evidence ledger for unsupported numerical, model, legal, cost, and benchmark statements. Mark unresolved claims.
12. Provide a final summary with: files created/updated; existing files preserved; Codex-native conventions applied; factual claims verified vs unverified; links checked; commands/checks actually run; known gaps; and suggested next engineering milestone. Do not commit or push.

## 11. Suggested workflow for Codex

Perform the task in these stages and keep the output reviewable:

**Stage A — Repository audit (read-only)**
- Inspect `git status`, branch, full tree, current docs, code, dependencies, and test setup.
- Produce a short internal inventory of existing artifacts and unique content.
- Identify conflicts between the research direction, current code, and current documentation.

**Stage B — Evidence audit**
- Validate high-impact model, clinical, regulatory, FHIR, license, cost, and benchmark assertions using primary sources if browsing is available.
- Populate the evidence ledger with verified and unresolved claims.
- Do not block documentation progress merely because a claim is unverified; document it honestly.

**Stage C — Architecture and safety documentation**
- Author clinical boundaries, safety case, system architecture, workflow, hybrid RAG, data/FHIR, privacy, and evaluation docs first.
- Make all current-vs-target distinctions explicit.

**Stage D — Codex governance**
- Create `AGENTS.md`, minimal `.codex/config.toml`, six `.codex/agents/*.toml`, and six `.agents/skills/*/SKILL.md` files.
- Preserve the legacy Markdown artifacts until their information is safely represented and documented.
- Do not activate hooks or MCP servers without a verified implementation and explicit approval.

**Stage E — Public/project docs and operations**
- Update README and CODEX pointer, then author contributing, operations, user journey, requirement, ADR, and documentation index files.

**Stage F — Validation and report**
- Check links, TOML, frontmatter, tree, source-status wording, and available tests.
- Report exactly what was and was not checked.

## 12. Completion criteria

This task is complete only when:

- All required documents above exist or an existing equivalent is updated.
- Every document is project-specific and consistent with actual code.
- The repository has a concise canonical `AGENTS.md`.
- Codex custom agents and skills use the correct native formats and directories.
- Research claims are traceable and uncertain claims remain explicitly unverified.
- Safety, privacy, and regulatory limits are consistent across README, requirements, architecture, skills, and agents.
- No unsupported clinical, legal, interoperability, benchmark, licensing, or deployment claim remains presented as established fact.
- Existing work is preserved, no application feature is implemented, and no remote Git operation is performed.

**Begin with Stage A. Do not start writing files until the repository audit is complete.**
