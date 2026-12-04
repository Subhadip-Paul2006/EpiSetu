# Research evidence ledger

Online source access date: 2026-12-05. “Verified” supports only the narrow claim listed, not product suitability.

| ID | Claim | Source / date / exact support | Status / confidence / impact / review |
|---|---|---|---|
| E-ILAE-01 | ILAE updated seizure classification paper appeared in 2025 | [ILAE page](https://www.ilae.org/guidelines/definition-and-classification/updated-classification-of-epileptic-seizures-2025); first published 2025-04-23 | Verified / high / terminology only / recheck before corpus |
| E-NICE-01 | NG217 epilepsy guidance updated 2025-01-30 | [NICE NG217](https://www.nice.org.uk/guidance/NG217); page lists published 2022-04-27 and updated 2025-01-30; UK scope | Verified / high / jurisdiction caveat / recheck |
| E-CDSCO-01 | CDSCO MDSW guidance document 01/2026 exists | [CDSCO PDF](https://www.cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/Guidance-document-on-Medical-Device-Software-under-MDR-2017.pdf); circular 2026-07-21; not a product classification | Verified / high / counsel review / legal interpretation |
| E-EMB-01 | Google documents EmbeddingGemma 2 weights under Apache 2.0 | [Google AI Developers](https://ai.google.dev/gemma/docs/embeddinggemma); family-level support, not exact project artifact/runtime | Partially verified / medium / candidate only / verify hash, terms, runtime |
| E-GEM-01 | “Gemma 4 E4B” exact checkpoint and language suitability | Exact official artifact/runtime not verified | Unverified / low / no support claim / research audit |
| E-MED-01 | “MedGemma 2 E4B” exact checkpoint and terms | Exact official artifact not verified | Unverified / low / no install / research audit |
| E-ADK-01 | Google ADK 2.0 is supported target | Exact official Python release not verified; requirements are not proof | Unverified / low / wrapper only / verify before adapter |
| E-FHIR-01 | Current Bundle is ABDM conformant | Code emits generic `collection`; no profile validation | Contradicted as implementation claim / high / no exchange claim / validator required |
| E-LIC-01 | Repository has open-source license grant | No LICENSE in tracked tree | Contradicted / high / no license grant / maintainer decision |
| E-HW-01 | Candidate models run on supported hardware | No artifact/runtime/benchmark/target device | Unverified / low / hardware discovery |
| E-BENCH-01 | Project has benchmark or language parity results | No tests/metrics/results in repository | Contradicted / high / no performance claims |
| E-COST-01 | Cloud price/free tier established | Not researched; no deployment choice | Unverified / low / check before deployment |
| E-REG-02 | Prototype is exempt from device regulation | Not decided by docs/disclaimer | Unverified / low / no exemption claim / counsel |
| E-GEMIND-01 | Current GEMIND edition and rights are known | Canonical version/permissions not verified | Unverified / low / do not ingest / research owner |

See [source register](../clinical/GUIDELINE_SOURCE_REGISTER.md) and [model matrix](../architecture/MODEL_RUNTIME_MATRIX.md).
