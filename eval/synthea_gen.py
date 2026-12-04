"""Small synthetic cases; replace with a pinned Synthea export pipeline later."""

from datetime import datetime, timezone

from episetu.schemas.ilae_2025 import SeizureLog


def synthetic_cases() -> list[SeizureLog]:
    timestamp = datetime(2025, 1, 1, tzinfo=timezone.utc)
    return [
        SeizureLog(occurred_at=timestamp, language="en", patient_description="Synthetic brief episode", duration_seconds=45),
        SeizureLog(occurred_at=timestamp, language="hi", patient_description="कृत्रिम परीक्षण घटना", duration_seconds=300, ongoing=True),
        SeizureLog(occurred_at=timestamp, language="bn", patient_description="কৃত্রিম পরীক্ষার ঘটনা", repeated_without_recovery=True),
    ]


if __name__ == "__main__":
    for case in synthetic_cases():
        print(case.model_dump_json())
