# Research evidence ledger

Online source access date: 2026-12-05. “Verified” supports only the narrow claim listed, not product suitability.

| ID | Claim | Source / date / exact support | Status / confidence / impact / review |
|---|---|---|---|
| E-ILAE-01 | ILAE updated seizure classification paper appeared in 2025 | [ILAE page](https://www.ilae.org/guidelines/definition-and-classification/updated-classification-of-epileptic-seizures-2025); first published 2025-04-23 | Verified / high / terminology only / recheck before corpus |
| E-NICE-01 | NG217 epilepsy guidance updated 2025-01-30 | [NICE NG217](https://www.nice.org.uk/guidance/NG217); page lists published 2022-04-27 and updated 2025-01-30; UK scope | Verified / high / jurisdiction caveat / recheck |
| E-CDSCO-01 | CDSCO MDSW guidance document 01/2026 exists | [CDSCO PDF](https://www.cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/Guidance-document-on-Medical-Device-Software-under-MDR-2017.pdf); circular 2026-07-21; not a product classification | Verified / high / counsel review / legal interpretation |
| E-EMB-01 | Google documents EmbeddingGemma 2 weights under Apache 2.0 | [Google AI Developers](https://ai.google.dev/gemma/docs/embeddinggemma); family-level support, not exact project artifact/runtime | Partially verified / medium / candidate only / verify hash, terms, runtime |
| E-GEM-01 | “Gemma 4 E4B” exact checkpoint and language suitability | Exact official artifact/runtime not verified | Unverified / low / no support claim / research audit |
| E-MED-01 | MedGemma 2 E4B and 26B A4B model artifacts exist | [Google model card](https://huggingface.co/google/medgemma-2-E4B-it), accessed 2026-12-05; gated access, terms and suitability require review | Partially verified / medium / candidate only / model audit |
| E-ADK-01 | Historical Google ADK 2.0 target | `requirements.txt` is not implementation evidence; TypeScript orchestration target supersedes this candidate | SUPERSEDED as application mandate / no adapter selected / architecture owner |
| E-FHIR-01 | Current Bundle is ABDM conformant | Code emits generic `collection`; no profile validation | Contradicted as implementation claim / high / no exchange claim / validator required |
| E-LIC-01 | Repository has open-source license grant | No LICENSE in tracked tree | Contradicted / high / no license grant / maintainer decision |
| E-HW-01 | Candidate models run on supported hardware | No artifact/runtime/benchmark/target device | Unverified / low / hardware discovery |
| E-BENCH-01 | Project has benchmark or language parity results | No tests/metrics/results in repository | Contradicted / high / no performance claims |
| E-COST-01 | Cloud price/free tier established | Not researched; no deployment choice | Unverified / low / check before deployment |
| E-REG-02 | Prototype is exempt from device regulation | Not decided by docs/disclaimer | Unverified / low / no exemption claim / counsel |
| E-GEMIND-01 | Current GEMIND edition and rights are known | Canonical version/permissions not verified | Unverified / low / do not ingest / research owner |
| E-TG-01 | Telegram Serverless deploy layout and SDK include JS handlers, Mini App endpoints, SQLite-backed DB, outbound HTTP and file helpers | [Telegram Serverless guide](https://core.telegram.org/bots/serverless/), accessed 2026-12-05, Projects/modules, Database and SDK sections | Verified for documented platform surface / high / runtime prototype required / architecture owner |
| E-TG-02 | Native cron, quotas, encryption, retention, FTS5/vector and arbitrary external callbacks meet project needs | [Telegram Serverless guide](https://core.telegram.org/bots/serverless/), accessed 2026-12-05; cited page does not establish project needs | Unverified / high impact / block hosting lock / architecture and privacy owners |
| E-TG-03 | Telegram bot chats are suitable as a permanent clinical store | [Bot API](https://core.telegram.org/bots/api), accessed 2026-12-05; API is a messaging interface, not evidence of clinical-record controls | Unverified / high impact / prohibit assumption / privacy owner |
| E-QWEN-01 | Qwen3-4B is suitable independent verifier | Artifact, terms and project validation not reviewed | Unverified / high impact / no selection / model audit |
| E-OCR-01 | PaddleOCR-VL 1.5 and PP-OCRv5 meet EN/HI/BN prescription needs | Exact artifact, terms, source-region and language evidence not reviewed | Unverified / high impact / no selection / OCR audit |
| E-ORCH-01 | Custom TypeScript, LangGraph.js or Mastra fits Telegram V8 | No compatibility/footprint prototype or licensing comparison run | Unverified / medium / no framework selection / architecture owner |
| E-VOICE-01 | STT/TTS or ElevenLabs meets voice, privacy and cost needs | No artifact, terms, quota or pronunciation review | Unverified / medium / no voice selection / product owner |

See [source register](../clinical/GUIDELINE_SOURCE_REGISTER.md) and [model matrix](../architecture/MODEL_RUNTIME_MATRIX.md).
