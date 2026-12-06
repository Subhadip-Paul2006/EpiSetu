# Phase 4.5 prescription OCR evaluation

## Fixture regression

Run `npm run build`, then `node scripts/evaluate-ocr-fixtures.mjs`. The same assertions run in `tests/phase4.test.mjs`. Node 22.23.2 and TypeScript 5.9.3 were used.

The [synthetic-layout-v1 manifest](../../eval/ocr/manifest-v1.json) specifies expected text, field labels and region indices for English, Hindi, Bengali and mixed-script samples in one- and two-column layouts. The runner generates deterministic 24-bit BMP region marks in memory. They encode layout and sample identity and contain no rendered glyphs. Values include fictional names, mock units, decimals and abbreviations. The mixed case includes partial OCR, a low-confidence decimal, conflicting strength values and missing timing.

| Fixture outcome | Executed result |
|---|---|
| Sample evidence and exact source alignment | 4 of 4 passed, with 19 expected field-to-region mappings |
| Review disposition | 3 reviewed, 1 required clarification |
| Altered bitmap rejected | 4 of 4 |
| Runtime and model accuracy | Pending actual OCR |

## Actual OCR

No Tesseract or PaddleOCR executable was available on PATH, the standard Windows Tesseract install locations yielded no executable, and the project had no approved OCR runtime or checkpoint configured. No actual OCR was run. Engine version, checkpoint hash, character error rate, field accuracy, missing/wrong-region rate and inference abstention rate therefore remain unmeasured.

The existing `OcrProvider` accepts bounded canonical pixels and returns validated region evidence. That contract can represent a real engine's output. The active workflow requires `synthetic-local`. A separately approved local engine would need its own runtime mode, artifact verification, resource limits and process-level deadline/termination, then a dataset of rendered or scanned labelled synthetic text. Current synthetic fixtures exercise the service contract. External egress remains denied and MedGemma, Qwen and PaddleOCR remain candidates.

