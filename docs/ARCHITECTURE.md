# Architecture

Ratakata has five layers. The phone does as much as possible on its own (offline first); the server adds AI, trade data and sync.

![Ratakata architecture](diagrams/architecture.png)

The AI router and the export coach RAG are drawn in [diagrams/ai-router.png](diagrams/ai-router.png) and [diagrams/rag-coach.png](diagrams/rag-coach.png). The full layer map:

```mermaid
flowchart TB
  subgraph UI["1 · UI layer (phone, PWA)"]
    pages["Next.js pages<br/>Home · Discover · Learn · Market · Sell · Approvals · Officer"]
    store["Client store<br/>localStorage + IndexedDB (posters)"]
    sw["Service worker<br/>offline shell + cached data"]
    wali["Wali mascot + SVG heritage patterns"]
  end
  subgraph APP["2 · App / API layer (Next.js route handlers on Cloud Run)"]
    api["/api/ai/* · /api/trends · /api/poster · /api/sync · /api/officer · /api/health"]
    zod["zod validation of every input"]
    svc["Services: discover · coach · listing · buyer · scam"]
    plain["Plain code: price calculator · scam rules · candidate filter · posters (sharp)"]
  end
  subgraph AI["3 · AI / model layer"]
    router["Router: order, timeout, retry, JSON repair, logging"]
    gem["Google Gemini<br/>gemini-3.8-flash (primary)"]
    gemb["Gemini 3.5 flash<br/>(backup)"]
    meta["Meta Model API<br/>muse-spark-1.3 / 1.2"]
    oai["OpenAI gpt-5-nano<br/>(fallback)"]
    demo["Demo fixtures<br/>(always last)"]
    emb["Gemini embeddings<br/>gemini-embedding-001 (index + query)"]
  end
  subgraph DATA["4 · Data layer"]
    comtrade["UN Comtrade snapshot<br/>data/trends-snapshot.json"]
    hs["HS code map · seasons calendar"]
    kb["Knowledge base (Customs, EDB)<br/>+ multilingual vector index"]
    db["Prisma → SQLite (demo) / PostgreSQL"]
  end
  subgraph INFRA["5 · Infrastructure"]
    run["Google Cloud Run (asia-south1)"]
    sm["Secret Manager (API keys)"]
    cb["Cloud Build + Artifact Registry"]
  end
  pages --> store
  store -- "outbox sync when online" --> api
  pages -- "fetch JSON" --> api
  sw -. caches .- pages
  api --> zod --> svc
  svc --> plain
  svc --> router
  router --> gem
  gem -- "on failure" --> gemb
  gemb -- "on failure" --> meta
  meta -- "on failure" --> oai
  router -- "on failure / Demo Mode" --> demo
  svc --> comtrade & hs & kb
  kb --> emb
  api --> db
  run --- sm
  cb --> run
```

## 1. UI layer

- **Next.js 16 App Router**, React 19, Tailwind CSS v4 with design tokens as CSS variables (light/dark). All three languages via **next-intl** (`messages/si.json`, `ta.json`, `en.json`); Sinhala is the default.
- **Offline first.** `lib/client/store.ts` keeps the maker's profile, products, drafts and chats in `localStorage`; poster images go to IndexedDB (`lib/client/media-store.ts`). Every change is also added to an **outbox** that `lib/client/api.ts` sends to `/api/sync` when the phone is online.
- **Service worker** (`public/sw.js`): precaches the pages of the user's language, network-first for pages, cache-first for static files, stale-while-revalidate for trend data. When offline, the Kamala demo is answered by on-device fixtures (`lib/client/offline-demo.ts`).
- **Design**: hand-made SVG patterns (`components/patterns`), Wali (`components/mascot/Wali.tsx`) — still image first, animated WebP only when on screen, never with reduced motion or Data Saver.

## 2. App / API layer

Route handlers are thin: validate with zod (`lib/ai/schemas.ts`), call a service (`lib/services/*`), return JSON plus the AI `meta` (provider, model, latency) for the debug drawer. Plain code handles everything that must be exact or explainable: the price calculator (`lib/pricing.ts`), the scam rule baseline (`lib/scam-rules.ts`), the Discover candidate filter, and poster rendering (`lib/media/poster.ts`, sharp + SVG).

## 3. AI / model layer

`lib/ai/router.ts` is the only door to a model.

1. Provider order from `AI_PROVIDER_ORDER` (default `gemini,gemini-backup,meta,meta-backup,openai`: Gemini `gemini-3.8-flash`, then `gemini-3.5-flash`, then Meta `muse-spark-1.3` / `1.2`, then OpenAI); providers without a key are skipped and Demo fixtures are always appended last. No keys or `DEMO_MODE=true` → Demo only.
2. Per call: 30 s timeout, one retry on HTTP 429/5xx, then the next provider.
3. Every task asks for **JSON**; the reply is parsed and validated with zod. If it fails, the same model gets one "fix your JSON" turn, then the next provider is tried.
4. Each call is logged (memory + `AiCallLog` table) for `/api/health` and the evaluation.

Prompts live in `lib/ai/prompts/*`, each with a version string (e.g. `coach-v1`). All say: answer in the maker's language, simple words, never invent laws, fees or statistics.

## 4. Data layer

- **UN Comtrade**: `scripts/fetch-trends.ts` downloads 2020–2024 world imports (partner = World) for the 40 HS codes behind 47 curated products and writes `data/trends-snapshot.json`. Growth uses only countries that reported every year.
- **HS map** (`lib/data/hs-codes.ts`): product → HS 2022 code, names in 3 languages, materials, skills, team-estimated cost/price ranges.
- **Seasons** (`lib/data/seasons.ts`): buying seasons per buyer country, cited.
- **Knowledge base** (`lib/data/knowledge/*.md`): written from Sri Lanka Customs and EDB pages, each with `source_url` and `verified_by_team: false`. `scripts/build-knowledge.ts` chunks by section, translates each chunk into Sinhala and Tamil once, and embeds all three versions into `data/knowledge-index.json`.
- **Database** (Prisma): users (demo name + PIN), projects, drafts, approval events, AI call log. SQLite in the demo image; PostgreSQL by changing the provider.

## 5. Infrastructure

Docker multi-stage image (Next standalone) → Cloud Build → Artifact Registry → **Cloud Run** in `asia-south1`; keys from **Secret Manager**. See `docs/DEPLOY.md`.

---

## Request flow per step

### Step 1 — Discover
1. Phone compresses up to 4 photos (≤1280 px JPEG, ~75%) → `POST /api/ai/vision` → model lists materials (user can edit).
2. Answers → `POST /api/ai/discover`. **Plain code** scores all 47 products by materials, skills, hours, budget and demand growth and keeps the top 10 *candidates* with their real Comtrade numbers.
3. The model picks and explains the best 3 **only from those candidates** (zod rejects any other key). Numbers on the cards come from data, not from the model.
4. "Start this journey" creates a Project on the phone → outbox → `/api/sync`.

### Step 2 — Learn
1. Question → `POST /api/ai/coach` → embed the question → top-5 cosine over en/si/ta chunk vectors.
2. The model answers **only from those passages**, cites passage ids (validated), or says "I don't know, please ask the EDB" (placeholders count as unknown).
3. Checklist ticks are saved on the phone and synced.

### Step 3 — Market
1. `GET /api/trends?key=…` → snapshot series, top buyers, seasons for those countries.
2. `POST /api/ai/listing` (details + real photo) → English listing + translation → **draft in Approvals**.
3. Posters: `POST /api/poster` / `/api/poster/animated` render the real photo + approved caption with sharp → image saved in IndexedDB → **draft in Approvals**; download only after approval.
4. Maker page `/m/[slug]` (server-rendered from synced data) shows only approved text + QR.

### Step 4 — Sell
1. Price: `lib/pricing.ts` in the browser (no network, no AI).
2. Buyer message → in parallel `POST /api/ai/scam-check` (rules + AI classifier, final = max) and `POST /api/ai/buyer-reply` (translation + English draft + meaning).
3. Maker edits/approves → recorded as an approved draft → copied to clipboard. Nothing is sent by the app.

### Approvals and officer mode
Every draft has a history (`created → edited → approved/rejected`) that syncs to `Draft` + `ApprovalEvent`. Officers sign in with name + PIN (demo only) and `GET /api/officer` lists their makers with steps done (0–4).
