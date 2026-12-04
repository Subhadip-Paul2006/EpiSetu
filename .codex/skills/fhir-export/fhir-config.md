# ABDM mapping

Target: FHIR R4 (4.0.1), NRCeS ABDM implementation guide v6.5.0. Use a `Bundle` of type `collection` for internal draft exchange only. A conformant ABDM document requires the prescribed `DocumentBundle`/`Composition` profiles and linked resources; add these only after validating the exact profile requirements. Map the seizure time to an Observation effective time and patient narrative to a text field only after clinician review. Preserve provenance and avoid unverified codes.
