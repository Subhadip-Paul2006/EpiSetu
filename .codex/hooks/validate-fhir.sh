#!/usr/bin/env bash
set -euo pipefail
if [ "$#" -eq 0 ]; then
  echo "usage: $0 bundle.json [bundle.json ...]" >&2
  exit 2
fi
python - "$@" <<'PY'
import json
import sys
from pathlib import Path

for name in sys.argv[1:]:
    data = json.loads(Path(name).read_text(encoding="utf-8"))
    if data.get("resourceType") != "Bundle" or not isinstance(data.get("entry"), list):
        raise SystemExit(f"{name}: expected FHIR Bundle with entry array")
    for entry in data["entry"]:
        if not isinstance(entry, dict) or not isinstance(entry.get("resource"), dict):
            raise SystemExit(f"{name}: invalid entry.resource")
    print(f"{name}: structural check passed; run NRCeS profile validator before exchange")
PY
