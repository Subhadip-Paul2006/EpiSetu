"""Conservative emergency bypass; not a clinical triage device."""

from dataclasses import dataclass

from episetu.schemas.ilae_2025 import SeizureLog


@dataclass(frozen=True)
class SafetyResult:
    emergency: bool
    reasons: tuple[str, ...]
    message: str | None = None


def check_emergency(log: SeizureLog) -> SafetyResult:
    reasons = []
    if log.ongoing and log.duration_seconds is not None and log.duration_seconds >= 300:
        reasons.append("ongoing seizure at least five minutes")
    if log.repeated_without_recovery:
        reasons.append("repeated seizures without recovery")
    if log.breathing_concern:
        reasons.append("breathing concern")
    if log.injury_concern:
        reasons.append("injury concern")
    if reasons:
        return SafetyResult(
            emergency=True,
            reasons=tuple(reasons),
            message="Seek local emergency medical help now. Do not wait for this app.",
        )
    return SafetyResult(emergency=False, reasons=())
