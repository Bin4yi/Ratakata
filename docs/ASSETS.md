# Assets

Image model: **gpt-image-2.6-sunburst** (OpenAI Images API). Transparency method: **API `background: "transparent"` (worked)**. Costs are computed from the `usage` returned by the API (`scripts/.asset-ledger.json`).

## Wali (mascot)

| Asset | Type | Frames | WebP (UI) | GIF (social) | Still PNG | Used in | Real cost |
|---|---|---|---|---|---|---|---|
| wali-base | still | – | – | – | 34.4 KB | Approvals header, gallery; reference image for every other Wali asset | $0.0444 |
| wali-camera | animated | 8 | 123.3 KB | 136.4 KB | 21.6 KB | Discover photo question | $0.0290 |
| wali-celebrate | animated | 8 | 142.8 KB | 126.8 KB | 23.2 KB | Approvals after approving a draft | $0.0290 |
| wali-explore | animated | 8 | 135.8 KB | 138.8 KB | 22.5 KB | Step 1 intro + Home step card | $0.0290 |
| wali-handshake | animated | 8 | 131.1 KB | 127.2 KB | 19.9 KB | Co-op officer dashboard | $0.0290 |
| wali-idea | animated | 8 | 135 KB | 103.2 KB | 19.9 KB | Discover results header | $0.0290 |
| wali-language | animated | 8 | 141.5 KB | 123.9 KB | 23.5 KB | Onboarding language picker | $0.0290 |
| wali-learn | animated | 8 | 119.9 KB | 134.5 KB | 22 KB | Step 2 intro + Home step card | $0.0290 |
| wali-listen | animated | 8 | 111.7 KB | 138.5 KB | 23.1 KB | Reserved for voice input (not built yet) | $0.0581 |
| wali-market | animated | 8 | 144.2 KB | 133.5 KB | 23.1 KB | Step 3 intro + Home step card | $0.0290 |
| wali-oops | animated | 8 | 143.8 KB | 126 KB | 21.6 KB | Error / AI failure messages | $0.0290 |
| wali-ship | animated | 8 | 110.1 KB | 136.5 KB | 22.1 KB | Step 4 intro + Home step card | $0.0581 |
| wali-sleep | animated | 8 | 139.6 KB | 149.4 KB | 25 KB | Empty states (no products, no project) | $0.0290 |
| wali-thinking | animated | 8 | 120.1 KB | 136.6 KB | 23 KB | Replaces the spinner on AI calls longer than 1 s | $0.0290 |
| wali-warning | animated | 8 | 114.6 KB | 137.3 KB | 21.9 KB | High-risk scam result (Sell) | $0.0290 |
| wali-wave | animated | 8 | 129.9 KB | 143.9 KB | 23.4 KB | Onboarding, Home hero greeting, 'Wali presents' animated post | $0.0290 |

## Illustrations and heroes

| Asset | Type | Files (KB) | Real cost |
|---|---|---|---|
| hero-discover | hero (full-bleed) | hero-discover-480.webp 32.7, hero-discover-960.webp 105, hero-discover-1440.webp 198.9 | $0.0345 |
| hero-home | hero (full-bleed) | hero-home-480.webp 34, hero-home-960.webp 104.9, hero-home-1440.webp 189.8 | $0.0345 |
| og-image | hero (full-bleed) | og-image-480.webp 25.1, og-image-960.webp 76.1, og-image-1440.webp 137.7, og-image.jpg 140.4 | $0.0206 |
| onboarding-maker | illustration (opaque, own background) | onboarding-maker-480.webp 52.8, onboarding-maker-960.webp 146.3 | $0.0253 |
| onboarding-officer | illustration (opaque, own background) | onboarding-officer-480.webp 30.7, onboarding-officer-960.webp 79.5 | $0.0252 |

## Made in code (no cost)

| Asset | How |
|---|---|
| Liyawela, palapethi, lotus rosette, Beeralu lace, batik crackle, vine-to-circuit | Inline SVG components (`components/patterns`) |
| Vine growth, lotus bloom, falling petals, petal progress, count-up, lace shimmer, batik reveal, approval stamp | CSS/SVG animations (`app/globals.css`) |
| PWA icons (192, 512, maskable, apple-touch) | `scripts/make-icons.ts` |
| Static posters (square, story, Facebook) and animated posts (pattern reveal, slow zoom, Wali presents) | `lib/media/poster.ts` from the maker's real photo |
| Demo product photo (labelled "DEMO PHOTO") | `scripts/make-demo-photo.ts` |

## Not generated (by decision)

- `step-1…4` — replaced by the Wali step animations (follow-up brief).
- `empty-projects`, `empty-approvals` — replaced by `wali-sleep`.
- `app-icon-base` — the icons are drawn in code instead.
- Nothing had to be dropped for budget.


## Spend

| | |
|---|---|
| Images generated | 23 |
| **Total spend** | **$0.6777** of the $1.50 cap |
