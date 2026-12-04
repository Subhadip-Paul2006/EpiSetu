# Lifecycle hooks and manual validation

No lifecycle hook is enabled. Codex hooks require explicit supported project configuration, trusted project review, a validated input/output contract, and platform testing. They are development safeguards, never clinical safety controls.

The preserved `validate-fhir.sh` checks JSON parsing, Bundle resource type, entry array, and object-valued entry resources. It does not validate FHIR R4 schemas, terminology, NRCeS profiles, or ABDM conformance. It is manual, not registered; shell behavior was not tested in this documentation task.
