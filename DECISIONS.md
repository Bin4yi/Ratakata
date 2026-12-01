# DECISIONS

A running log of choices made without asking. One line each: decision — reason.

## Follow-up: mascot and animations

Plan (written before the follow-up work started; the first prompt and the follow-up were built in one pass):

1. Mascot **Wali** (Sri Lanka junglefowl) replaces the planned `step-1…4` images; those four are never generated (budget saved).
2. Image model `gpt-image-2.6-sunburst` (fallbacks `gpt-image-2.6-flare` → `gpt-image-2.5-sunburst`), checked with `GET /v1/models`.
3. One shared $1.50 ledger for *all* images. Dry run first; real run only if `spent + estimate ≤ $1.30`; `wali-base` is the first (cost test) image; every call re-checks the cap.
4. `wali-base` via generations; every other Wali asset via the **edits endpoint** with `wali-base` as reference.
5. Transparency: try `background: "transparent"`; else pure-green `#00FF00` + local chroma key with `sharp`. Check sheets in `docs/asset-checks/`.
6. Animations: one 4×2 sprite sheet per mood → `scripts/build-animations.ts` → animated WebP (UI), GIF (downloads), still PNG (reduced motion / Data Saver).
7. Code-made animations (vine growth, lotus bloom, petals, petal progress, count-up, lace shimmer, batik reveal, approval stamp) and code-rendered animated posters (GIF + WebP).
8. `<Wali mood size label>` component with lazy loading, reduced-motion/Data-Saver stills, "Show mascot" toggle, gallery page at `/[locale]/settings/wali`.

## Stack and framework

- Next.js **16.4.6** (latest stable at build time), App Router, TypeScript strict, Turbopack — as requested.
- `cacheComponents` and `partialPrefetching` (on by default in the scaffold) are **turned off** — the app is mostly interactive, offline-first client pages; the cache-components model adds Suspense constraints with no benefit here.
- Next 16 renamed `middleware.ts` to **`proxy.ts`**; next-intl's middleware is exported from `proxy.ts`.
- **Prisma 6.19** instead of `latest` — npm `latest` pointed to an 8.0 release candidate; 6.x is stable and needs no driver adapters.
- `DATABASE_URL` is swappable, but Prisma requires the `provider` in `schema.prisma` to match: switching to PostgreSQL means changing one word in the schema, not app code. JSON is stored as text so both databases work unchanged.
- **Hand-written service worker** (`public/sw.js`) instead of `@serwist/next` — Serwist's Next plugin hooks into webpack while Next 16 builds with Turbopack by default; a 90-line SW is simpler and fully under our control.
- **No chart library** — small hand-written SVG charts keep the home/Market JS budget low.
- Posters are rendered with **sharp + SVG** (not Satori) because sharp is also needed for the WebP/GIF pipeline; one image library instead of two.
- `localeDetection: false` in next-intl so first-time visitors get **Sinhala** (the requested default) even when the phone's browser says `en-US`; a returning user is redirected to the language they chose.
- Bash heredocs on this Windows machine break on apostrophes; all files are written with the editor tools. Scripts stay cross-platform (`cross-env`, `rimraf`, Node scripts).

## AI providers

- Meta Model API: `POST {base}/chat/completions` works on the first try (OpenAI-compatible), incl. JSON mode and base64 image input. **Remote image URLs are refused** (`media_url_origin_error`), so images are always sent as data URLs. The `/responses` fallback was not needed.
- `muse-spark-1.3` is a reasoning model: hidden reasoning tokens count against `max_completion_tokens`. A 30-token test returned `content: null`. The provider reserves at least **4000** completion tokens.
- Meta supports `reasoning_effort` (`minimal | low | medium | high | xhigh | max`; `none` is rejected). Tasks use **`low`** for ranking and Q&A (discover, coach, vision) and **`minimal`** for writing/translation (listing, buyer reply, scam check). Measured end-to-end latency: discover 12.4 s, coach 6.3 s, listing 7.1 s, buyer reply 5.2 s, scam check 3.0 s (2026-11-30).
- **Timeout 30 s** (not 20 s) per call: with `low` reasoning, long Sinhala/Tamil JSON outputs took up to ~19 s in testing; 20 s caused needless fallbacks. Configurable with `AI_TIMEOUT_MS`.
- OpenAI fallback text model: **`gpt-5-nano`** — the cheapest model in `GET /v1/models` (2026-11-30) that accepts image input and JSON output; called with `reasoning_effort: minimal`. It is slower than `gpt-4o-mini` on long Sinhala output (29 s for Discover) but is only the fallback.
- `META_BASE_URL` (the name used in the provided `.env`) is accepted as an alias of `META_API_BASE_URL`.
- `AI_FORCE_FAIL=meta` env hook makes a provider fail on purpose so judges can see the fallback to OpenAI.
- Discover: the AI may only choose among **data-backed candidates** (pre-filtered in plain code by materials, skills, budget, hours and demand growth). Numbers on the cards (cost, price, growth, buyers) come from data, never from the model.
- Gemini: `lib/ai/gemini.ts` is an empty stub with the same interface.

## Data

- UN Comtrade **public preview API** (no key) works: 1 period per call, ≤500 rows. The script fetches 2 HS codes per call (one call with 3 codes returned 499 rows — too close to the cap), 2020–2024, partner = World, flow = imports; EU and other groups are excluded to avoid double counting.
- Growth uses a **"consistent reporters" series** (countries that reported in every year) because many countries report the latest year late; raw totals would understate 2024.
- Wood ornaments changed code between HS 2017 (442010) and HS 2022 (442011 + 442019). The product sums all three and uses the summed world series for growth.
- Some craft items have no exact HS heading (e.g. coir plant pots → 460219 basketwork). These are marked `hsConfidence: "closest"` in `lib/data/hs-codes.ts` — **team must confirm with Sri Lanka Customs**.
- Material cost (LKR) and price (USD) ranges per product are **team estimates** for a first conversation, shown with an "estimate" note. They are not market data — verify locally.
- Seasons calendar: months only (moving festivals change every year), cited to timeanddate.com.
- Knowledge base: written from pages fetched on 2026-11-30 (Sri Lanka Customs "Exporting Goods" and "Registration Guide"; EDB "Register as an Exporter", "Export Training Services", Giftware/Handloom/Coconut sector pages, Ceylon Cinnamon GI news). Every file has `verified_by_team: false`.
- ~~Placeholders~~ for packaging, payments, small-parcel shipping, labelling and the National Crafts Council were **replaced on 2026-12-01** with sourced content (see below).
- Multilingual retrieval: English embeddings scored Sinhala/Tamil questions at ≈0.15 cosine vs ≈0.65 for English. Fix: each chunk is machine-translated once into si/ta at build time (`gpt-5-mini`, cached in `data/knowledge-translations.json`) and all three versions are embedded (`text-embedding-3-small`); retrieval takes the max score. Scores for si/ta questions rose to ≈0.5 with the right chunk in the top 3. `text-embedding-3-large` alone did not fix it.
- eBay Browse API client is not built (flag `EBAY_ENABLED=false` reserved) — no competitor prices are needed for the demo.
- `LKR_PER_USD=300` with date 2026-11-30 is the prompt's placeholder rate — **team must update it** with the Central Bank rate; it is editable in Settings.

## Product and UX

- No forced redirect to onboarding: Home works for guests (better for Lighthouse, offline and judges); a "Choose your language" link and onboarding exist.
- The phone is the source of truth (localStorage + IndexedDB for poster images); an **outbox** syncs users, projects, drafts and approval events to the server when online. Photos and poster images never leave the phone except to generate an answer/poster (data minimisation).
- Journey step completion: 1 = project created; 2 = all 7 checklist items ticked; 3 = listing approved; 4 = price saved **and** a buyer reply approved.
- Approving a buyer reply happens in Sell with one tap ("Approve and copy"); it is still recorded as a draft with full history in Approvals. Listings, posters and animated posts go to the Approvals inbox and can only be downloaded/copied after approval.
- **Real authentication is future work.** Demo accounts are a name + 4-digit PIN (scrypt-hashed on the server). Demo officer: **Nimal / 1234**.
- The Kamala demo needs a product photo for posters; product photos must never be AI-generated, so `public/demo/kamala-tote-demo.jpg` is an abstract pattern **drawn in code and labelled "DEMO PHOTO"**. Replace it with a real photo of a real product.
- PWA icons are drawn in code (lotus rosette + circuit node) — crisp at every size, no image-generation cost.
- On-device fallbacks (`lib/client/offline-demo.ts`) answer the Kamala demo when the phone is offline, so venue Wi-Fi failure does not break the demo.
- Translations of the UI (si, ta) were written for this build and **need a native-speaker review**.

## Assets (follow-up)

- Image model **gpt-image-2.6-sunburst** was available in `GET /v1/models` (no fallback needed).
- Pricing from the OpenAI pricing page (2026-11-30): $30 / 1M image output tokens, $8 / 1M image input, $5 / 1M text input. Every cost is computed from the response `usage`.
- Measured: `wali-base` 1024² medium = **$0.044** (1449 output tokens); 1536×1024 low sprite sheets via edits ≈ **$0.029** (664 output + ~1100 reference-image input tokens); 1536×1024 medium hero ≈ $0.035. The 2.6 "low" did not cost more than the conservative estimate.
- Dry run: 21 images, estimate $1.27 (≤ $1.30 start limit). Real spend after the run: $0.62. Nothing was dropped.
- **Transparency method: the API's `background: "transparent"` worked** for `wali-base` and most sprites. `wali-ship` and `wali-listen` came back with a soft white vignette (visible halo on the dark theme) → regenerated **once** each with `--green` (pure #00FF00 + local chroma key with spill removal) for $0.029 each. Final spend **$0.68**.
- Not generated: `step-1…4` (replaced by Wali step animations), `empty-projects` / `empty-approvals` (replaced by `wali-sleep`), `app-icon-base` (icons drawn in code).
- The onboarding illustrations were painted on their own dark background; flood-fill keying still ate dark hair touching the edge, so they are used **opaque** inside rounded cards instead of transparent.
- Animated GIF output from GPT Image 2.6 (`output_format: "gif"`, `frame_count`) exists but needs preview access and offers less control; **sprite sheets** were used for every animation (one image call each) and not tested against GIF output to save budget.
- Wali animations: 8 frames, 10 fps, 256 px (one at 224 px) animated WebP, all < 150 KB; plus 192 px and 96 px variants and 96/192 px WebP stills so small on-screen sizes download small files. Home route worst case (empty state) loads **290.5 KB** of Wali art (< 300 KB budget).
- OG image is a JPEG (the PNG was 1.6 MB); its title is drawn in code.

## Environment

- **Windows Application Control blocked sharp's native binary** (`sharp-win32-x64.node`) partway through the build, although it had loaded earlier. Security settings were not changed. Instead: the asset pipeline runs in a Linux Docker container (`node:22-bookworm-slim`, separate `node_modules` volume); the poster routes load sharp lazily, so `next build`, the app and the other routes work on the blocked machine; the poster unit tests skip when sharp cannot load. Posters work in the Docker image and on Cloud Run. To use posters locally on such a machine, allow the file in Windows Security or run the app with Docker.
- Lowercase drive letters (`c:\…`, from VS Code terminals) make Vitest load itself twice; `scripts/vitest.mjs` restarts it from the uppercase path.

## Evaluation

- Scam data written by OpenAI `gpt-5-mini` (a different model family from the Meta classifier) to reduce self-preference; labelled synthetic. Split once with seed 42 before any evaluation run.
- Coach accuracy is graded by `gpt-5-mini` as an LLM judge; a human spot-check sheet is exported.
- Discover and Listing quality are human-rated: blind sheets are generated, scoring scripts are ready.

## Videos and performance (late additions)

- **E2E video** (requested mid-build): `E2E_VIDEO=1 npx playwright test` records every test (slowMo 350 ms) against the production Docker image; `node scripts/e2e-video.mjs` labels each clip (test, device, viewport, result) and joins them with ffmpeg → `docs/e2e-video/ratakata-e2e-tests.mp4` (48/48 passed, 6 device profiles). Long tests are sped up and say so on screen.
- Service workers are blocked in most e2e tests (a fresh profile's SW can claim the page mid-navigation and abort it); the offline test turns them back on.
- **Tutorial video**: HyperFrames (HTML → video, deterministic) whiteboard style; 12 chapters from `docs/tutorial/narration.json`; drawings appear when the narrator says their cue word (cue time = word position × clip length).
- **OpenAI credits ran out** during narration: 5 of 12 clips use OpenAI TTS (`gpt-4o-mini-tts`, voice "coral"); 7 use the built-in Windows voice (Microsoft Zira) as a **temporary** track (listed in `docs/tutorial/video/assets/voice/FALLBACK.txt`). After topping up: delete those 7 MP3s, run `npx tsx scripts/tutorial-audio.ts`, `node scripts/tutorial-video.mjs`, then render again. The same lack of credits disables the OpenAI fallback, live coach embeddings (keyword search is used) and image generation until topped up.
- Performance fixes after Lighthouse: Sinhala/Tamil/Fraunces fonts use `display: optional` and two weights (no text waits for a font); Wali animations start 2.5 s after `load`; the lace shimmer starts after 6 s; the glowing circuit nodes stop after 3 cycles; above-the-fold art loads eagerly with `fetchPriority="high"`; space is reserved before stored data loads (no layout shift). Lighthouse scores on this laptop varied strongly with CPU load (benchmark index 646–1681 between runs), so treat single runs with care.

- **Meta backup model** (after the OpenAI account ran out of credits): the Meta API lists muse-spark-1.1/1.2/1.3, muse-ember-1.0, muse-wonder-1.0, muse-image-1.0, sam-3.1 and muse-voice-transcribe-1.0, but no embeddings endpoint. Added provider `meta-backup` (default `muse-spark-1.2`) before OpenAI: order meta → meta-backup → openai → demo. Tested live with `AI_FORCE_FAIL=meta`: discover, coach, listing, buyer reply and scam check all answered by meta-backup (2–8 s). Without OpenAI embeddings the coach uses keyword search over the en/si/ta chunk text.
- **Slower e2e video**: recording uses slowMo 1200 ms and 2 s holds on each Kamala screen; the assembler no longer speeds clips up.
- **Tutorial narration** will be recorded by the team with Gemini TTS from `docs/tutorial/NARRATION_SCRIPT.md`; `npm run tutorial:build` imports the files, re-times the drawings and renders.

- **Knowledge base completed (2026-12-01):** the coach kept saying "I don't know" for packing and getting paid because those pages were TODO placeholders (by design it never invents rules). Replaced with content from official sources: EDB Exporters FAQ (payment methods, export credit insurance, disputes, packaging advice, labels, export pricing), EDB "General Guidance to Export" PDF (registrations, clearing agent, shipment documents, prohibited items, certificates), Central Bank of Sri Lanka (repatriation and conversion of export proceeds, with a note that the rules change), Sri Lanka Post EMS page (packing, size limits, CN23, tracking), and the Ministry of Industry 2025 National Crafts Council report (services, registration). Sinhala/Tamil versions translated with the **Meta API**; without OpenAI embeddings the index is keyword-based. Keyword topic hints were widened (post/parcel words prefer the Sri Lanka Post passage). Coach evaluation questions updated: 26 in scope, 6 out of scope.

- **Daily exchange rate (2026-12-01):** the fixed 300 LKR/USD placeholder was ~10% off (live rate 332.88). `/api/rate` now fetches the daily rate from the ExchangeRate-API **open access** endpoint (https://open.er-api.com/v6/latest/USD — no key, updated once a day, attribution "Rates By Exchange Rate API" shown next to the rate), cached 6 h on the server; the phone refreshes it at most every 12 h when online and keeps the last value offline (service worker caches `/api/rate`). Typing a rate in Settings switches to manual. The Central Bank of Sri Lanka publishes the official rate but has no simple public API; the team can swap the source in `lib/server/rates.ts`.

## Logo: Sri Lanka island mark (2026-12-01)
The header wordmark is replaced by a logo generated with the Meta image model (muse-image-1.0): the island of Sri Lanka with a saffron craft stitch ending in a needle eye. Chosen from three candidates (scripts/gen-logo.mjs). scripts/make-logo-assets.py cuts it out to a transparent PNG and builds the app icons; the app name stays in the header for screen readers. Service worker cache bumped to rk-v5.

## Demo video (2026-12-01)
Remotion project in demo-video/, cut to about 1:50 to keep judges engaged. Real app screens are captured from the live container. Gemini voice, music and Veo clips are the hand-over assets. Motion techniques are adapted from video-shotcraft (Apache-2.0), and SFX are limited to the Mixkit files with a recorded licence. Media assets (clips, voice, music, images, screens, fonts, SFX) are kept out of git; demo-video/README.md lists how to get or rebuild each one. Published at https://youtu.be/UiGjLHCsY24.

## Gemini as the primary AI (2026-12-01)
The app now runs on the Google Gemini API first: `lib/ai/gemini.ts` calls `models/{model}:generateContent` natively. It sends the system prompt as `systemInstruction`, images inline, JSON mode via `responseMimeType`, and the key in the `x-goog-api-key` header, so it never appears in a URL or a log.
- **Order:** `gemini` (gemini-3.8-flash), then `gemini-backup` (gemini-3.5-flash), then Meta, then OpenAI, then demo fixtures. Model ids are env-configurable; the defaults come from Google's model docs as of 2026-12-01.
- **RAG:** `npm run knowledge:build` embeds passages with `gemini-embedding-001` (768 dims, document/query task types). The index records the model, and queries are only embedded with that same model.
- **Evaluation:** the scam and coach numbers in docs/EVALUATION.md were measured with the Meta model. Re-run them once a Gemini key is set; the Gemini judge uses the backup model.
- **Tests:** unit tests mock every Gemini call. No live call was made in this change because no Gemini key was available.

## Architecture diagrams (2026-12-01)
The README shows three diagrams in the diagram-design style (https://github.com/cathrynlavery/diagram-design, MIT): the system architecture, the AI router fallback flowchart, and the export coach RAG. They use the app's own palette (ola paper, maroon focal, peacock for Google services). `scripts/diagrams/build.mjs` writes the HTML/SVG sources to docs/diagrams/, and `scripts/diagrams/export.mjs` renders the PNGs that the README embeds, because GitHub cannot render the HTML. Both of the skill's checks (self_check, verify_geometry) pass. docs/ARCHITECTURE.md was updated to the Gemini-first provider order.
