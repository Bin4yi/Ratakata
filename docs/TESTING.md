# Testing Ratakata — guide for the team

Three ways to test, from quickest to most complete:

| Mode | What it uses | Costs money? | Use it for |
|---|---|---|---|
| **Demo Mode** | Fixtures, no AI calls | No | Demos, UI work, the Kamala story, offline |
| **Live Mode** | Real Meta API (+ OpenAI if it has credits) | Yes, a little per request | Checking real AI answers in si/ta/en |
| **Automated tests** | Vitest + Playwright, always Demo Mode | No | Before every commit / pull request |

---

## 1. One-time setup (Windows, PowerShell)

Install first: **Node.js 22 or newer** (https://nodejs.org), **Git**. Optional: **Docker Desktop** (posters on locked-down PCs, production test), **ffmpeg** (only for the test video).

```powershell
git clone <repo-url> ratakata
cd ratakata
npm install
Copy-Item .env.example .env
npm run setup        # creates the local SQLite database
npm run db:seed      # demo co-op officer "Nimal" (PIN 1234) + 3 demo makers
npx playwright install chromium   # only needed for the e2e tests
```

Command Prompt users: `copy .env.example .env`.

---

## 2. Demo Mode (no keys, no cost)

In `.env` set `DEMO_MODE=true` (or leave both API keys empty), then:

```powershell
npm run dev
```

Open http://localhost:3000 → **Settings (gear icon) → Load Kamala's demo story**, then walk through Home → Discover → Learn → Market → Approvals → Sell. Use the checklist in section 5.

---

## 3. Live Mode (real AI)

1. Ask the team lead for the keys (never commit `.env`, never paste keys in chat). In `.env`:

   ```env
   META_API_KEY=...            # required for live AI
   OPENAI_API_KEY=...          # optional: fallback, better coach search
   DEMO_MODE=false
   AI_PROVIDER_ORDER=meta,meta-backup,openai
   ```

2. Start the app and check the providers:

   ```powershell
   npm run dev
   Invoke-RestMethod http://localhost:3000/api/health
   ```

   Expect `demoMode: False` and `order: meta, meta-backup, openai, demo`. Keys are never shown.

3. Quick live check of every AI task from the terminal (about 1 minute, a few cents):

   ```powershell
   npm run smoke -- --full
   ```

   Each line should say `✓ … meta`. An OpenAI line with `HTTP 429` only means the OpenAI account has no credits — the app still works on Meta.

4. In the app: **Settings → turn on "Show AI details (for judges)"**. A small button appears bottom-right; after every AI answer it shows **which provider answered** (meta / meta-backup / openai / demo), the model and the time.

**Expect** 3–15 s per AI answer (the Meta model thinks before answering). Wali shows a "thinking" animation while you wait.

### Prove the fallback works

```powershell
$env:AI_FORCE_FAIL="meta"; npm run dev
```

Ask the coach anything: the AI details button now says **meta-backup**. Stop the server and run `Remove-Item Env:AI_FORCE_FAIL` to go back to normal.

---

## 4. Test on a real phone

**A. Same Wi-Fi (quickest).**

```powershell
npm run dev -- -H 0.0.0.0
ipconfig    # use the IPv4 address of your Wi-Fi adapter, e.g. 192.168.1.23
```

On the phone open `http://192.168.1.23:3000`. Allow Node.js through the Windows Firewall if asked. Limits of plain `http://` on a phone: the app cannot be installed, offline mode and "copy" buttons may not work (browsers only allow them on secure pages).

**B. USB + Chrome (full test incl. install and offline).** Phone: enable *Developer options → USB debugging*, connect by USB. PC Chrome: open `chrome://inspect/#devices` → **Port forwarding** → add `3000` → `localhost:3000` → tick *Enable port forwarding*. On the phone's Chrome open `http://localhost:3000` — this counts as a secure page, so install, offline and copy all work. For offline testing use a production build: `npm run build; npm run start`.

**C. Deployed URL (HTTPS).** Deploy to Cloud Run (`docs/DEPLOY.md`) and open the URL on any phone.

---

## 5. Manual test checklist

Tick each line in **Sinhala, Tamil and English** at least once (language buttons in Settings).

| # | Do this | Expect |
|---|---|---|
| 1 | First visit `http://localhost:3000` | Sinhala home, Wali waving, 4 step cards |
| 2 | Onboarding: pick a language, "I make things", name + 4-digit PIN + district | Home greets you by name |
| 3 | **Discover**: add 1–4 photos of real materials (or skip), go through the 7 questions, *Find my 3 ideas* | Materials list from photos (live); 3 idea cards with growth %, buyer countries, cost, USD price, difficulty; "ideas, not guarantees" note |
| 4 | *Start this journey* on one idea | Petals fall; product page shows step 1 done |
| 5 | **Learn**: tap *How do I register as an exporter?*; ask your own question in Sinhala/Tamil | Answer in your language with a source chip (EDB / Customs) |
| 6 | Ask something not covered, e.g. "How do I get paid from Germany?" | "I don't know, please ask the EDB" |
| 7 | Tick all 7 checklist items | Lotus blooms per item, petals at the end; step 2 done |
| 8 | **Market**: check the chart and season chips | "Source: UN Comtrade" under the chart, top buyers with values |
| 9 | Add a product photo + details → *Write my listing* | English listing beside your-language version; "Waiting for your approval" |
| 10 | *Make posters* and one *Animated post* | "Sent to Approvals" (needs sharp — see Troubleshooting) |
| 11 | **Approvals** (inbox icon top-right): edit and approve the listing; approve a poster; reject one | Stamp + bell pulse + Wali celebrates; *Download* appears only after approval |
| 12 | Open *Your maker page* link / scan the QR | Public page shows only approved text |
| 13 | **Sell**: change the price inputs | USD range updates instantly (no AI) |
| 14 | Paste the scam sample below → *Check and draft reply* | **High risk**, Wali with shield, reasons in your language, safe reply draft |
| 15 | Paste the genuine sample below | **Low risk**, friendly reply draft; *Approve and copy* → "Copied" |
| 16 | Settings: dark theme, Data Saver, reduced motion, hide mascot | Wali becomes still / disappears; dark colours readable |
| 17 | Settings → Co-op officer dashboard → sign in **Nimal / 1234** | List of 3 demo makers with step progress |
| 18 | Turn Wi-Fi off (after loading the demo story, production build) | Offline banner; demo pages and scam check still work |

**Scam sample**

```
Hello dear, I want 50 bags for my shop in London. I will pay by cheque for $3,500 which is more than the price. Please send back the extra $1,200 by Western Union to my shipping agent. This is urgent, within 24 hours.
```

**Genuine sample**

```
Hi! I love your sari tote. Do you have one in blue or green? How long would shipping to Germany take? I'd like two as gifts for my sisters.
```

Report problems with: the step number above, language, phone model, a screenshot, and (Live Mode) the provider shown in the AI details button.

---

## 6. Automated tests (always free — Demo Mode)

```powershell
npm test              # 40 unit tests (pricing, scam rules, AI router fallback, i18n, data)
npm run test:e2e      # builds, then Playwright on 6 screen sizes (360×800 Android, Pixel 7, iPhone SE, iPhone 15, iPad, desktop)
npm run contrast:check
npm run lint
```

**PCs where Windows blocks sharp** (posters fail, see Troubleshooting): run the e2e tests against the Docker image instead:

```powershell
docker build -t ratakata:local .
docker run -d --name rk-e2e -p 3100:8080 -e DEMO_MODE=true -e DEMO_NO_DELAY=true -e PUBLIC_URL=http://localhost:3100 ratakata:local
npx playwright test          # reuses the server on port 3100
docker rm -f rk-e2e
```

**Watch the tests as a video** (needs ffmpeg):

```powershell
$env:E2E_VIDEO="1"; $env:PLAYWRIGHT_JSON_OUTPUT_NAME="test-results/video/results.json"
npx playwright test --reporter=list,json
node scripts/e2e-video.mjs     # → docs/e2e-video/ratakata-e2e-tests.mp4
Remove-Item Env:E2E_VIDEO
```

Run one test, visible on screen: `npx playwright test tests/e2e/kamala.spec.ts --project=galaxy-360 --headed`.

**Evaluation (uses live AI, small cost):** `npm run eval` → `docs/EVALUATION.md`.

---

## 7. Production-like test with Docker (live keys)

```powershell
docker build -t ratakata:local .
docker run --rm -p 8080:8080 -e META_API_KEY=$env:META_API_KEY -e DEMO_MODE=false ratakata:local
```

(Set `$env:META_API_KEY` in the terminal first.) Do **not** pass the whole `.env` with `--env-file`: its `DATABASE_URL=file:./dev.db` points to a file that is not in the image — or add `-e DATABASE_URL=file:/app/prisma/demo.db` after it.

---

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| Posters fail; log says `ERR_DLOPEN_FAILED: An Application Control policy has blocked this file` | Windows Smart App Control blocks sharp's native file. Allow it in Windows Security, or test posters with Docker (section 7). Everything else works. |
| `npm test`: "failed to find the current suite" | Use `npm test`, not `npx vitest`. |
| Every AI answer says provider **demo** | `DEMO_MODE=true`, or no `META_API_KEY` in `.env`, or the key is wrong — check `/api/health`. |
| `HTTP 429 … no credits` for OpenAI | OpenAI account is empty; the app keeps working on Meta. |
| Coach answers feel less precise | Without OpenAI credits the coach uses keyword search instead of embeddings. |
| Phone shows the page but buttons do nothing (dev server) | Use the production build on the phone (`npm run build; npm run start -- -H 0.0.0.0`) or method B in section 4. |
| Port 3000 in use | `npm run dev -- -p 3001` |
| Officer login fails | Run `npm run db:seed`; demo login is **Nimal / 1234**. |
| Strange old data on the page | Settings → *Delete all my data on this phone*, or open a private window. |
