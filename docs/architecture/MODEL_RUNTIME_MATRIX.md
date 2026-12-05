# Model/runtime matrix

No model weights or inference adapter are in the repository. Candidates are not selections or install recommendations. Official source review access date: 2026-12-05. Provider adapters must expose capability, privacy eligibility, schema, timeout, bounded retry, circuit breaker, rate/cost limits, availability, verification and safe abstention. Never rotate providers to evade terms or silently substitute a general model for medical extraction.

| Intended role / claimed name | Official evidence | Terms/runtime/hardware | Status / fallback |
|---|---|---|---|
| Protected medical document extraction: MedGemma 2 E4B / 26B MoE | [Google model card](https://huggingface.co/google/medgemma-2-E4B-it) identifies E4B and 26B A4B variants | Gated access/terms; project language, OCR, hardware and clinical suitability not evaluated | Candidate only; no production selection |
| Independent verifier: Qwen3-4B or suitable Qwen-family model | Exact artifact, license and suitability not reviewed here | Must independently inspect source, missing fields, contradictions, unsupported claims and citations | PENDING EVALUATION; no verifier implemented |
| Controlled OCR: PaddleOCR-VL 1.5, PP-OCRv5 components | Exact artifacts, Bengali/Hindi/English performance and terms not reviewed here | Source-region references, field confidence, uncertainty and privacy required | PENDING EVALUATION |
| Embeddings: EmbeddingGemma family | [Google documentation](https://ai.google.dev/gemma/docs/embeddinggemma) describes family | Exact artifact/terms and EN/HI/BN retrieval benefit not evaluated | Candidate only; retain Python lexical baseline |
| General multilingual conversation: Qwen-family or other adapter | Artifact, license, language and deployment evidence pending | Never substitute for validated medical extraction | PENDING EVALUATION |
| Speech-to-text and text-to-speech | Separate capability/terms review pending; ElevenLabs optional TTS candidate | Check open alternatives, pronunciation, quotas and audio privacy | PENDING EVALUATION |
| Application orchestration: custom TypeScript, LangGraph.js, Mastra | Framework compatibility/licensing review pending | Prefer deterministic bounded flows; no framework mandatory | PENDING EVALUATION; Python ADK is legacy only |

Before selection, record artifact ID/hash, applicable terms, modality/languages, runtime, hardware and concurrency measurement, provider retention/training rules, cost, source evidence, and fallback. Independent model agreement is not clinical correctness. See [evidence ledger](../governance/RESEARCH_EVIDENCE_LEDGER.md).
