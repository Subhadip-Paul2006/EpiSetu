# Phase 0 migration inventory

Reviewed tracked files at original commit 85189b7 on main. UPDATE means documentation or governance was edited; SUPERSEDE/LEGACY preserve historical context; RETAIN means no change needed. New Phase 0 files appear below the tracked inventory.

| Tracked file | Classification | Disposition |
|---|---|---|
| .agents/skills/agentic-rag-engineering/SKILL.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .agents/skills/clinical-safety-review/SKILL.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .agents/skills/fhir-r4-interoperability/SKILL.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .agents/skills/multilingual-evaluation/SKILL.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .agents/skills/release-readiness/SKILL.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .agents/skills/research-evidence-audit/SKILL.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/README.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/agents/clinical-safety-reviewer.toml | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/agents/doctor-copilot.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/agents/evaluation-engineer.toml | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/agents/fhir-interoperability-reviewer.toml | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/agents/patient-companion.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/agents/privacy-security-reviewer.toml | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/agents/rag-architecture-reviewer.toml | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/agents/research-auditor.toml | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/commands/build-ui.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/commands/clinical-eval.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/config.toml | RETAIN | Supported agents.max_concurrent_threads_per_session key verified; retain |
| .codex/hooks/README.md | RETAIN | Reviewed; no edit required |
| .codex/hooks/validate-fhir.sh | RETAIN | Manual legacy structural check retained; not profile validator |
| .codex/rules/clinical-safety.md | RETAIN | Reviewed; no edit required |
| .codex/rules/code-style.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/rules/testing.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/settings.json | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/settings.local.json | RETAIN | Reviewed; no edit required |
| .codex/skills/fhir-export/SKILL.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .codex/skills/fhir-export/fhir-config.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| .gitattributes | RETAIN | Reviewed; no edit required |
| .gitignore | UPDATE | Ignore future Telegram CLI local credential/state directory |
| .mcp.json | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| AGENTS.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| CODEX.md | RETAIN | Canonical AGENTS.md pointer retained |
| CONTRIBUTING.md | UPDATE | Target TypeScript setup and Python reference distinction |
| EpiSetu_Codex_Documentation_Bootstrap_Prompt.md | SUPERSEDE | Banner links current policy; preserve provenance |
| README.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/README.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/adr/ADR-0001-LOCAL-FIRST-ARCHITECTURE.md | SUPERSEDE | ADR-0006 replaces primary architecture |
| docs/adr/ADR-0002-SAFETY-BEFORE-LLM.md | RETAIN | Reviewed; no edit required |
| docs/adr/ADR-0003-HYBRID-RETRIEVAL.md | RETAIN | Reviewed; no edit required |
| docs/adr/ADR-0004-CLINICIAN-REVIEWED-FHIR.md | RETAIN | Reviewed; no edit required |
| docs/adr/ADR-0005-SYNTHETIC-DATA-ONLY.md | RETAIN | Reviewed; no edit required |
| docs/architecture/AGENT_WORKFLOW.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/architecture/DATA_MODEL_AND_FHIR.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/architecture/HYBRID_RAG.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/architecture/MCP_AND_A2A.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/architecture/MODEL_RUNTIME_MATRIX.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/architecture/SYSTEM_ARCHITECTURE.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/clinical/CLINICAL_AND_REGULATORY_BOUNDARIES.md | RETAIN | Reviewed; no edit required |
| docs/clinical/GUIDELINE_SOURCE_REGISTER.md | RETAIN | Reviewed; no edit required |
| docs/clinical/SAFETY_CASE.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/evaluation/EVALUATION_STRATEGY.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/evaluation/TEST_MATRIX.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/evaluation/TRIPOD_LLM_SYSTEM_CARD.md | UPDATE | Candidate model status aligned with verified existence and unresolved suitability |
| docs/governance/DECISION_LOG.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/governance/RESEARCH_EVIDENCE_LEDGER.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/operations/CLINIC_DEPLOYMENT_PLAYBOOK.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/operations/DEPLOYMENT.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/operations/LOCAL_DEVELOPMENT.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/operations/OBSERVABILITY_RUNBOOK.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/product/PRODUCT_BRIEF.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/product/REQUIREMENTS.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/product/USER_JOURNEYS.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/security/PRIVACY_AND_THREAT_MODEL.md | UPDATE | Aligned to TypeScript/Telegram target or marked historical |
| docs/templates/ADR_TEMPLATE.md | RETAIN | Reviewed; no edit required |
| episetu/__init__.py | LEGACY | Keep Python reference; map later parity |
| episetu/adk_graph/__init__.py | LEGACY | Keep Python reference; map later parity |
| episetu/adk_graph/workflow.py | LEGACY | Keep Python reference; map later parity |
| episetu/rag/__init__.py | LEGACY | Keep Python reference; map later parity |
| episetu/rag/retriever.py | LEGACY | Keep Python reference; map later parity |
| episetu/safety/__init__.py | LEGACY | Keep Python reference; map later parity |
| episetu/safety/emergency_rules.py | LEGACY | Keep Python reference; map later parity |
| episetu/schemas/__init__.py | LEGACY | Keep Python reference; map later parity |
| episetu/schemas/abdm_fhir.py | LEGACY | Keep Python reference; map later parity |
| episetu/schemas/ilae_2025.py | LEGACY | Keep Python reference; map later parity |
| eval/__init__.py | LEGACY | Keep Python reference; map later parity |
| eval/synthea_gen.py | LEGACY | Keep Python reference; map later parity |
| requirements.txt | LEGACY | Keep Python reference; map later parity |

## New Phase 0 documents and review roles

NEW: ADR-0006; LEGACY_PYTHON_MAPPING; ONBOARDING_AND_REMINDERS; ROADMAP; MIGRATION_INVENTORY; MIGRATION_REPORT; telegram-runtime-reviewer and reliability-reviewer TOML. No removal requires approval in this phase.
