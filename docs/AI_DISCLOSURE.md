# AI and third-party disclosure

## AI models used by the running app

| Purpose | Model / API | When |
|---|---|---|
| Vision (materials in photos), Discover ranking, export coach, listing writing, buyer reply, scam classifier | **Meta Model API**, `muse-spark-1.3` | Primary, every request |
| Same tasks, first fallback | **Meta Model API**, `muse-spark-1.2` | When the primary Meta model fails or times out |
| Same tasks, second fallback | **OpenAI** `gpt-5-nano` | Only when both Meta models fail |
| Knowledge-base retrieval embeddings | **OpenAI** `text-embedding-3-small` | At build time (chunks) and per coach question |
| Demo Mode | No model — hand-written fixtures and plain-code fallbacks | No keys, `DEMO_MODE=true`, or all providers down |

## AI used to build the project

| What | Model / API |
|---|---|
| Mascot **Wali** (all moods, sprite sheets) and illustrations (hero, onboarding, OG background) | **OpenAI Images API**, `gpt-image-2.6-sunburst` (generations for `wali-base` and illustrations; edits endpoint with `wali-base` as the reference for every other Wali asset). Spend is recorded in `scripts/.asset-ledger.json` and `docs/ASSETS.md`. |
| Sinhala/Tamil translations of knowledge-base chunks (for retrieval) | OpenAI `gpt-5-mini` for the first 30 chunks, Meta `muse-spark-1.3` for the passages added on 2026-12-01 (`data/knowledge-translations.json`) |
| Synthetic scam evaluation messages | OpenAI `gpt-5-mini` (`data/eval/scam_messages.jsonl`, labelled synthetic) |
| LLM judge for coach accuracy; literal-translation baseline for listings | OpenAI `gpt-5-mini` / `gpt-5-nano` |
| Tutorial video narration | OpenAI text-to-speech (`gpt-4o-mini-tts`, voice "coral") for chapters 1–5; the built-in Windows voice (Microsoft Zira) as a temporary track for chapters 6–12 until the OpenAI account has credits again. The video itself is rendered with HyperFrames from HTML/SVG written for this project. |
| Code, documentation and UI text | Written with the help of an AI coding assistant; reviewed and owned by the team |

## Built in code (no image generation)

- All heritage patterns (liyawela, palapethi, lotus, Beeralu lace, batik crackle, vine-to-circuit) — hand-made SVG.
- All code animations: vine growth, lotus bloom, falling petals, petal progress bar, count-up numbers, lace shimmer, batik reveal, approval stamp.
- Posters and **animated social posts** — rendered from the maker's real photo with sharp; text drawn in code.
- PWA icons and the demo product photo — drawn in code.
- The Wali animation pipeline (background removal, frame slicing/alignment, WebP/GIF encoding) — `scripts/build-animations.ts`.
- The price calculator, scam rules, candidate filter and all charts.

## Data sources

UN Comtrade (public preview API) · Sri Lanka Customs (customs.gov.lk) · Sri Lanka Export Development Board (srilankabusiness.com) · timeanddate.com (holiday months) · WCO HS nomenclature.

## Libraries

Next.js, React, next-intl, Tailwind CSS, Prisma, zod, Radix UI Dialog, lucide-react, sharp, gifenc, qrcode, gray-matter, Vitest, Playwright, tsx, cross-env, rimraf, dotenv. Fonts: Inter, Fraunces, Noto Sans Sinhala, Noto Sans Tamil (Google Fonts via next/font).
