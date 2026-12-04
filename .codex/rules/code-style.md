# Code style

Use Python 3.11+, type hints, small pure functions, Pydantic v2 contracts, and explicit UTC-aware timestamps. Keep FastAPI transport separate from domain and ADK orchestration. In ADK 2.0 workflows, make safety a deterministic first node, use typed state, bounded tool calls, and auditable transitions. Do not make model calls at import time.
