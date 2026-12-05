# FHIR export

Historical draft workflow, not an active export capability. For the retained Python reference, `episetu.schemas.abdm_fhir` creates only a preliminary Observation and generic collection Bundle. The target TypeScript mapper is Phase 7. Read `fhir-config.md`; require consent, authorization, clinician approval, exact current guide/profile version and profile-aware validation before any exchange. `.codex/hooks/validate-fhir.sh` checks only structure. Do not include identifiers without explicit authorization.
