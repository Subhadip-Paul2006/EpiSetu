"""Patient-reported seizure log; no diagnostic classification is inferred."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class SeizureLog(BaseModel):
    model_config = ConfigDict(extra="forbid")

    occurred_at: datetime
    language: Literal["hi", "bn", "en"]
    patient_description: str = Field(min_length=1, max_length=10000)
    duration_seconds: int | None = Field(default=None, ge=0)
    ongoing: bool = False
    repeated_without_recovery: bool = False
    breathing_concern: bool = False
    injury_concern: bool = False
    observer_description: str | None = None

    @field_validator("occurred_at")
    @classmethod
    def require_timezone(cls, value: datetime) -> datetime:
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("occurred_at must include a timezone")
        return value
