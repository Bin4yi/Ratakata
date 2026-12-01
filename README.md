# Ratakata · රටකට · ரடகட

**An AI export partner that takes a rural Sri Lankan maker from "What can I sell abroad?" to a real, safe sale — in Sinhala, Tamil and English.**

*The AI prepares, the human approves.* Nothing is published, sent or saved as final without one tap from the maker.

## ▶ Demo video

[![Watch the Ratakata demo on YouTube](https://img.youtube.com/vi/UiGjLHCsY24/maxresdefault.jpg)](https://youtu.be/UiGjLHCsY24)

**[Watch the 2-minute demo on YouTube →](https://youtu.be/UiGjLHCsY24)** The video's source (Remotion) is in [demo-video/](demo-video/README.md).

<p>
  <img src="docs/screenshots/home.png" width="180" alt="Home in Sinhala">
  <img src="docs/screenshots/discover.png" width="180" alt="Discover: 3 product ideas">
  <img src="docs/screenshots/market.png" width="180" alt="Market: world demand chart">
  <img src="docs/screenshots/sell.png" width="180" alt="Sell: fair price calculator">
  <img src="docs/screenshots/home-dark.png" width="180" alt="Home in dark theme">
</p>

## Meet Wali

<img src="public/assets/wali/wave.gif" width="140" alt="Wali the Sri Lanka junglefowl waving"> 

Wali is a round, friendly **Sri Lanka junglefowl** (the national bird) whose wing carries a liyawela vine that turns into glowing circuit lines — tradition becoming technology. Wali waves on Home, thinks while the AI works, celebrates approvals and raises a shield on scam messages.

<p>
  <img src="public/assets/wali/explore.png" width="80" alt="explore">
  <img src="public/assets/wali/learn.png" width="80" alt="learn">
  <img src="public/assets/wali/market.png" width="80" alt="market">
  <img src="public/assets/wali/ship.png" width="80" alt="ship">
  <img src="public/assets/wali/thinking.png" width="80" alt="thinking">
  <img src="public/assets/wali/celebrate.png" width="80" alt="celebrate">
  <img src="public/assets/wali/warning.png" width="80" alt="warning">
  <img src="public/assets/wali/sleep.png" width="80" alt="sleep">
</p>

Every mood, still and animated: `/en/settings/wali` in the app. Transparent animated WebP in the UI (each < 150 KB), GIF for social sharing, still PNG for reduced motion and Data Saver.

## Features by step

| Step | What the maker gets |
|---|---|
| **1 · Find the right product** | Photos of nearby materials → AI lists the materials → 3 product ideas chosen from 47 curated craft products, each with **UN Comtrade** demand growth (2020–2024), top buyer countries, rough cost, USD price range, difficulty and time to first sale. |
| **2 · Learn to export** | A coach that answers **only** from official Sri Lankan sources (Sri Lanka Customs, EDB) with a source chip on every answer, or says "I don't know, please ask the EDB". Export checklist (quality → payment). |
| **3 · Research and market** | World import chart, top buyers with flags, best months to sell per country, an English listing (title, description, 13 tags, maker story) shown beside a translation, posters and **animated posts** made from the maker's real photo, a public maker page with QR code. |
| **4 · Sell safely** | Fair USD price calculator (plain maths), buyer-message translation and a drafted reply the maker approves, and a **scam warning** (rules + AI). |
| **Approvals** | One inbox for every AI draft: approve, edit or reject, with history. |
| **Co-op officer mode** | Officers see each maker's progress through the 4 steps. |

Works on low-end Android phones: mobile first (360 px), installable PWA, offline app shell, Data Saver, photos compressed on the phone, Sinhala default.

## Architecture

The phone saves everything first and syncs through an outbox. The server runs on Google Cloud Run, and every model call goes through one AI router: Google Gemini first, other providers only on failure.

![Ratakata architecture: phone, Cloud Run API, AI router, Google Gemini](docs/diagrams/architecture.png)

The router only returns JSON that passes a zod schema. If a provider fails, it tries the next one, and demo fixtures are the last fallback, so the app always has an answer.

![AI router flowchart: next provider, call, validate, fix-your-JSON turn, demo fixtures](docs/diagrams/ai-router.png)

The Learn coach answers only from official Sri Lankan sources, which are indexed once in English, Sinhala and Tamil. The committed index is keyword-only. Run `npm run knowledge:build` with a `GEMINI_API_KEY` to add Gemini vectors; keyword search remains the backup.

![Export coach RAG: knowledge files to a trilingual index, question to retrieved passages to a grounded Gemini answer](docs/diagrams/rag-coach.png)

The diagrams are drawn in the [diagram-design](https://github.com/cathrynlavery/diagram-design) style; their sources are in [docs/diagrams/](docs/diagrams/). Rebuild them with `node scripts/diagrams/build.mjs` and `node scripts/diagrams/export.mjs`. Layer-by-layer details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Quick start (Windows PowerShell)

```powershell
git clone <your-repo-url> ratakata
cd ratakata
npm install
Copy-Item .env.example .env      # add GEMINI_API_KEY (optional: works without it in Demo Mode)
npm run setup                    # creates the SQLite database
npm run db:seed                  # demo officer Nimal / PIN 1234 and 3 demo makers
npm run dev                      # http://localhost:3000
```

Command Prompt: use `copy .env.example .env` instead of `Copy-Item`.

Then open **Settings → Load Kamala's demo story** to fill every step with the demo.

## How to test (team)

Full guide with a step-by-step checklist: **[docs/TESTING.md](docs/TESTING.md)**.

| I want to… | Do this |
|---|---|
| See the app with **no keys, no cost** | `.env`: `DEMO_MODE=true` → `npm run dev` → http://localhost:3000 → Settings → *Load Kamala's demo story* |
| Test the **real AI (live)** | `.env`: `GEMINI_API_KEY=…`, `DEMO_MODE=false` → `npm run dev` → check http://localhost:3000/api/health says `demoMode: false` → Settings → turn on *Show AI details* to see **which model answered** |
| Check every AI task from the terminal | `npm run smoke -- --full` (each line should say `✓ … gemini`) |
| Prove the fallback | `$env:AI_FORCE_FAIL="gemini"; npm run dev` → answers now come from **gemini-backup** |
| Test on **my phone** | Same Wi-Fi: `npm run dev -- -H 0.0.0.0`, open `http://<your PC's IPv4>:3000` on the phone (`ipconfig` shows the IP). For install/offline use USB + `chrome://inspect` port forwarding — see the guide. |
| Run the **automated tests** (free) | `npm test` (unit) · `npm run test:e2e` (Playwright on 6 phone/tablet/desktop sizes) |
| Watch the e2e tests as a **video** | See *Automated tests* in [docs/TESTING.md](docs/TESTING.md) → `docs/e2e-video/ratakata-e2e-tests.mp4` |

Sample buyer messages for the scam check, the demo officer login (**Nimal / 1234**) and troubleshooting are in the guide.

## Environment variables

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY`, `GEMINI_MODEL` | **Google Gemini API (primary AI)**: vision, coach, listings, scam check. Default model `gemini-3.8-flash`. Get a key at https://aistudio.google.com/apikey |
| `GEMINI_FALLBACK_MODEL` | Second Gemini model tried when the primary fails (`gemini-3.5-flash`; `none` disables it). |
| `GEMINI_EMBED_MODEL` | Embeddings for the export coach RAG (`gemini-embedding-001`). |
| `GEMINI_THINKING_LEVEL` | Optional Gemini thinking level (e.g. `low`); empty = model default. |
| `META_API_KEY`, `META_API_BASE_URL`, `META_MODEL` | Meta Model API (fallback). Default model `muse-spark-1.3`. |
| `META_REASONING_EFFORT` | Default reasoning effort for Meta (`low`); tasks override it. |
| `OPENAI_API_KEY`, `OPENAI_TEXT_MODEL` | Fallback AI (`gpt-5-nano`), embeddings, image generation, tutorial voice. |
| `OPENAI_EMBED_MODEL` | Coach embeddings (`text-embedding-3-small`). |
| `OPENAI_IMAGE_MODEL`, `ASSET_BUDGET_USD` | Asset generation model and the hard budget ($1.50). |
| `AI_PROVIDER_ORDER` | `gemini,gemini-backup,meta,meta-backup,openai` by default; providers without a key are skipped. Demo fixtures are always the last fallback. |
| `META_FALLBACK_MODEL` | Second Meta model tried when Meta fails (`muse-spark-1.2`; `none` disables it). |
| `AI_TIMEOUT_MS` | Per-call timeout (30000). |
| `AI_FORCE_FAIL` | e.g. `gemini` — makes a provider fail on purpose to show the fallback. |
| `DEMO_MODE` | `true` = fixtures only, no paid calls. Also automatic when no keys are set. |
| `COMTRADE_API_KEY` | Optional; the public preview API works without it. |
| `LKR_PER_USD`, `LKR_PER_USD_DATE` | Fallback exchange rate. The app fetches **today's LKR/USD rate automatically once a day** (`/api/rate`, ExchangeRate-API open endpoint, no key); this value is used only if that fails. |
| `RATE_AUTO` | `false` turns the daily rate fetch off on the server. |
| `DATABASE_URL` | `file:./dev.db` (SQLite). For PostgreSQL see `docs/DEPLOY.md`. |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | `si` |
| `PUBLIC_URL` | Public base URL used in maker-page QR codes. |

## Demo Mode

With `DEMO_MODE=true` (or no keys) every AI call returns realistic fixtures after a 0.6–1.2 s delay. The **Kamala from Kalutara** story (sewing, old saris, coconut husks) runs end to end: Discover suggests sari tote bags, coir plant pots and coconut shell bowls → export checklist and coach → trend card, listing and posters → fair price → a buyer message flagged as a scam. After the first load it also works **fully offline**.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js dev server / production build / production server |
| `npm test` | Unit tests (Vitest, Demo Mode, never calls paid APIs) |
| `npm run test:e2e` | Builds, then Playwright tests on 6 device profiles (Demo Mode) |
| `npm run eval` | Evaluation harness → `docs/EVALUATION.md` |
| `npm run smoke` | One live call per provider (`-- --full` runs every task once) |
| `npm run trends:fetch` | Refresh the UN Comtrade snapshot |
| `npm run knowledge:build` | Chunk, translate (si/ta) and embed the knowledge base |
| `npm run assets:dry` / `assets:generate` | Image generation dry run / real run (budget-capped) |
| `npm run animations:build` | Sprite sheets → animated WebP + GIF + stills |
| `npm run contrast:check` | WCAG AA check of every text/background pair |
| `npm run db:seed` | Demo officer and makers |

## What the AI does vs what plain code does

This answers *"What happens if you remove the AI?"*

| Task | AI | Plain code | Without the AI |
|---|---|---|---|
| Materials from photos | Vision model lists materials | — | Maker types them |
| Product ideas | Chooses and explains the best 3 **from data-backed candidates**, in the maker's language | Filters 47 products by materials, skills, budget, hours and demand growth; all numbers on the cards | Generic list, no explanation |
| Export coach | Answers in si/ta/en **only from retrieved passages**, cites them, refuses when unsure | Retrieval (embeddings, cosine) and citation checks | Raw passage, English-centric |
| Listing + story | Writes an English listing and a translation for approval | Length/tag checks (zod) | Literal translation (our baseline) |
| Buyer reply | Translates the message, drafts a safe reply | Never sends anything | Maker must read English |
| Scam check | Classifier for paraphrased scams | **Rule baseline**; final risk = higher of the two | Rules alone: **recall 0.43 vs 1.00** on our test set |
| Price | — | Full calculator | Same (no AI by design) |
| Trends, seasons, posters | — | UN Comtrade data, cited calendar, sharp rendering | Same |

## Export coach RAG (how the Learn step answers)

A small **retrieval-augmented generation** system written for this project — **no framework and no vector database**. Full explanation and team guide: **[docs/RAG.md](docs/RAG.md)**.

- **Knowledge:** 14 Markdown files in `lib/data/knowledge/`, each written from one official page (Sri Lanka Customs, EDB, Central Bank, Sri Lanka Post, Ministry of Industry) with its `source_url`. Each `## heading` is one passage.
- **Index:** one JSON file, `data/knowledge-index.json`, with every passage in English plus Sinhala and Tamil translations (made once with Gemini, or the Meta API when no Gemini key is set; cached in `data/knowledge-translations.json`).
- **Retrieval:** **Gemini embeddings** (`gemini-embedding-001`, 768 dims, query and document task types) + cosine similarity when the index was built with a Gemini key; otherwise **keyword search** over all three languages with synonyms, heading weight and topic hints. Top 5 passages.
- **Generation:** Gemini (`gemini-3.8-flash`) must answer **only** from those passages, cite their ids (checked with zod), or say "I don't know, please ask the EDB".

**Reproduce / update it:**

```powershell
# 1. add or edit lib/data/knowledge/<name>.md   (front-matter: source_url, topic, verified_by_team, placeholder)
npm run knowledge:build                 # 2. chunk + translate new passages + Gemini embeddings (needs GEMINI_API_KEY)
npx tsx scripts/make-offline-coach.ts   # 3. refresh the offline answer pack
npx tsx scripts/try-coach.ts            # 4. ask 7 sample questions live (si/ta/en) and see the cited sources
npx tsx scripts/eval/run-all.ts --only=coach   # 5. 32-question evaluation → docs/EVALUATION.md
```

Then commit the `.md` files, `data/knowledge-index.json`, `data/knowledge-translations.json` and `data/demo/coach-offline.json`.

## Evaluation (summary)

See [docs/EVALUATION.md](docs/EVALUATION.md).

- **Scam check** (80 synthetic test messages; measured with the Meta model, re-run with Gemini as above): rules F1 0.557 (recall 0.425) → AI F1 0.941 → shipped combined **F1 0.930, recall 1.00**.
- **Export coach** (32 questions, keyword retrieval; measured with the Meta model before the move to Gemini, re-run with `npx tsx scripts/eval/run-all.ts` once a Gemini key is set): correct source cited 100%, "I don't know" on off-topic questions 100%, judged complete-and-correct 84.6% (the misses were correct but shorter than the expected answer).
- **Discover** and **listing quality**: blind rating sheets ready for human experts.
- **System**: p50 latency coach 3.9 s, scam check 2.4 s, listing 7.9 s, discover 14.8 s; fallback rate 0% during the evaluation.

## Deploy

Google Cloud Run (`asia-south1`) with Secret Manager: see [docs/DEPLOY.md](docs/DEPLOY.md). `gcloud builds submit --config cloudbuild.yaml` builds, pushes and deploys.

## Documentation

[Architecture](docs/ARCHITECTURE.md) · [Evaluation](docs/EVALUATION.md) · [Ethics](docs/ETHICS.md) · [AI disclosure](docs/AI_DISCLOSURE.md) · [Assets](docs/ASSETS.md) · [Demo script](docs/DEMO_SCRIPT.md) · [Deploy](docs/DEPLOY.md) · [Testing](docs/TESTING.md) · [RAG](docs/RAG.md) · [Decisions](DECISIONS.md) · [Team tutorial](docs/TUTORIAL.md)

## Troubleshooting

- **Posters fail locally on Windows with `ERR_DLOPEN_FAILED: An Application Control policy has blocked this file`** — Windows Smart App Control / Application Control is blocking sharp's native module. Allow the file in Windows Security, or run the app in Docker (`docker build -t ratakata . ; docker run -p 8080:8080 -e DEMO_MODE=true ratakata`). Everything else works without sharp.
- **`npm test` says "failed to find the current suite"** — use `npm test` (not `npx vitest`); the launcher fixes the lowercase drive letter from VS Code terminals.

## Built with

**Google Gemini API** (vision, coach, listings, scam check, embeddings) · Google Cloud Run, Cloud Build, Artifact Registry, Secret Manager · Google Fonts (Noto Sans Sinhala / Tamil) · UN Comtrade · Meta Model API and OpenAI (fallbacks) · Next.js 16 · React 19 · next-intl · Tailwind CSS · Prisma · zod · sharp · Playwright · Vitest
