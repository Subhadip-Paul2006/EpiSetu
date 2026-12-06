# Graphify context benchmark

Run on 2026-12-06 with graphifyy 0.9.84, Python 3.13.15 and Windows PowerShell tooling at EpiSetu commit `41eda7333d232a0e71a4f0c36116108ec7263665`, plus the local developer tooling changes.

## Index and native benchmark

The initial code-only build took 30.48 seconds, including cold startup and cache population. A later forced AST rebuild took 5.85 seconds. A no-change manual update took 5.40 seconds. The final graph was 401,741 bytes with 407 nodes, 696 edges and 22 communities. There were 683 extracted and 13 inferred edges. Observed source formats include TypeScript, JavaScript, Python, JSON and a PowerShell file entry. The PowerShell wrapper yielded no symbols and Telegram JSONC was unclassified. No parse failure was reported separately from those coverage gaps.

The graph includes the Telegram handlers, onboarding, local security/PII/egress/operation policy, medication/time/reminder simulation, prescription workflow, journal, synthetic revision stores, all five test files, TypeScript build configuration, and Python reference. AST imports and calls locate relationships. A call edge alone cannot prove its preconditions. All generated files remain local.

The native benchmark estimated a naive full-corpus context of ~27,133 tokens (20,350 words) and a mean graph query of ~1,645 tokens, or **16.5×**. Its two samples were the main entry point (12.9×) and the connection between the data layer and API (22.8×). This benchmark estimates retrieval context against the full corpus. It neither checks answer quality nor counts source verification or Codex account usage.

## Reproducible EpiSetu comparison

From the repository root with a current local graph:

```powershell
.\scripts\graphify-safe.ps1 benchmark
python scripts/benchmark-graphify.py
python scripts/benchmark-graphify.py --focused
```

The [runner](../../scripts/benchmark-graphify.py) fixes the ten questions, scoped `rg` patterns, and exact decisive source ranges. The baseline reads the search result and those excerpts. The assisted path reads the graph response and the same source excerpts. If the response omits a required source path, the full scoped search is charged as fallback. The focused pass uses a 450 budget and exact file seeds for test and build questions. Both use ceiling of Unicode code points divided by four for estimated context tokens. Latency includes a separate PowerShell and Graphify process per operation. Neither path uses a model or measures actual billing.

| Profile | Baseline | Graph output | Source verification | Fallback | Assisted total | Context reduction |
|---|---:|---:|---:|---:|---:|---:|
| Default | 13,610 | 9,661 | 9,544 | 1,417 | 20,617 | −51.5% |
| Focused | 13,610 | 3,946 | 9,544 | 925 | 14,410 | −5.9% |

| Focused question | Baseline | Graph | Source | Fallback | Total | Reduction | ms | Retrieval gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| 1. How does consent protect journal operations? | 1481 | 464 | 923 | 0 | 1387 | 6.3% | 1977 | All required paths surfaced |
| 2. How does prescription processing hand off a Phase 3 draft? | 1178 | 26 | 982 | 197 | 1204 | -2.2% | 2110 | `src/lib/medication/service.ts`, `src/lib/prescription/service.ts` |
| 3. Which permissions and attestations protect medication confirmation? | 1167 | 471 | 755 | 0 | 1226 | -5.1% | 2020 | All required paths surfaced |
| 4. How are stale journal writes rejected? | 1292 | 453 | 608 | 0 | 1060 | 18% | 2153 | All required paths surfaced |
| 5. Which components govern reminder creation? | 1488 | 446 | 1032 | 0 | 1477 | 0.7% | 2344 | All required paths surfaced |
| 6. How are prescription source-region claims validated? | 1523 | 468 | 1304 | 0 | 1772 | -16.3% | 1924 | All required paths surfaced |
| 7. Which tests cover wrong-patient access? | 1586 | 451 | 1202 | 0 | 1653 | -4.2% | 2117 | All required paths surfaced |
| 8. How does the PII gateway connect to protected operations? | 1315 | 465 | 993 | 0 | 1458 | -10.9% | 1836 | All required paths surfaced |
| 9. What depends on shared medication authorization? | 1832 | 224 | 1105 | 728 | 2056 | -12.2% | 2028 | `src/lib/security/local-boundary.ts` |
| 10. How is Telegram-facing JavaScript built? | 748 | 478 | 640 | 0 | 1117 | -49.3% | 2018 | All required paths surfaced |

## Quality findings

- Consent and PII answers require the real call chain from journal service through the synthetic gate and local boundary to the consent and PII checks. The focused graph surfaced the relevant files.
- The prescription-to-medication path returned one extracted call. The terse path omits source filenames and cannot establish sealing, replay or attestation rules. The benchmark charged source search.
- Medication confirmation requires the operation permission plus reviewed status and trusted revision attestation. Schedule creation requires a separate exact occurrence and wall-time validation. Journal revisions use request version checks and CAS. These are verified in the named source excerpts.
- The prescription evidence check compares the extracted value to an exact source substring and verifies region references. The graph identifies validators but the source establishes rejection behavior.
- Broad terms missed wrong-patient tests and the build verifier. Exact file seeds recovered both. Some broad results seeded unrelated symbols and hit the budget. The source tests cover cross-patient denial and isolated stores, and the build config and verifier establish the emitted Telegram module boundary.
- Reverse impact located medication, prescription and journal callers of `evaluateLocal`. The output omits the seed's own policy file path, so the benchmark charged fallback. Edges still require source confirmation.

All ten answers remain supportable after source verification and fallback. Default graph orientation missed a required path in four cases. The focused pass missed paths in two, and its total context still exceeded scoped search. Use Graphify for orientation or explicit path/impact questions. Use targeted `rg` when the answer depends on known configuration, test names or a small set of files. [Tooling and maintenance](../architecture/GRAPHIFY_DEVELOPER_TOOLING.md)

