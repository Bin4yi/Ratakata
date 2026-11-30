/**
 * Budget-capped raster asset generation with the OpenAI Images API.
 *
 *   npm run assets:dry        # always first: list, size, quality, estimate per asset, total
 *   npm run assets:generate   # real run (only if spent + estimate ≤ $1.30)
 *   npm run assets:generate -- --force wali-wave   # regenerate one asset
 *
 * Rules enforced in code (see the brief, section 13 and the follow-up):
 * - HARD CAP $1.50 for everything, including what the ledger already holds.
 * - Real run starts only if spent + estimate ≤ $1.30. `wali-base` is generated first as the cost
 *   test; its real usage re-prices every remaining asset; assets are dropped in the agreed order
 *   until the plan fits.
 * - Before EVERY call: if spent + estimate(call) > $1.50 → stop.
 * - Cost of each call is computed from the API's `usage` (scripts/image-pricing.ts).
 * - Never regenerate an asset that already exists. Retry a failed call once, then skip it.
 * - Only low/medium quality, only 1024×1024 or 1536×1024.
 * Raw images go to scripts/.asset-cache/raw; `npm run animations:build` turns them into web assets.
 */
import "dotenv/config";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { costFromUsage, EST_OUTPUT_TOKENS, EST_REF_IMAGE_IN, EST_TEXT_IN, PER_IMAGE_FALLBACK, PRICES, type ImageUsage } from "./image-pricing";

const CAP = Number(process.env.ASSET_BUDGET_USD || 1.5);
const START_LIMIT = 1.3;
const ROOT = process.cwd();
const RAW = join(ROOT, "scripts", ".asset-cache", "raw");
const LEDGER = join(ROOT, "scripts", ".asset-ledger.json");
const KEY = process.env.OPENAI_API_KEY;
mkdirSync(RAW, { recursive: true });

type Size = "1024x1024" | "1536x1024";
type Quality = "low" | "medium";
interface Asset {
  name: string;
  size: Size;
  quality: Quality;
  type: "wali-still" | "wali-sprite" | "illustration" | "hero";
  usesRef: boolean;
  prompt: string;
}

// ---------------- prompts ----------------
const RULES = "No text, no letters, no numbers, no logos, no religious symbols, no flags, no real brand names. Respectful and dignified depiction of people, no photorealistic faces of real people.";
const WALI =
  "Wali, a cute, round, chibi Sri Lanka junglefowl mascot in a soft 3D illustration style: plump round body, saffron-orange and golden neck feathers, deep maroon-red body and wings, glossy peacock-teal tail feathers, a small red comb and wattle, big friendly dark eyes with white highlights, short yellow legs. On one wing a tiny cream liyawela vine pattern that turns into thin glowing teal circuit lines at the wing tip. Friendly, curious, encouraging expression.";
const SAME = "Same character as the reference image: same proportions, colours, feather pattern, eyes and style. Do not redesign the character.";
const STYLE = "Warm maroon, saffron and peacock-teal palette, modern editorial illustration style.";
let BG = "Transparent background. No ground shadow."; // switched to green screen if transparency is unsupported
const GREEN = "Flat, uniform pure green (#00FF00) background filling the whole image, no gradient, no ground shadow, and no green anywhere on the subject.";
const sprite = (motion: string) =>
  `A single animation sprite sheet: 8 frames in a 4-column × 2-row grid, evenly spaced cells, the same character in every frame, showing ${motion} as a smooth looping cycle. Consistent size and position across frames, the whole character inside every cell with a margin. BACKGROUND No text, no grid lines, no borders.`;

const W = (name: string, motion: string): Asset => ({ name, size: "1536x1024", quality: "low", type: "wali-sprite", usesRef: true, prompt: `${SAME} ${sprite(motion)} ${RULES}` });

/** Generation order. `wali-base` first (cost test). */
export const ASSETS: Asset[] = [
  { name: "wali-base", size: "1024x1024", quality: "medium", type: "wali-still", usesRef: false, prompt: `A clean character sheet of ${WALI} Front view, full body, standing, neutral friendly pose, centred with generous margin. BACKGROUND ${RULES}` },
  // Tier 1
  W("wali-wave", "Wali waving hello with one wing and doing a small happy hop"),
  W("wali-thinking", "Wali tapping its chin with a wing tip while the thin circuit lines on its wing pulse and glow"),
  W("wali-celebrate", "Wali jumping for joy while pink lotus petals fall around it"),
  W("wali-warning", "Wali raising a small round shield with a worried face and a gentle side-to-side shake"),
  W("wali-idea", "Wali looking up happily as a glowing lotus-shaped light bulb lights up above its head"),
  // Tier 2 (replace the old step-1…4 images)
  W("wali-explore", "Wali looking through a magnifying glass at a coconut husk and a folded colourful fabric"),
  W("wali-learn", "Wali reading a palm-leaf (ola) book and nodding"),
  W("wali-market", "Wali pointing with a wing at a small rising bar chart next to a small spinning globe"),
  W("wali-ship", "Wali wrapping a small parcel, stamping it, and the parcel flying off as a paper plane"),
  // Non-mascot art
  { name: "hero-home", size: "1536x1024", quality: "medium", type: "hero", usesRef: false, prompt: `A rural Sri Lankan woman artisan weaving on a handloom on a village veranda at golden hour; in one corner a liyawela vine pattern flows into thin glowing circuit lines. ${STYLE} ${RULES}` },
  { name: "onboarding-maker", size: "1024x1024", quality: "low", type: "illustration", usesRef: false, prompt: `A diverse group of Sri Lankan makers (Sinhala, Tamil and Muslim; women and men; young and old) in everyday work clothes, smiling with their crafts: woven mats, batik cloth, coir pots, a lace piece. ${STYLE} BACKGROUND ${RULES}` },
  { name: "og-image", size: "1536x1024", quality: "low", type: "hero", usesRef: false, prompt: `A wide banner with the left 45% left as a calm empty cream (#F5EBD7) area for a title added later; on the right, Sri Lankan heritage patterns (liyawela vines, lotus petals, Beeralu lace) that blend into thin glowing teal circuit lines and nodes. ${STYLE} ${RULES}` },
  // Tier 3
  W("wali-camera", "Wali holding up a smartphone and taking a photo, with a small camera flash"),
  W("wali-listen", "Wali leaning in with a wing to its ear while small sound waves appear"),
  W("wali-handshake", "Wali shaking hands with a small friendly globe character while a few gold coins sparkle"),
  W("wali-oops", "Wali scratching its head, confused, next to a little cloud with a broken plug"),
  W("wali-sleep", "Wali napping in a woven basket, breathing gently, with small floating z-shaped puffs of air (not letters)"),
  W("wali-language", "Wali holding three small blank speech bubbles that swap places"),
  { name: "hero-discover", size: "1536x1024", quality: "medium", type: "hero", usesRef: false, prompt: `Coconut husks, clay, bamboo and folded colourful saris on a woven mat, seen from above, with softly glowing outlines as if being recognised by AI. ${STYLE} ${RULES}` },
  { name: "onboarding-officer", size: "1024x1024", quality: "low", type: "illustration", usesRef: false, prompt: `A friendly co-operative officer holding a phone, helping two village makers (a Tamil woman and a Sinhala man) look at it together. ${STYLE} BACKGROUND ${RULES}` },
];

/** Drop order when the plan does not fit (Tier 3 bottom-up, then the least important art). Tier 1/2 and wali-base are never dropped. */
const DROP_ORDER = ["wali-language", "wali-sleep", "wali-oops", "wali-handshake", "wali-listen", "wali-camera", "hero-discover", "onboarding-officer", "og-image", "onboarding-maker", "hero-home"];
const NEVER_DROP = new Set(["wali-base", "wali-wave", "wali-thinking", "wali-celebrate", "wali-warning", "wali-idea", "wali-explore", "wali-learn", "wali-market", "wali-ship"]);

// ---------------- ledger ----------------
interface Entry {
  name: string;
  model: string;
  endpoint: "generations" | "edits";
  size: Size;
  quality: Quality;
  background: string;
  usage: ImageUsage | null;
  costUsd: number;
  costSource: "usage" | "fallback-table";
  at: string;
}
interface Ledger {
  capUsd: number;
  model?: string;
  transparency?: "api" | "green-screen";
  entries: Entry[];
  failures: { name: string; error: string; at: string }[];
  dropped: string[];
  notes: string[];
}
const ledger: Ledger = existsSync(LEDGER) ? JSON.parse(readFileSync(LEDGER, "utf8")) : { capUsd: CAP, entries: [], failures: [], dropped: [], notes: [] };
const spent = () => Math.round(ledger.entries.reduce((s, e) => s + e.costUsd, 0) * 10000) / 10000;
const saveLedger = () => writeFileSync(LEDGER, JSON.stringify({ ...ledger, totalUsd: spent() }, null, 2));
const rawPath = (name: string) => join(RAW, `${name}.png`);
const exists = (name: string) => existsSync(rawPath(name));

// ---------------- estimates ----------------
const outScale = { factor: 1 };
let refTokens = EST_REF_IMAGE_IN;
function estimate(a: Asset, model: string) {
  const p = PRICES[model] ?? PRICES["gpt-image-2.6-sunburst"];
  const out = EST_OUTPUT_TOKENS[`${a.size}:${a.quality}`] * outScale.factor;
  return (EST_TEXT_IN * p.textIn + (a.usesRef ? refTokens * p.imageIn : 0) + out * p.imageOut) / 1e6;
}

// ---------------- API ----------------
async function pickModel(): Promise<string> {
  const wanted = [process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.6-sunburst", "gpt-image-2.6-sunburst", "gpt-image-2.6-flare", "gpt-image-2.5-sunburst"];
  const res = await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${KEY}` } });
  const ids = new Set(((await res.json()) as { data: { id: string }[] }).data.map((m) => m.id));
  const m = wanted.find((x) => ids.has(x));
  if (!m) throw new Error("No allowed image model is available");
  return m;
}

async function callImages(a: Asset, model: string, background: "transparent" | "auto") {
  const prompt = a.prompt.replace("BACKGROUND", background === "transparent" ? BG : a.type === "hero" ? "" : GREEN);
  const body: Record<string, unknown> = { model, prompt, size: a.size, quality: a.quality, output_format: "png", n: 1 };
  if (background === "transparent" && a.type !== "hero") body.background = "transparent";
  let endpoint: "generations" | "edits" = "generations";
  if (a.usesRef) {
    endpoint = "edits";
    const ref = readFileSync(rawPath("wali-base")).toString("base64");
    body.images = [{ image_url: `data:image/png;base64,${ref}` }];
  }
  const res = await fetch(`https://api.openai.com/v1/images/${endpoint}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(240_000),
  });
  const text = await res.text();
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}: ${text.slice(0, 400)}`), { status: res.status, body: text });
  const json = JSON.parse(text) as { data: { b64_json: string }[]; usage?: ImageUsage };
  return { png: Buffer.from(json.data[0].b64_json, "base64"), usage: json.usage ?? null, endpoint };
}

// ---------------- plan ----------------
function plan(force?: string) {
  return ASSETS.filter((a) => (force ? a.name === force : !exists(a.name) && !ledger.dropped.includes(a.name)));
}

function printPlan(list: Asset[], model: string) {
  console.log(`\nModel: ${model}   Cap: $${CAP.toFixed(2)}   Already spent: $${spent().toFixed(4)}`);
  console.log("name".padEnd(20), "size".padEnd(10), "quality".padEnd(8), "endpoint".padEnd(12), "estimate");
  let total = 0;
  for (const a of list) {
    const e = estimate(a, model);
    total += e;
    console.log(a.name.padEnd(20), a.size.padEnd(10), a.quality.padEnd(8), (a.usesRef ? "edits" : "generations").padEnd(12), `$${e.toFixed(4)}`);
  }
  console.log(`Planned new: ${list.length} images, estimate $${total.toFixed(4)} → total with spent $${(spent() + total).toFixed(4)} (start limit $${START_LIMIT}, hard cap $${CAP})`);
  return total;
}

function fitPlan(list: Asset[], model: string, limit: number) {
  const kept = [...list];
  const total = () => kept.reduce((s, a) => s + estimate(a, model), 0);
  for (const name of DROP_ORDER) {
    if (spent() + total() <= limit) break;
    const i = kept.findIndex((a) => a.name === name);
    if (i >= 0 && !NEVER_DROP.has(name)) {
      kept.splice(i, 1);
      if (!ledger.dropped.includes(name)) ledger.dropped.push(name);
      console.log(`  ↳ dropped ${name} to fit the budget`);
    }
  }
  return { kept, fits: spent() + total() <= limit };
}

async function main() {
  const dry = process.argv.includes("--dry-run");
  const fi = process.argv.indexOf("--force");
  const force = fi > 0 ? process.argv[fi + 1] : undefined;
  // --green: ask for a pure green screen (local chroma key) instead of API transparency, e.g. when
  // a transparent result came back with a white vignette.
  const greenOnly = process.argv.includes("--green");
  if (!KEY) throw new Error("OPENAI_API_KEY is not set");
  const model = await pickModel();
  ledger.model = model;
  if (ledger.transparency === "green-screen") BG = GREEN;
  console.log(`Image model chosen: ${model}`);

  // Re-use measured costs from earlier runs.
  const measured = ledger.entries.filter((e) => e.usage?.output_tokens);
  if (measured.length) {
    outScale.factor = measured.reduce((s, e) => s + e.usage!.output_tokens! / EST_OUTPUT_TOKENS[`${e.size}:${e.quality}`], 0) / measured.length;
    const refs = ledger.entries.filter((e) => e.endpoint === "edits" && e.usage?.input_tokens_details?.image_tokens);
    if (refs.length) refTokens = refs.reduce((s, e) => s + e.usage!.input_tokens_details!.image_tokens!, 0) / refs.length;
  }

  let list = plan(force);
  const total = printPlan(list, model);
  if (dry) return saveLedger();
  if (!list.length) return console.log("Nothing to generate.");

  if (spent() + total > START_LIMIT) {
    console.log(`Estimate is over the $${START_LIMIT} start limit; dropping assets in the agreed order…`);
    const f = fitPlan(list, model, START_LIMIT);
    list = f.kept;
    if (!f.fits) throw new Error("Even the must-have assets do not fit the budget. Stopping without spending.");
    printPlan(list, model);
  }

  // wali-base first (the cost test), unless it already exists.
  list.sort((a, b) => (a.name === "wali-base" ? -1 : b.name === "wali-base" ? 1 : 0));

  for (let idx = 0; idx < list.length; idx++) {
    const a = list[idx];
    if (a.usesRef && !exists("wali-base")) throw new Error("wali-base is needed as the reference image");
    const est = estimate(a, model);
    if (spent() + est > CAP) {
      console.log(`✋ STOP: spent $${spent().toFixed(4)} + estimate $${est.toFixed(4)} for ${a.name} would pass the $${CAP} cap.`);
      break;
    }
    let attempt = 0;
    let background: "transparent" | "auto" = a.type === "hero" || greenOnly ? "auto" : ledger.transparency === "green-screen" ? "auto" : "transparent";
    while (attempt < 2) {
      attempt++;
      try {
        console.log(`→ ${a.name} (${a.size}, ${a.quality}, ${a.usesRef ? "edits" : "generations"}, bg=${background === "transparent" ? "transparent" : a.type === "hero" ? "full-bleed" : "green"}) est $${est.toFixed(4)}`);
        const r = await callImages(a, model, background);
        const cost = r.usage ? costFromUsage(model, r.usage) : PER_IMAGE_FALLBACK[`${a.size}:${a.quality}`];
        writeFileSync(rawPath(a.name), r.png);
        ledger.entries.push({ name: a.name, model, endpoint: r.endpoint, size: a.size, quality: a.quality, background: background === "transparent" ? "transparent" : a.type === "hero" ? "opaque" : "green", usage: r.usage, costUsd: Math.round(cost * 10000) / 10000, costSource: r.usage ? "usage" : "fallback-table", at: new Date().toISOString() });
        if (force) ledger.notes.push(`Regenerated ${a.name} (--force${greenOnly ? " --green" : ""}): previous result had a white vignette instead of transparency.`);
        if (a.type !== "hero" && !ledger.transparency) {
          ledger.transparency = background === "transparent" ? "api" : "green-screen";
          ledger.notes.push(`Transparency method: ${ledger.transparency} (decided on ${a.name}).`);
        }
        saveLedger();
        console.log(`  ✓ $${cost.toFixed(4)} (usage: in ${r.usage?.input_tokens ?? "?"} / out ${r.usage?.output_tokens ?? "?"}) — spent $${spent().toFixed(4)}`);

        if (r.usage?.output_tokens) {
          // Re-estimate everything from real usage.
          const ratio = r.usage.output_tokens / EST_OUTPUT_TOKENS[`${a.size}:${a.quality}`];
          const n = ledger.entries.filter((e) => e.usage?.output_tokens).length;
          outScale.factor = (outScale.factor * (n - 1) + ratio) / n;
          if (r.endpoint === "edits" && r.usage.input_tokens_details?.image_tokens) refTokens = r.usage.input_tokens_details.image_tokens;
          const rest = list.slice(idx + 1);
          const restTotal = rest.reduce((s, x) => s + estimate(x, model), 0);
          console.log(`  re-estimate: remaining ${rest.length} images ≈ $${restTotal.toFixed(4)} → projected total $${(spent() + restTotal).toFixed(4)}`);
          if (spent() + restTotal > START_LIMIT) {
            const f = fitPlan(rest, model, START_LIMIT);
            list = [...list.slice(0, idx + 1), ...f.kept];
            saveLedger();
            if (!f.fits) console.log("  ! must-have assets alone exceed the start limit; the per-call $1.50 check still protects the cap.");
          }
        }
        break;
      } catch (e) {
        const err = e as Error & { status?: number; body?: string };
        const bgProblem = background === "transparent" && err.status === 400 && /background|transparent/i.test(err.body ?? "");
        if (bgProblem) {
          console.log("  transparent background not supported by this model → switching to green screen + local chroma key");
          background = "auto";
          BG = GREEN;
          ledger.transparency = "green-screen";
          ledger.notes.push(`API rejected background=transparent on ${a.name}: ${(err.body ?? "").slice(0, 160)}`);
          attempt--; // a rejected parameter is not a failed image
          continue;
        }
        ledger.failures.push({ name: a.name, error: err.message.slice(0, 300), at: new Date().toISOString() });
        saveLedger();
        console.log(`  ✗ ${a.name} failed (attempt ${attempt}): ${err.message.slice(0, 200)}`);
        if (attempt >= 2) console.log(`  skipping ${a.name}`);
      }
    }
  }
  saveLedger();
  console.log(`\nDone. Total spent: $${spent().toFixed(4)} of $${CAP}. Dropped: ${ledger.dropped.join(", ") || "none"}`);
}

main().catch((e) => {
  saveLedger();
  console.error("generate-assets stopped:", e.message);
  process.exit(1);
});
