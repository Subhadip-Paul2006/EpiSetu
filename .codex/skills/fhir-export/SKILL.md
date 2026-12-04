# FHIR export

Use this workflow when packaging an approved, clinician-reviewed seizure log as an HL7 FHIR R4 JSON bundle. Read `fhir-config.md`, map only confirmed fields, construct resources with `episetu.schemas.abdm_fhir`, run `.codex/hooks/validate-fhir.sh`, then run a profile-aware validator against NRCeS ABDM v6.5.0 before exchange. Do not include identifiers without explicit authorization.
