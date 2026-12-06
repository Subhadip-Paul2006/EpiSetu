# Retrieval and RAG architecture

**PROPOSED TypeScript design.** This design starts with a curated corpus and a reproducible lexical baseline. The preserved Python [retriever](../../episetu/rag/retriever.py) is a local FTS5 reference. Verify retrieval backend support independently of Telegram SQLite.

## Request and evidence flow

1. Authenticate the caller and check identity, consent, role, intent and purpose. The deterministic FSM records state and handles the independent urgent path.
2. For eligible education requests, retain the original query and optionally produce bounded variants. The router chooses an authorized lexical, dense, hybrid or graph route.
3. Filter approved corpus revisions by ACL, language/audience, and temporal validity **before candidate scoring**. BM25 and dense searches generate candidates. RRF combines rank positions. Recheck eligibility before retrieving parent sections or traversing graph edges.
4. Optionally rerank the authorized shortlist using an evaluated cross-encoder or ColBERT. MMR then selects diverse evidence. Recheck temporal scope and assemble exact spans.
5. Evaluate sufficiency. A bounded corrective retry can search approved sources again. Optional Self-RAG can suggest critique. If evidence clears the gate, constrained generation produces a draft with claim-to-span references.
6. An independent verifier checks each material claim against exact, eligible source spans. Deny or abstain on failed verification. Recheck policy before delivery and obtain revision-bound human approval where required. The FSM records the terminal outcome and safe audit metadata.

## Technique catalogue

### 1. Dense Embeddings

Semantic recall. Version embeddings and index separately. Compare same-script and cross-script recall. It receives ACL-eligible text and authorized query. It produces Vector candidates. It connects To RRF. On failure, Use BM25 if eligible. Evaluate using Recall@k and multilingual ablation.

### 2. BM25

Lexical recall for exact names and terms. Tune script tokenization, preserve exact terms and evaluate morphology. It receives Eligible postings and query tokens. It produces Lexical candidates. It connects To RRF or lexical-only route. On failure, Abstain if candidates inadequate. Evaluate using Term recall and EN/HI/BN stratification.

### 3. Hybrid Search

Combine complementary candidate pools. Run only enabled paths with common document IDs and a fixed candidate budget. It receives Authorized query variants. It produces Lexical and dense rankings. It connects To RRF. On failure, Use surviving approved lane if sufficient. Evaluate using Hybrid vs each lane by recall, cost and latency.

### 4. Reciprocal Rank Fusion (RRF)

Merge comparable rank positions. Sum 1/(k+rank) per eligible item. Tune k on development set. It receives Ranked eligible lists. It produces Fused ordering. It connects To expansion/rerank. On failure, Return verified surviving lane. Evaluate using Determinism, ablation and tie handling.

### 5. Metadata and ACL Filtering

Constrain source eligibility. Filter inside retrieval before scoring and recheck expansion and output. It receives Trusted scope, metadata and corpus policy. It produces Eligible subset. It connects Every index and cache. On failure, Deny on missing ACL. Evaluate using Leakage, revocation and stale-cache tests.

### 6. Structure-aware Chunking

Preserve meaningful sections. Keep headings, tables and clinical qualifiers with paragraphs. Track original coordinates. It receives Approved structured documents. It produces Versioned chunks and offsets. It connects To index and citation verifier. On failure, Quarantine unparseable content. Evaluate using Span round trips and qualifier retention.

### 7. Parent-child Retrieval

Recover supporting context. Retrieve specific chunks, expand to bounded sections in same revision. It receives Child hits and parent IDs. It produces Authorized context windows. It connects After fusion, before rerank. On failure, Keep child if context sufficient. Evaluate using Context gain and forbidden-parent tests.

### 8. Query Rewriting

Bridge wording and script variation. Keep original and preserve terms, negation, dates and language. Use optional approved runtime. It receives Authorized minimal query. It produces Bounded search variants. It connects Before retrieval router. On failure, Use original query. Evaluate using Semantic drift and identifier leakage.

### 9. Cross-Encoder Reranking

Rescore shortlisted query–passage pairs. Jointly encode query and passage. Compare against fused rank at fixed top-k. It receives Eligible candidate window. It produces Relevance scores. It connects Before MMR. On failure, Use fused ranks if evidence meets gates. Evaluate using nDCG, p95 latency and reranker ablation.

### 10. ColBERT

Test token-level late interaction. Precompute token vectors and use MaxSim scoring. Evaluate instead of or alongside a cross-encoder only when justified. It receives Query tokens and indexed passage tokens. It produces Late-interaction scores. It connects Optional shortlist or retrieval lane. On failure, Disable optional lane. Evaluate using Memory, ranking quality and p95 comparison.

### 11. Maximal Marginal Relevance (MMR)

Reduce redundant spans. Balance relevance against maximum similarity to selected items. Preserve qualifiers and conflict evidence. It receives Rescored eligible hits and similarity. It produces Diverse evidence shortlist. It connects Before evidence assembly. On failure, Use deterministic dedupe. Evaluate using Coverage, redundancy and conflict retention.

### 12. Adaptive RAG

Select the cheapest adequate route. Prefer lexical for exact terms. Use hybrid or graph only when corpus and evidence warrant it. It receives Intent, budget and deterministic sufficiency signals. It produces Approved retrieval route. It connects Controls candidate generation. On failure, Abstain if no authorized route. Evaluate using Routing errors, p95 and quality per route.

### 13. GraphRAG

Follow bounded corpus relationships. Traverse typed edges only within approved revisions and ACL. Use for multi-document questions. It receives Eligible entities and starting hits. It produces Provenanced linked spans. It connects Context expansion before rerank. On failure, Use ordinary retrieval. Evaluate using Link correctness, leakage and multi-hop gain.

### 14. Temporal/version-aware Retrieval

Apply edition and validity constraints. Filter first, recheck at expansion and response. Mark superseded sources and preserve disagreements. It receives Query as-of date and document lifecycle. It produces Valid revisions or explicit historical evidence. It connects Retrieval and verification. On failure, Abstain on expired or unresolved editions. Evaluate using Historical queries, supersession and stale-cache tests.

### 15. Corrective RAG

Repair inadequate retrieval within budget. Use bounded alternate query/router. Restrict to approved corpus and independent verifier. It receives Missing evidence or conflict signal. It produces One revised retrieval or abstention. It connects Between assembly and draft. On failure, Abstain after budget. Evaluate using Recovery rate and termination.

### 16. Self-RAG

Generate critique signals for comparison. Evaluate retrieval/critique signals in shadow mode. Independent verifier remains authoritative. It receives Constrained draft and retrieved evidence. It produces Advisory critique. It connects Optional draft feedback. On failure, Ignore critique on failure. Evaluate using False support, cost and measurable gain.

### 17. RAPTOR

Retrieve at multiple abstraction levels. Cluster and summarize offline. Resolve leaf spans before claiming support. The supplied catalogue repeated RAPTOR, consolidated here. It receives Approved chunks and derived summary tree. It produces Navigational summaries and leaf IDs. It connects Optional expansion. On failure, Return eligible leaves only. Evaluate using Summary fidelity and access inheritance.

### 18. Citation Verification and Abstention

Authorize supported claims. Separate verifier checks revision, offsets, scope and entailment. Unsupported claims are removed or abstained. Interprets supplied heading by its descriptive subheading. It receives Draft claims and exact source spans. It produces Per-claim support, conflict or abstention. It connects After generation, before safety and HITL. On failure, Abstain on failed verifier or material conflict. Evaluate using Claim-level precision, contradiction and refusal tests.

## Degraded paths

| Condition | Outcome |
|---|---|
| No evidence or expiry | Try one bounded corrective pass if allowed, then abstain. |
| Material conflict | Preserve both editions and scope, verify the conflict, and request human clarification or abstain. |
| Revocation or cross-patient request | Deny before evidence exposure and invalidate pending work. |
| Retrieval unavailable or circuit open | Use an independently authorized, adequate fallback lane or abstain. |
| Embedding unavailable | Fall back to authorized lexical retrieval if evidence is sufficient. |
| Queue timeout or stale job | Expire or reject. Reauthorize from a current request before retry. |
| Verifier unavailable or clarification absent | Withhold material claims or keep the action pending. |
| Duplicate job | Recover the prior outcome through the idempotency key. |

Candidate retrieval maximizes recall. Fusion merges ordinal scores, reranking makes a relevance judgment on a shortlist, and diversity reduces redundancy. ColBERT is late interaction over separately encoded token vectors, while a cross-encoder jointly encodes each pair. Compare each stage against its ablation before enabling it. Graphify is a developer code graph. GraphRAG here would operate on the approved evidence corpus. See [evidence architecture](DATA_AND_EVIDENCE_ARCHITECTURE.md).

