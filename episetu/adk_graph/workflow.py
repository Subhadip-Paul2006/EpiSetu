"""Safety-first workflow foundation for a future ADK 2.0 graph adapter."""

from dataclasses import dataclass
from typing import Callable

from episetu.safety.emergency_rules import SafetyResult, check_emergency
from episetu.schemas.ilae_2025 import SeizureLog


@dataclass(frozen=True)
class WorkflowResult:
    safety: SafetyResult
    response: str


def run_workflow(log: SeizureLog, intake: Callable[[SeizureLog], str]) -> WorkflowResult:
    """Always gate before any supplied model/tool function is called."""
    safety = check_emergency(log)
    if safety.emergency:
        return WorkflowResult(safety=safety, response=safety.message or "")
    return WorkflowResult(safety=safety, response=intake(log))
