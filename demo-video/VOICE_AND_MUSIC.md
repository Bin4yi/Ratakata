# Demo video: assets to make with Gemini

Hand back three kinds of files. The video timing follows the voice recordings, so any length works.

| What | Save as |
|---|---|
| Voice-over, one clip per line | `voice/incoming/d01.wav` … `d12.wav` and `e01.wav` … `e06.wav` (mp3, m4a, ogg and flac also work) |
| Background music | `music/incoming/bgm.mp3` |
| Video clips | `public/clips/c01.mp4` … `c08.mp4` |

Then run `npm run build` in `demo-video`.

## 1. Voice-over (Gemini TTS)

**Style prompt:**

> Energetic, upbeat and confident product-launch narrator presenting to hackathon judges. Punchy and warm, a big smile in the voice, about 165 words per minute, crisp emphasis on key words, very short pauses between sentences. Neutral English pronunciation.

**Pronunciation:** Gemini = JEM-in-eye · Ratakata = RAH-ta-ka-ta · Kalutara = KAH-loo-ta-ra · Maruthamunai = ma-ru-tha-MU-nai · Comtrade = COM-trade

| File | Line |
|---|---|
| d01 | Sri Lanka is full of makers. Cinnamon, coir, handloom, baskets, masks, from every corner of the island. |
| d02 | But most of them sell to middlemen for very little. No one tells them what the world wants to buy, or how to export it. |
| d03 | Meet Kamala from Kalutara. Old saris, coconut husks, a sewing machine. And now, Ratakata: her AI export partner, in Sinhala, Tamil or English. |
| d04 | Step one: find the right product. Kamala points her camera at what's around her. Gemini spots her materials, checks five years of real UN trade data, and suggests three products the world is buying, with growth, top buyers and a fair price. |
| d05 | Step two: learn to export. She asks in Sinhala. The coach answers only from official Sri Lankan sources, like Customs and the Export Development Board, and cites every answer. |
| d06 | Step three: market it. Who buys, and when. An English listing with a translation beside it. And posters, made from her own photo. |
| d07 | Nothing goes out without her. The AI prepares. Kamala approves. One tap. |
| d08 | Step four: sell safely. A fair dollar price that counts her hours and fees. And when a fake buyer offers to overpay by cheque, Ratakata flags the scam, and drafts a safe reply. |
| d09 | Why AI? Simple rules caught less than half of the scams in our tests. With AI, Ratakata caught every one, and the coach cited the right official source every time. |
| d10 | Powered by Google Gemini, with real UN Comtrade data and Next.js, running on Google Cloud Run. Light enough for low-end phones, and it even works offline. |
| d11 | Sinhala. Tamil. English. For every maker. |
| d12 | Ratakata. From your village, to the world. |
| e01 | Meet Wali (new) | And she's never alone. Wali, a friendly Sri Lankan junglefowl, guides her through every step, and cheers every win. |
| e02 | Export checklist (new) | A simple checklist walks her through quality, packaging, labels, registration, pricing, shipping and payment, one tick at a time. |
| e03 | Maker page + QR (new) | Every maker gets her own public page with a QR code. Buyers scan it, meet Kamala, and read her story, only words she approved. |
| e04 | Real buyers (new) | And when a real buyer writes in English, Ratakata translates it into Sinhala and drafts a friendly reply for her to approve. |
| e05 | Co-op officers (new) | Co-op officers get a dashboard too. They add makers, follow every maker's progress, and step in where help is needed. |
| e06 | Works offline (new) | No signal in the village? Ratakata keeps working offline, and syncs her work when she's back online. |

The d09 figures come from [docs/EVALUATION.md](../docs/EVALUATION.md):
- Rule-only recall on the test split was 42.5%.
- Recall with AI combined was 100%.
- Correct citation was 100%.

## 2. Background music (Gemini / Lyria)

> Energetic, uplifting instrumental that blends traditional Sri Lankan instruments with modern production. Traditional: Kandyan geta bera and yak bera drum patterns, thammattama rolls, horanewa (Sri Lankan oboe) hooks, bamboo flute and rabana hand-drum accents. Modern: punchy electronic kick, crisp hi-hats, deep sub-bass, warm synth pads and light plucked synth arps. About 112 BPM, confident and celebratory, with a hopeful build. Short drum-roll risers before section changes. No vocals. Keep the mid-range clear so a voice-over sits on top. Big but tasteful final drop in the last 20 seconds, ending on a clean drum hit. Length about 2 minutes 40 seconds.

## 3. Short video clips (Gemini / Veo)

**Add to every clip prompt:**

> 16:9, 1080p, 6–8 seconds, photorealistic, natural warm light, gentle handheld camera, no text, no captions, no logos, no watermarks, no audio needed.

| File | Used in | Prompt |
|---|---|---|
| c01 | Step 1 camera scan (most important) | First-person view through a smartphone held in two hands, slowly panning over a woven palm-leaf mat on a village floor in Sri Lanka covered with coconut husks, polished coconut shell halves and four neatly folded old silk saris in teal, orange, mustard and magenta. Slow, steady scan from left to right and slightly downward, morning sunlight, shallow depth of field. |
| c02 | The problem | A small roadside craft stall in rural Sri Lanka with handmade baskets, batik cloth and coir items piled high; a middleman loads a few items into a van and hands the elderly maker a few banknotes; quiet, slightly melancholic late-afternoon light. |
| c03 | Meet Kamala | A Sri Lankan woman in her forties in a simple cotton dress, smiling as she sews a colourful tote bag from an old maroon and saffron silk sari on a manual sewing machine on the veranda of a village house in Kalutara, coconut palms behind her; slow push-in. |
| c04 | Step 1 intro | Over-the-shoulder shot of the same woman holding up a low-cost Android phone to photograph coconut husks and folded silk saris on a woven mat; the phone screen is out of focus and unreadable. |
| c05 | Step 3 market | Product shot of a handmade patchwork tote bag sewn from a maroon and saffron silk sari, standing on a woven mat on a sunlit village veranda; slow orbiting camera, gentle breeze moving the fabric. |
| c06 | Step 4 sell | Close-up of hands wrapping a sari tote bag in brown paper and tying it with string at a small Sri Lankan post office counter, then handing the parcel across the counter. |
| c07 | Approve | Close-up of the woman's hand tapping a button on a phone screen and her face lighting up with a proud smile, soft veranda light; screen not readable. |
| c08 | Outro | Slow aerial drone shot rising over a Sri Lankan coastal village at golden hour, coconut palms, red-tiled roofs, the Indian Ocean on the horizon. |

If a clip comes out with readable text or logos, regenerate it. The video uses the still images as fallbacks for any clip that's missing.
