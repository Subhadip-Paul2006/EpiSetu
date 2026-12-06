# Phase 4 local implementation

## Phase 4.5 closeout

**PASS WITH CONDITIONS.** The audit traced bounded BMP intake, source evidence, clarification, Phase 3 draft handoff, and separate instruction and occurrence attestations. It added coverage for malformed BMP offsets, pixel clearing, wrong-patient or wrong-candidate clarification, access denial, mid-flight consent withdrawal, and audit failure. Draft permission is now checked before sealing and at the sealing write. Stored OCR and clarified text are reinspected on access. Queue writes require a current occurrence attestation. `NO_SPECIFIED_RELATIONSHIP` records the absence of a food instruction.

The [labelled fixture evaluation](../evaluation/PHASE_4_5_OCR_EVALUATION.md) passed four cases with 19 field-to-region mappings and one clarification-required case. Real OCR, extraction and verifier inference remain pending. Pattern-based inspection remains limited and cross-store consistency requires production vault design.

**PASS WITH CONDITIONS.** The milestone regression suite passed 41 tests, including all 35 baseline tests. The service is independently callable and uses fixture-backed OCR, extraction and verification. It accepts canonical uncompressed 24-bit BMP files only, with a 2 MiB and 1024 × 1024 limit, then strips headers and padding before local processing. PDF, PNG and JPEG processing are deferred. The owned pixel buffer is cleared after OCR success or failure. The upload caller remains responsible for its own buffer.

OCR evidence retains region IDs, bounding boxes, language, confidence and provider versions. Exact substrings support extracted fields. The fixture verifier checks labels and conflicting regions independently. Missing, uncertain and disputed fields remain visible. Consent, adult authorization and safe audit checks precede adapters and writes. A privacy finding blocks processing while preserving the original wording of accepted text. External egress remains denied.

Patient review can flag fields for correction. Incomplete, disputed and ambiguous candidates require trusted synthetic clinician clarification tied to the reviewed revision. A sealed candidate can be retried against an independent Phase 3 draft store. Phase 3 still requires patient review and separately resolved instruction attestation to confirm the record. Scheduling still needs a separately attested occurrence. The synthetic repositories and workflow were exercised locally.

## Candidate evaluation

- PaddleOCR-VL and PP-OCRv5 are candidate OCR components. PaddleOCR documents an Apache-2.0 project licence and a Hindi/English Devanagari recognizer. Verify the specific checkpoint and Bengali pipeline before selection. [PaddleOCR-VL](https://www.paddleocr.ai/main/en/version3.x/algorithm/PaddleOCR-VL/PaddleOCR-VL.html) · [PP-OCRv5](https://www.paddleocr.ai/latest/en/version3.x/algorithm/PP-OCRv5/PP-OCRv5_multi_languages.html) · [Repository licence](https://github.com/PaddlePaddle/PaddleOCR/blob/main/LICENSE)
- MedGemma 2 is an extraction candidate under Google's Health AI Developer Foundations terms. The proposed adapter would receive inspected OCR region text. [Model card](https://developers.google.com/health-ai-developer-foundations/medgemma/model-card)
- Qwen3-4B is a text verification candidate with an Apache-2.0 model card. The adapter needs the underlying OCR evidence for comparison. [Model card](https://huggingface.co/Qwen/Qwen3-4B)

Candidate selection, exact checkpoint and deployment terms, compute, commercial use and retention review remain open. Tesseract was unavailable on PATH and no real OCR worker or model runtime was configured. No OCR or model accuracy was measured. A future labelled evaluation should cover printed and handwritten material, English/Hindi/Bengali and mixed scripts, medicine-like names, strength, decimals, abbreviations and layouts, with per-stratum error and abstention rates. Telegram cloud validation remains pending while access is waitlisted. Real-patient release remains blocked.

