# How Ratakata is built — team tutorial notes

These notes go with the whiteboard video (`docs/tutorial/ratakata-tutorial.mp4`). Read them in order; each section matches a chapter of the video. File paths are clickable in VS Code.

---

## 1. The problem and the promise

- Rural makers have skills and materials but no knowledge of foreign demand, export rules or safe selling.
- Ratakata walks them through **4 steps**: Find the right product → Learn to export → Research and market → Sell safely.
- **Golden rule:** the AI prepares, the human approves. Look for `GoldenRule` and the Approvals inbox.

## 2. The big picture: 5 layers

| Layer | What lives there | Where in the code |
|---|---|---|
| UI (phone, PWA) | Next.js pages, Wali, SVG patterns, client store, service worker | `app/[locale]/*`, `components/*`, `lib/client/*`, `public/sw.js` |
| App / API | Route handlers, zod validation, services, plain-code logic | `app/api/*`, `lib/services/*`, `lib/pricing.ts`, `lib/scam-rules.ts` |
| AI / model | Router with fallback, providers, prompts, schemas | `lib/ai/*` |
| Data | Comtrade snapshot, HS codes, seasons, knowledge base, database | `lib/data/*`, `data/*`, `prisma/schema.prisma` |
| Infrastructure | Docker, Cloud Build, Cloud Run, Secret Manager | `Dockerfile`, `cloudbuild.yaml`, `docs/DEPLOY.md` |

Rule of thumb: **anything that must be exact is plain code; anything that needs language or judgement is AI.**

## 3. Technologies, one line each

- **Next.js 16 (App Router) + React 19 + TypeScript strict** — pages are mostly client components for offline use; API routes live next to them. Next 16 uses `proxy.ts` instead of `middleware.ts` and Turbopack by default.
- **Tailwind CSS v4** — design tokens are CSS variables in `app/globals.css` (`--maroon`, `--saffron`, `--peacock`…); dark theme swaps the variables. Base element styles are in `@layer base` so component classes win.
- **next-intl** — `messages/si.json`, `ta.json`, `en.json`; routes are `/si/...`, `/ta/...`, `/en/...`; Sinhala is the default. A unit test fails if the three files' keys differ.
- **zod** — validates every API input and every AI JSON answer (`lib/ai/schemas.ts`).
- **Prisma + SQLite** — users, projects, drafts, approval events, AI call log. Switch `provider` to `postgresql` for Cloud SQL.
- **Meta Model API (`muse-spark-1.3`)** — primary model, OpenAI-compatible `/chat/completions`, JSON mode, base64 images; reasoning model, so we set `reasoning_effort` and reserve 4000 completion tokens.
- **OpenAI** — `gpt-5-nano` fallback, `text-embedding-3-small` for retrieval, `gpt-image-2.6-sunburst` for Wali and illustrations, TTS for this video.
- **UN Comtrade** — public preview API, 2020–2024 world imports per HS code.
- **sharp + gifenc** — posters, animated posts, Wali sprite slicing, WebP/GIF encoding.
- **Service worker (hand-written)** — offline shell and cached data.
- **Vitest + Playwright** — unit tests (Demo Mode, no paid calls) and end-to-end tests on 6 device profiles.
- **Docker + Cloud Build + Cloud Run + Secret Manager** — deployment in `asia-south1`.

## 4. The AI router (most important file)

`lib/ai/router.ts` → `runJson(task)`:

1. Pick providers: `AI_PROVIDER_ORDER` (meta, openai), Demo fixtures always last; Demo only if `DEMO_MODE=true` or no keys.
2. Call with a 30 s timeout; retry once on 429/5xx.
3. Parse JSON → validate with zod → if invalid, one "fix your JSON" turn → else next provider.
4. Log provider, model, latency, tokens (`lib/ai/log.ts`) → `/api/health`, debug drawer, evaluation.

Every task passes a `demo()` function: that is both the Demo Mode answer and the last safety net.
To add Gemini: implement `lib/ai/gemini.ts` and add `gemini` to `AI_PROVIDER_ORDER`.

## 5. Step 1 — Discover (worked example: Kamala)

Photos → `/api/ai/vision` → materials. Answers → `/api/ai/discover`:
- **Plain code** (`rankCandidates` in `lib/services/discover.ts`) scores 47 products by materials, skills, hours, budget and Comtrade growth → top 10 candidates **with real numbers**.
- **AI** picks and explains 3, only from those keys (zod `refine` rejects anything else).
- Cards show numbers from data, not from the model.

## 6. Step 2 — Learn (RAG)

- Knowledge files: `lib/data/knowledge/*.md` with `source_url` and `verified_by_team: false`. A file marked `placeholder: true` is never used as an answer.
- `npm run knowledge:build`: chunk by `##` → translate each chunk to si/ta once → embed all 3 → `data/knowledge-index.json`.
- Question → embed → top-5 cosine (max over the 3 languages) → model answers only from those passages, cites ids, or says "I don't know, ask the EDB".

## 7. Step 3 — Market

- `/api/trends?key=` → consistent-reporter series, top buyers, seasons for those countries.
- Listing → zod-checked (title ≤ 80, 13 tags) → **draft in Approvals** with a translation beside it.
- Posters: `lib/media/poster.ts` draws SVG text and patterns over the **real** photo with sharp; animated posts are frames → GIF (gifenc) + animated WebP (sharp).

## 8. Step 4 — Sell

- `lib/pricing.ts`: full cost = materials + hours × rate + packaging + shipping; fair price = cost × (1 + margin) / (1 − fees); list price = fair + 25%.
- Scam check: `lib/scam-rules.ts` (rules) + AI classifier; final = the higher risk. Reply draft is approved and copied — never sent by the app.

## 9. Offline first

- `lib/client/store.ts`: state in localStorage via `useSyncExternalStore`; posters in IndexedDB.
- Outbox → `/api/sync` when online. Officer dashboard reads the synced data.
- `public/sw.js` caches pages and data; `lib/client/offline-demo.ts` answers the demo offline.
- Gotcha we hit: a store selector must not return a new array each time (infinite render loop) — select, then `useMemo`.

## 10. Wali and the assets pipeline

1. `npm run assets:dry` → plan and estimate. 2. `npm run assets:generate` → `wali-base` first, real cost from `usage`, ledger in `scripts/.asset-ledger.json`, hard cap $1.50 (spent $0.68).
3. Every other Wali asset uses the **edits** endpoint with `wali-base` as reference (consistency).
4. `npm run animations:build` → key background (API transparency or green screen) → slice 4×2 sheet → align frames → WebP (UI), GIF (social), stills.
5. `<Wali mood size>` loads the animation only when visible; still image with reduced motion or Data Saver.

## 11. Quality: tests, evaluation, accessibility

- `npm test` (39 unit tests), `npm run test:e2e` (39 e2e tests × devices), `npm run contrast:check` (WCAG AA).
- `npm run eval` → `docs/EVALUATION.md`: scam recall rules 0.43 vs combined 1.00; coach accuracy 95.5%, citations 100%, "I don't know" out of scope 100%.

## 12. Ship it

`docker build` → `gcloud builds submit --config cloudbuild.yaml` → Cloud Run with secrets → check `/api/health`. Details in `docs/DEPLOY.md`.

## 13. Your first tasks as a teammate

1. Verify the knowledge base pages and set `verified_by_team: true`; check the newer Central Bank rules on export proceeds (2024, 2026) and add them.
2. Get the Discover and Listing rating sheets filled by co-op officers and native English readers.
3. Native speakers review `messages/si.json` and `messages/ta.json`.
4. Update `LKR_PER_USD` and confirm the "closest" HS codes with Customs.
5. Deploy to Cloud Run and run the Lighthouse checks on the live URL.
