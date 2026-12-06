# EpiSetu

EpiSetu (Epilepsy Setu / Epilepsy Bridge) is a proposed English, Hindi, and Bengali, voice-enabled epilepsy journaling and patient-support research platform for people living with epilepsy, people with a prior diagnosis or clinician-confirmed remission, caregivers, and clinicians reviewing patient-generated summaries. The intended primary interface is a Telegram bot. It is not a neurologist replacement, emergency triage service, treatment decision system, or validated medical product.

**Implementation status:** Local synthetic TypeScript onboarding, access and privacy policy, medication and reminder simulation, fixture-backed prescriptions, and journals are implemented through Phase 5. Telegram cloud, real OCR/model inference, durable storage and scheduling remain pending. Start with the [architecture index](docs/architecture/README.md).

The build emits reproducible, ignored JavaScript modules in `tgcloud/`; TypeScript source lives in `src/`. Use `npm ci` and `npm run check` for local validation. Telegram Serverless remains a hosting candidate pending cloud feasibility and privacy review. See [product](docs/product/PRODUCT_BRIEF.md), [roadmap](docs/product/ROADMAP.md), [migration decision](docs/adr/ADR-0006-TELEGRAM-TYPESCRIPT-MIGRATION.md), [privacy](docs/security/PRIVACY_AND_THREAT_MODEL.md), and [local development](docs/operations/LOCAL_DEVELOPMENT.md).

Development uses synthetic or approved public data only. No repository license grant is present; public visibility does not grant reuse rights.
