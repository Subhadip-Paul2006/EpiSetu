"""Minimal FHIR R4 draft serializers; not an ABDM conformance claim."""

from datetime import timezone
from uuid import uuid4

from .ilae_2025 import SeizureLog


def seizure_observation(log: SeizureLog, patient_reference: str) -> dict:
    """Create a draft Observation without asserting an unverified clinical code."""
    if not patient_reference.startswith("Patient/"):
        raise ValueError("patient_reference must be a Patient/id reference")
    return {
        "resourceType": "Observation",
        "id": str(uuid4()),
        "status": "preliminary",
        "code": {"text": "Patient-reported seizure event"},
        "subject": {"reference": patient_reference},
        "effectiveDateTime": log.occurred_at.astimezone(timezone.utc).isoformat(),
        "valueString": log.patient_description,
    }


def draft_bundle(resources: list[dict]) -> dict:
    """Package draft resources for internal review; validate profiles before exchange."""
    if any("resourceType" not in resource for resource in resources):
        raise ValueError("every resource needs resourceType")
    return {
        "resourceType": "Bundle",
        "type": "collection",
        "entry": [{"resource": resource} for resource in resources],
    }
