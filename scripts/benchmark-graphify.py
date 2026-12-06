"""Compare fixed, source-verified EpiSetu context retrieval paths."""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CASES = [
  [
    "How does consent protect journal operations?",
    [
      "query",
      "createJournalService createSyntheticGate accessReason"
    ],
    "createSyntheticGate|accessReason|CONSENT_REQUIRED|journal_(read|write|delete)",
    [
      "src/lib/journal/service.ts:37:59",
      "src/lib/security/protected-synthetic.ts:18:24",
      "src/lib/security/local-boundary.ts:36:47",
      "src/lib/security/access-control.ts:14:22"
    ]
  ],
  [
    "How does prescription processing hand off a Phase 3 draft?",
    [
      "path",
      "createPrescriptionService",
      "createMedicationService"
    ],
    "verifiedPrescriptionHandoff|runMedication|reservedDraft",
    [
      "src/lib/prescription/service.ts:168:197",
      "src/lib/medication/service.ts:72:94"
    ]
  ],
  [
    "Which permissions and attestations protect medication confirmation?",
    [
      "query",
      "createMedicationService evaluateLocal medication_review"
    ],
    "verifiedInstruction|medication_review|medication:review",
    [
      "src/lib/medication/service.ts:45:55",
      "src/lib/medication/service.ts:82:93",
      "src/lib/medication/service.ts:112:120",
      "src/lib/security/local-boundary.ts:13:21"
    ]
  ],
  [
    "How are stale journal writes rejected?",
    [
      "query",
      "createJournalService SyntheticRevisionStore compareAndSet"
    ],
    "command.version|compareAndSet|tombstone",
    [
      "src/lib/journal/service.ts:57:62",
      "src/lib/journal/service.ts:82:95",
      "src/lib/security/synthetic-revisions.ts:11:34"
    ]
  ],
  [
    "Which components govern reminder creation?",
    [
      "query",
      "createMedicationService resolveWallTime verifiedOccurrence"
    ],
    "verifiedOccurrence|resolveWallTime|synthetic_reminder",
    [
      "src/lib/medication/service.ts:82:95",
      "src/lib/medication/service.ts:123:141",
      "src/lib/medication/time.ts:1:22"
    ]
  ],
  [
    "How are prescription source-region claims validated?",
    [
      "query",
      "validateExtraction validateOcr createPrescriptionService"
    ],
    "validateExtraction|validateOcr|source\\?\\.text\\.slice|verification.verify",
    [
      "src/lib/prescription/evidence.ts:48:92",
      "src/lib/prescription/service.ts:95:130"
    ]
  ],
  [
    "Which tests cover wrong-patient access?",
    [
      "query",
      "cross-patient wrong-owner isolation setup"
    ],
    "^test\\(.*(cross|owner|isolate|isolation|patient)",
    [
      "tests/phase3.test.mjs:91:111",
      "tests/phase4.test.mjs:157:172",
      "tests/phase5.test.mjs:135:149",
      "tests/phase5.test.mjs:205:219"
    ]
  ],
  [
    "How does the PII gateway connect to protected operations?",
    [
      "query",
      "inspectAndRedact evaluateLocal createSyntheticGate"
    ],
    "inspectAndRedact|EXACT_TEXT_INSPECTION_FAILED|exactTexts",
    [
      "src/lib/security/local-boundary.ts:36:65",
      "src/lib/security/protected-synthetic.ts:18:24",
      "src/lib/security/pii-gateway/index.ts:26:50"
    ]
  ],
  [
    "What depends on shared medication authorization?",
    [
      "affected",
      "evaluateLocal",
      "--depth",
      "3"
    ],
    "evaluateLocal|createSyntheticGate|createMedicationService",
    [
      "src/lib/medication/service.ts:45:56",
      "src/lib/security/local-boundary.ts:13:44",
      "src/lib/security/protected-synthetic.ts:13:24",
      "src/lib/journal/service.ts:20:25",
      "src/lib/prescription/service.ts:68:77"
    ]
  ],
  [
    "How is Telegram-facing JavaScript built?",
    [
      "query",
      "verify-build tsconfig package.json tgcloud"
    ],
    "outDir|rootDir|tsc|verify-build|Unsupported import",
    [
      "tsconfig.json:2:17",
      "package.json:7:15",
      "scripts/verify-build.mjs:6:38"
    ]
  ]
]

def run(arguments):
    result = subprocess.run(arguments, cwd=ROOT, capture_output=True, encoding="utf-8", errors="replace")
    return result.returncode, result.stdout + result.stderr

def estimate(text):
    return (len(text) + 3) // 4

def source_packet(ranges):
    chunks = []
    for reference in ranges:
        path, first, last = reference.split(":")
        lines = (ROOT / path).read_text(encoding="utf-8-sig").splitlines()
        excerpt = "\n".join(f"{i}: {line}" for i, line in enumerate(lines[int(first)-1:int(last)], int(first)))
        chunks.append(f"{reference}\n{excerpt}\n")
    return "\n".join(chunks)

def main():
    shell = shutil.which("pwsh") or shutil.which("powershell")
    if not shell or not shutil.which("rg"):
        raise SystemExit("The benchmark requires PowerShell and ripgrep on PATH.")
    wrapper = [shell, "-NoProfile", "-File", str(ROOT / "scripts/graphify-safe.ps1")]
    roots = ["src", "tests", "scripts", "tsconfig.json", "package.json"]
    rows = []
    for question, command, pattern, ranges in CASES:
        if "--focused" in sys.argv[1:] and command[0] == "query":
            seed = command[1]
            if seed == "cross-patient wrong-owner isolation setup":
                seed = "phase3.test.mjs phase4.test.mjs phase5.test.mjs"
            if seed == "verify-build tsconfig package.json tgcloud":
                seed = "verify-build.mjs tsconfig.json package.json"
            command = ["query", seed, "--budget", "450"]
        files = sorted({reference.split(":")[0] for reference in ranges})
        source = source_packet(ranges)
        search = ["rg", "-n", "--max-count", "4", "-g", "!benchmark-graphify.py", "-e", pattern]
        exit_code, direct = run([*search, *roots])
        if exit_code not in (0, 1):
            raise SystemExit(direct)
        start = time.perf_counter()
        code, graph = run([*wrapper, *command])
        elapsed = (time.perf_counter() - start) * 1000
        normalized = graph.replace("\\", "/").lower()
        # Require project paths, not an exact-match symbol that could be ambiguous.
        missing = [file for file in files if file.lower() not in normalized]
        # Charge the same discovery fallback if the graph cannot orient the whole answer.
        fallback = direct if missing or code else ""
        baseline = estimate(direct + source)
        assisted = estimate(graph + fallback + source)
        rows.append(dict(question=question, command=command, baseline=baseline, graph=estimate(graph),
                         source=estimate(source), fallback=estimate(fallback), assisted=assisted,
                         reduction=round(100 * (baseline - assisted) / baseline, 1),
                         latency_ms=round(elapsed), missing=missing, exit_code=code,
                         files=files, graph_preview=graph.splitlines()[:4]))
    print(json.dumps(rows, indent=2, ensure_ascii=True))

if __name__ == "__main__":
    main()

