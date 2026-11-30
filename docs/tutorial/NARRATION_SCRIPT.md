# Tutorial narration script (for Gemini text-to-speech)

**Video:** "How Ratakata is built", a whiteboard tutorial for new teammates. 12 chapters, about 5 minutes.

**One audio file per chapter**, named exactly `s01` … `s12` (`.wav`, `.mp3` or `.m4a`). Put them in `docs/tutorial/video/assets/voice/incoming/`, then run `npm run tutorial:build`. That command converts the files, re-times every drawing to your voice and renders `docs/tutorial/ratakata-tutorial.mp4`.

## Voice direction (paste into Gemini as the style prompt)

> A warm, clear teacher explaining a software project to new teammates at a whiteboard. Friendly and confident, moderate pace (about 150 words per minute), short natural pauses between ideas. English with neutral pronunciation.

**Pronunciation:** Ratakata = *RAH-ta-ka-ta* · Kalutara = *KAH-loo-ta-ra* · Wali = *WAH-lee* · Sinhala = *SIN-ha-la* · zod = *zod* (rhymes with "nod") · Comtrade = *COM-trade* · EDB = *E-D-B* · WebP = *web-P* · next-intl = *next-in-tee-ell*

---

### s01 — Welcome

Welcome, team. This is how Ratakata is built. Ratakata takes a rural Sri Lankan maker from 'what can I sell abroad?' to a safe sale, in Sinhala, Tamil and English. We'll follow one maker, Kamala from Kalutara, through the whole system, and meet every technology on the way. Remember one rule: the AI prepares, the human approves.

### s02 — Five layers

Here is the big picture: five layers. At the top, the phone: a Next.js progressive web app. Below it, API routes that check every input with zod. Then the AI layer: a router that talks to Meta first, with a second Meta model and OpenAI as backups. Then the data: UN Comtrade trade numbers, HS codes, and a cited knowledge base. And at the bottom, Google Cloud Run. The rule of thumb: anything that must be exact is plain code. Anything that needs language or judgement is AI.

### s03 — The phone

The front end is Next.js sixteen, with React nineteen and TypeScript. Tailwind's CSS variables hold our heritage colours: maroon, saffron and peacock teal. next-intl serves every page in three languages, with Sinhala as the default. The phone keeps Kamala's work in local storage and her posters in IndexedDB, and a service worker keeps the app working offline. Changes wait in an outbox, and sync when the signal comes back.

### s04 — The AI router

Now, the most important file: the AI router. Every AI request goes through one function. It tries the Meta model first, with a thirty second timeout and one retry. The answer must be JSON that passes a zod schema. If not, the model gets one chance to fix it. If it still fails, a second Meta model answers, and then OpenAI. And if everything fails, demo fixtures answer, so the app never breaks.

### s05 — Step 1 · Discover

Step one, Discover. Kamala photographs coconut husks and old saris, and the vision model lists the materials. Then plain code scores forty-seven craft products against her materials, skills, time, budget, and real demand growth from UN Comtrade. The AI may only choose three ideas from that shortlist, and every number on the cards comes from data, never from the model.

### s06 — Step 2 · Learn

Step two, Learn. The export coach uses retrieval. Official pages from Sri Lanka Customs and the Export Development Board are split into chunks, translated into Sinhala and Tamil, and turned into embeddings. A question finds the closest chunks, and the model must answer only from them, with a source chip. Or it says: I don't know, please ask the EDB.

### s07 — Step 3 · Market

Step three, Market. A line chart shows five years of world imports, the top buying countries, and the best months to sell. The model writes an English listing with a translation beside it, so Kamala knows exactly what she approves. Posters are drawn in code over her real photo, with sharp. We never generate fake product images.

### s08 — Step 4 · Sell

Step four, Sell. The fair price calculator is plain maths: materials, hours, packaging and fees, plus a margin, converted to dollars. When a buyer message arrives, rules and an AI classifier both check it for scams, and the higher risk wins. A reply is drafted, but only Kamala can approve and copy it.

### s09 — Approvals

Every draft, the listing, the posters and the replies, lands in one Approvals inbox, with a history. Co-op officers sign in to see each maker's progress through the four steps. This is our proof that the human stays in control.

### s10 — Wali and the assets

Wali, our junglefowl mascot, was made with the OpenAI Images API under a hard budget of one dollar fifty. We spent sixty-eight cents. Wali base came first, and every other mood used it as the reference image. A script slices each sprite sheet into animated WebP for the app, GIF for sharing, and still frames for reduced motion.

### s11 — Tests and evaluation

Quality is measured, not guessed. Unit tests run in demo mode, so they never cost money. Playwright tests six phone and desktop sizes. And the evaluation shows why the AI matters: rules alone caught forty-three percent of scams. With the AI, recall reached one hundred percent. The coach was ninety-five percent accurate, and refused every out-of-scope question.

### s12 — Ship it

Finally, shipping. Cloud Build turns the Docker image into a Cloud Run service in Mumbai, and the API keys stay in Secret Manager. Check the health endpoint, then open the app. Your first tasks are in the tutorial notes. Welcome to Ratakata: for the world.

---

**Keep the wording as written.** Each drawing appears when its keyword is spoken; the timing is computed from the position of the word in this text. If you change a sentence, change it in `docs/tutorial/narration.json` too, so the two match.
