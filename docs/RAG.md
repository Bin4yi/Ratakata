# The export coach RAG — how it works and how to rebuild it

The **Learn** step's coach is a small **retrieval-augmented generation (RAG)** system written for this project. It uses **no RAG framework and no database**: the knowledge base is a folder of Markdown files, and the search index is **one JSON file**.

| Part | What we use | Where |
|---|---|---|
| Knowledge base | 14 Markdown files written from official Sri Lankan pages, each with its source URL | `lib/data/knowledge/*.md` |
| Translations | Each passage translated once into Sinhala and Tamil (Gemini when `GEMINI_API_KEY` is set; the existing cache was made with the Meta API and OpenAI) and cached | `data/knowledge-translations.json` |
| "Vector store" | A JSON file with all passages, their si/ta text and (when available) embeddings | `data/knowledge-index.json` |
| Embeddings | **Gemini `gemini-embedding-001`** (768 dims; `RETRIEVAL_DOCUMENT` for passages, `RETRIEVAL_QUERY` for questions). OpenAI `text-embedding-3-small` if only that key is set. Without either, keyword search | `lib/ai/embeddings.ts` |
| Retrieval | Cosine similarity over embeddings, **or** keyword search when there are no embeddings | `lib/data/knowledge.ts` |
| Generation | Gemini `gemini-3.8-flash` (backup `gemini-3.5-flash`, then Meta, then OpenAI, then demo) through the AI router | `lib/services/coach.ts`, `lib/ai/prompts/coach.ts` |
| Answer checks | zod schema; every citation must be one of the retrieved passage ids | `lib/ai/schemas.ts`, `lib/services/coach.ts` |

**Why no database?** With about 50 passages, the whole index is around 1 MB. Loading a JSON file is instant, works offline, ships inside the Docker image, and needs nothing installed. A vector database (pgvector, Chroma, Pinecone…) becomes worth it at thousands of passages — see "Scaling up" below. The app's SQLite/PostgreSQL database (Prisma) stores users, products and approvals, **not** the knowledge base.

---

## How a question is answered

```mermaid
flowchart LR
  Q["Maker asks in si / ta / en"] --> R{"Index has embeddings<br/>and OpenAI key?"}
  R -- yes --> E["Embed the question<br/>(text-embedding-3-small)"] --> C["Cosine similarity vs en, si, ta<br/>vectors of every passage (take max)"]
  R -- no --> K["Keyword search<br/>(en + si + ta text, synonyms,<br/>heading weight, topic hints)"]
  C --> T["Top 5 passages"]
  K --> T
  T --> P["Prompt: answer ONLY from these passages,<br/>cite their ids, or say 'I don't know, ask the EDB'"]
  P --> M["Gemini gemini-3.8-flash → JSON"]
  M --> V["zod check: citations ⊆ retrieved ids"]
  V --> U["Answer + source chips in the app"]
```

1. **Retrieve** (`retrieve()` in `lib/data/knowledge.ts`)
   - **Embeddings mode** (OpenAI key with credits and an index built with vectors): the question is embedded and compared with three vectors per passage (English, Sinhala, Tamil). The best of the three is the passage's score. This is why a Sinhala question finds an English source: it matches the Sinhala translation of that passage.
   - **Keyword mode** (no embeddings — the current state): the question and every passage (all three languages) are split into words. Score = shared words ÷ question words. Words in the passage's heading count double. Everyday words are expanded to the official terms (`inspect → examination`, `money → payment`, `box → carton`). Topic hints add +0.5 when the question is clearly about registration, packaging, payment, post/parcels, shipping, pricing or crafts.
2. **Augment**: the top 5 passages go into the prompt with their ids, e.g. `[id: edb-payment-methods#1]`. Passages from files marked `placeholder: true` are labelled "PLACEHOLDER, NOT VERIFIED" and the model is told never to answer from them.
3. **Generate**: the model must return JSON `{answer, citations, unknown}` in the maker's language. If the passages don't contain the answer it must say "I don't know, please ask the EDB".
4. **Check**: zod rejects an answer that cites an id it was not given (one "fix your JSON" retry, then the next provider).
5. **Show**: each citation becomes a chip linking to the official page; "Team has not verified this source yet" shows until a file has `verified_by_team: true`.

**Offline**: a tiny answer pack for the quick questions (`data/demo/coach-offline.json`, built by `scripts/make-offline-coach.ts`) answers on the phone with no network.

**Demo Mode** (no keys): the best keyword passage is shown as the answer (extractive), with its source.

---

## Reproduce / rebuild the RAG (step by step)

Prerequisites: the project is installed (`npm install`) and `.env` has `GEMINI_API_KEY` (translations, embeddings and answers). Without it the build falls back to the Meta API for translations and keyword search.

### 1. Add or edit knowledge

Create `lib/data/knowledge/<short-name>.md`. One official page per file:

```markdown
---
title: "Getting paid from abroad"
source_url: https://www.srilankabusiness.com/exporters/guide/exporters-frequently-asked-questions.html
source_name: "Sri Lanka Export Development Board — Exporters FAQ (payment)"
retrieved_date: 2026-12-01
verified_by_team: false
topic: payment
placeholder: false
---

# Getting paid from abroad

## Payment methods for exports
Short, simple sentences taken from the official page…

## Protect your payment
…
```

Rules:
- **Only facts from the page in `source_url`.** No guesses about fees, laws or dates. If you can't find an official source, write a file with `placeholder: true` and a `TODO:` line — the coach will then say "I don't know" for that topic instead of inventing.
- Each `## heading` becomes **one passage** (chunk). Keep a passage to one idea, 3–8 sentences. The heading should name the topic in plain words (it counts double in keyword search).
- `topic` is one of: `registration`, `packaging`, `payment`, `post`, `shipping`, `pricing`, `quality`, `labelling`.
- After a teammate checks the file against the official page, set `verified_by_team: true`.

### 2. Rebuild the index

```powershell
npm run knowledge:build
```

What it does (`scripts/build-knowledge.ts`):
1. Splits every Markdown file into passages at each `## heading` (ids like `edb-payment-methods#1`).
2. Translates **new or changed** passages into Sinhala and Tamil with Gemini (cached by a hash of the text in `data/knowledge-translations.json`, so unchanged passages are never re-translated or re-paid).
3. Tries OpenAI embeddings for the en/si/ta text of every passage. If that fails (no key or no credits) it writes a keyword-search index instead and says so.
4. Writes `data/knowledge-index.json`.

Then rebuild the offline answer pack:

```powershell
npx tsx scripts/make-offline-coach.ts
```

### 3. Test it

```powershell
npx tsx scripts/try-coach.ts                                   # 7 sample questions in si/ta/en, live AI
npx tsx scripts/try-coach.ts si "විදේශයෙන් මුදල් ලැබෙන්නේ කොහොමද?"   # one question
npx tsx scripts/try-retrieval.ts                               # retrieval scores only (embeddings mode)
npm test                                                       # includes coach tests in Demo Mode
npx tsx scripts/eval/run-all.ts --only=coach                    # 32-question evaluation → docs/EVALUATION.md
```

Each `try-coach` line prints the answer, the cited passage ids, the model that answered and the retrieval mode (`embeddings` or `keywords`). In the app: Learn → ask; turn on Settings → *Show AI details* to see the provider.

If a question gets the wrong passage in keyword mode, add the missing everyday word to `SYNONYMS` or a pattern to `TOPIC_HINTS` in `lib/data/knowledge.ts`, then rerun `try-coach`. If it should be answerable but says "I don't know", the fact is probably not in any file yet — add it (step 1).

### 4. Commit

Commit the Markdown file(s), `data/knowledge-index.json`, `data/knowledge-translations.json` and `data/demo/coach-offline.json`. The Docker image copies `data/` and `lib/data/knowledge/`, so a redeploy picks the new index up.

### 5. Turn on embeddings later (better search)

When the OpenAI account has credits again, run `npm run knowledge:build`. The index will include vectors (`"model": "text-embedding-3-small"`) and the coach switches to embeddings automatically; keyword search remains the fallback.

---

## Scaling up (when the knowledge base grows)

| Size | Recommended |
|---|---|
| < 500 passages | Keep the JSON index (what we have) |
| 500 – 50,000 | PostgreSQL + **pgvector** on Cloud SQL (we already use Prisma/PostgreSQL in production), or SQLite + `sqlite-vec` |
| Larger / many languages | A managed vector store (e.g. Vertex AI Vector Search) and a hybrid keyword + vector search |

Only `chunkKnowledge()`, `loadIndex()` and `retrieve()` in `lib/data/knowledge.ts` would change; the prompt, the router and the UI stay the same.
