// Generates the HyperFrames whiteboard tutorial (docs/tutorial/video): index.html + one scene per
// narration chapter. Each drawn element appears when the narrator says its cue word; cue times come
// from the word position in the scene text scaled to the real clip length (durations.json).
// Usage: node scripts/tutorial-video.mjs   then   cd docs/tutorial/video && npx hyperframes render
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const DIR = join(process.cwd(), "docs", "tutorial", "video");
const N = JSON.parse(readFileSync("docs/tutorial/narration.json", "utf8"));
const DUR = JSON.parse(readFileSync(join(DIR, "assets", "voice", "durations.json"), "utf8"));
const PAD = 0.9; // silence after each chapter
mkdirSync(join(DIR, "compositions"), { recursive: true });

const C = { ink: "#1E1A17", maroon: "#7A1F1F", teal: "#0E5E63", saffron: "#B87C06", leaf: "#2F6A2B", lotus: "#B4436A", grey: "#6B6158", note: "#FFE89A", noteB: "#C9F0E8", noteP: "#FBD3DC" };

// ---------- deterministic "hand-drawn" helpers ----------
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
const j = (n = 3) => +(rnd() * n).toFixed(1);
const boxPath = (x, y, w, h) => {
  const r = 14;
  return `M${x + r + j()} ${y + j()} L${x + w - r + j()} ${y + j()} Q${x + w} ${y} ${x + w + j()} ${y + r + j()} L${x + w + j()} ${y + h - r + j()} Q${x + w} ${y + h} ${x + w - r + j()} ${y + h + j()} L${x + r + j()} ${y + h + j()} Q${x} ${y + h} ${x + j()} ${y + h - r + j()} L${x + j()} ${y + r + j()} Q${x} ${y} ${x + r + 6} ${y + j(2)}`;
};
const linePath = (x1, y1, x2, y2) => {
  const mx = (x1 + x2) / 2 + j(10);
  const my = (y1 + y2) / 2 + j(10);
  return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
};
const arrowHead = (x1, y1, x2, y2) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const L = 22;
  const p = (da) => `${(x2 - L * Math.cos(a + da)).toFixed(1)} ${(y2 - L * Math.sin(a + da)).toFixed(1)}`;
  return `M${p(0.45)} L${x2} ${y2} L${p(-0.45)}`;
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Seconds at which `word` is spoken in scene text (word position × clip length). */
function cueTime(scene, word, dur) {
  if (typeof word === "number") return word;
  const words = scene.text.split(/\s+/);
  const lower = words.map((w) => w.toLowerCase().replace(/[^a-z0-9'-]/g, ""));
  const target = word.toLowerCase().split(/\s+/).map((w) => w.replace(/[^a-z0-9'-]/g, ""));
  let idx = lower.findIndex((w, i) => target.every((t, k) => (lower[i + k] ?? "").startsWith(t)));
  if (idx < 0) {
    console.warn(`  cue "${word}" not found in ${scene.id}; using start`);
    idx = 0;
  }
  return Math.max(0.3, (idx / words.length) * dur - 0.15);
}

// ---------- scene specs ----------
// Element types: box, arrow, line, text, note, img, under, dot, cross
const S = {
  s01: [
    { t: "text", x: 150, y: 250, w: 1100, size: 120, font: "head", color: C.maroon, text: "How Ratakata is built", cue: "how Ratakata" },
    { t: "under", x: 150, y: 400, w: 980, color: C.saffron, cue: "built" },
    { t: "text", x: 150, y: 450, w: 1000, size: 46, text: "from “What can I sell abroad?” → a safe sale", cue: "can" },
    { t: "note", x: 150, y: 560, w: 420, h: 130, rot: -2, color: C.noteB, text: "සිංහල · தமிழ் · English", cue: "Sinhala" },
    { t: "text", x: 640, y: 600, w: 640, size: 52, color: C.teal, text: "Kamala, Kalutara", cue: "Kamala" },
    { t: "under", x: 640, y: 672, w: 420, color: C.teal, cue: "Kalutara" },
    { t: "note", x: 150, y: 790, w: 980, h: 150, rot: 1.5, color: C.note, text: "The AI prepares, the human approves.", size: 54, cue: "remember" },
    { t: "img", src: "wali-wave.png", x: 1340, y: 250, w: 460, h: 460, frame: false, cue: 0.4 },
  ],
  s02: [
    ...[
      ["Phone · Next.js PWA", "phone", C.maroon],
      ["API routes · zod", "API", C.ink],
      ["AI router · Meta → backups", "AI layer", C.teal],
      ["Data · Comtrade · HS · knowledge", "data", C.saffron],
      ["Google Cloud Run", "bottom", C.leaf],
    ].flatMap(([label, cue, color], i) => [
      { t: "box", x: 220, y: 200 + i * 160, w: 900, h: 115, color, label, cue },
      ...(i ? [{ t: "arrow", x1: 670, y1: 200 + i * 160 - 45, x2: 670, y2: 200 + i * 160 - 5, color: C.grey, cue }] : []),
    ]),
    { t: "note", x: 1240, y: 300, w: 520, h: 170, rot: -2, color: C.note, text: "must be exact → plain code", cue: "exact" },
    { t: "note", x: 1240, y: 560, w: 520, h: 190, rot: 1.5, color: C.noteB, text: "needs language or judgement → AI", cue: "judgement" },
  ],
  s03: [
    { t: "box", x: 150, y: 170, w: 420, h: 820, color: C.ink, cue: "front end" },
    { t: "img", src: "home.png", x: 180, y: 200, w: 360, h: 760, frame: false, cue: "front end" },
    { t: "text", x: 680, y: 200, w: 1100, size: 54, color: C.maroon, text: "Next.js 16 · React 19 · TypeScript", cue: "Next.js" },
    { t: "dot", x: 700, y: 360, r: 34, color: "#7A1F1F", cue: "maroon" },
    { t: "dot", x: 790, y: 360, r: 34, color: "#E3A21A", cue: "saffron" },
    { t: "dot", x: 880, y: 360, r: 34, color: "#0E5E63", cue: "peacock" },
    { t: "text", x: 950, y: 330, w: 820, size: 42, text: "Tailwind CSS variables", cue: "Tailwind" },
    { t: "note", x: 680, y: 450, w: 560, h: 120, rot: -1.5, color: C.noteB, text: "next-intl: /si · /ta · /en", cue: "next-intl" },
    { t: "box", x: 680, y: 640, w: 330, h: 100, color: C.teal, label: "localStorage", cue: "local storage" },
    { t: "box", x: 1050, y: 640, w: 330, h: 100, color: C.teal, label: "IndexedDB", cue: "IndexedDB" },
    { t: "box", x: 1420, y: 640, w: 380, h: 100, color: C.leaf, label: "service worker", cue: "service worker" },
    { t: "box", x: 680, y: 830, w: 330, h: 100, color: C.saffron, label: "outbox", cue: "outbox" },
    { t: "arrow", x1: 1020, y1: 880, x2: 1400, y2: 880, color: C.saffron, cue: "sync" },
    { t: "text", x: 1420, y: 850, w: 400, size: 44, text: "server (online)", cue: "sync" },
  ],
  s04: [
    { t: "box", x: 120, y: 420, w: 380, h: 150, color: C.ink, label: "runJson(task)", cue: "one function" },
    { t: "arrow", x1: 510, y1: 495, x2: 720, y2: 330, color: C.teal, cue: "Meta" },
    { t: "box", x: 730, y: 250, w: 450, h: 140, color: C.teal, label: "Meta · muse-spark", cue: "Meta" },
    { t: "text", x: 1210, y: 260, w: 600, size: 40, color: C.grey, text: "30 s timeout · 1 retry", cue: "thirty" },
    { t: "note", x: 1210, y: 340, w: 560, h: 120, rot: -2, color: C.note, text: "JSON ✓ zod schema", cue: "zod" },
    { t: "text", x: 1210, y: 480, w: 600, size: 40, color: C.maroon, text: "invalid → “fix your JSON” once", cue: "fix" },
    { t: "arrow", x1: 955, y1: 400, x2: 955, y2: 600, color: C.maroon, cue: "still fails" },
    { t: "box", x: 730, y: 610, w: 450, h: 130, color: C.teal, label: "Meta · muse-spark 1.2", cue: "second Meta" },
    { t: "arrow", x1: 1190, y1: 675, x2: 1300, y2: 675, color: C.maroon, cue: "then OpenAI" },
    { t: "box", x: 1310, y: 610, w: 460, h: 130, color: C.saffron, label: "OpenAI · gpt-5-nano", cue: "then OpenAI" },
    { t: "arrow", x1: 955, y1: 750, x2: 955, y2: 860, color: C.maroon, cue: "everything fails" },
    { t: "box", x: 730, y: 870, w: 450, h: 120, color: C.leaf, label: "demo fixtures", cue: "demo" },
    { t: "img", src: "wali-thinking.png", x: 150, y: 640, w: 300, h: 300, frame: false, cue: "most important" },
  ],
  s05: [
    { t: "img", src: "discover.png", x: 110, y: 150, w: 400, h: 889, frame: true, rot: -2, cue: "Step one" },
    { t: "box", x: 620, y: 190, w: 330, h: 110, color: C.ink, label: "📷 photos", cue: "photographs" },
    { t: "arrow", x1: 960, y1: 245, x2: 1120, y2: 245, color: C.teal, cue: "vision" },
    { t: "box", x: 1130, y: 190, w: 560, h: 110, color: C.teal, label: "vision AI → materials", cue: "vision" },
    { t: "box", x: 620, y: 400, w: 1070, h: 140, color: C.ink, label: "plain code scores 47 products", cue: "plain code" },
    { t: "text", x: 640, y: 560, w: 1050, size: 40, color: C.grey, text: "materials · skills · time · budget · UN Comtrade growth", cue: "materials, skills" },
    { t: "arrow", x1: 1155, y1: 640, x2: 1155, y2: 720, color: C.saffron, cue: "shortlist" },
    { t: "box", x: 900, y: 730, w: 520, h: 110, color: C.saffron, label: "AI picks 3 from shortlist", cue: "three ideas" },
    { t: "note", x: 640, y: 880, w: 980, h: 120, rot: 1.5, color: C.note, text: "every number comes from data, never the model", cue: "every number" },
  ],
  s06: [
    { t: "box", x: 120, y: 200, w: 360, h: 120, color: C.ink, label: "Sri Lanka Customs", cue: "Official" },
    { t: "box", x: 120, y: 360, w: 360, h: 120, color: C.ink, label: "EDB", cue: "Export Development" },
    { t: "arrow", x1: 490, y1: 340, x2: 640, y2: 340, color: C.grey, cue: "split" },
    { t: "box", x: 650, y: 280, w: 300, h: 120, color: C.teal, label: "chunks", cue: "chunks" },
    { t: "note", x: 990, y: 270, w: 340, h: 130, rot: -2, color: C.noteB, text: "en · සිං · தமி", cue: "translated" },
    { t: "box", x: 1370, y: 280, w: 380, h: 120, color: C.saffron, label: "embeddings", cue: "embeddings" },
    { t: "box", x: 120, y: 620, w: 560, h: 120, color: C.maroon, label: "❓ maker’s question", cue: "question" },
    { t: "arrow", x1: 690, y1: 680, x2: 900, y2: 680, color: C.maroon, cue: "closest" },
    { t: "box", x: 910, y: 620, w: 420, h: 120, color: C.teal, label: "top-5 closest", cue: "closest" },
    { t: "arrow", x1: 1340, y1: 680, x2: 1450, y2: 680, color: C.teal, cue: "answer only" },
    { t: "box", x: 1460, y: 600, w: 330, h: 160, color: C.leaf, label: "answer + source chip", cue: "source chip" },
    { t: "note", x: 560, y: 840, w: 860, h: 130, rot: 1.2, color: C.note, text: "“I don’t know — please ask the EDB”", cue: "don't know" },
  ],
  s07: [
    { t: "img", src: "market.png", x: 1420, y: 140, w: 400, h: 889, frame: true, rot: 2, cue: "Step three" },
    { t: "line", d: "M150 520 L150 220 M150 520 L760 520", color: C.ink, cue: "line chart" },
    { t: "line", d: "M170 470 Q300 430 390 400 T560 330 T740 250", color: C.teal, cue: "five years" },
    { t: "text", x: 800, y: 230, w: 560, size: 42, text: "USA · France · Germany", cue: "top buying" },
    { t: "note", x: 800, y: 320, w: 520, h: 120, rot: -2, color: C.noteP, text: "best months: Nov–Dec, Mar–May", cue: "best months" },
    { t: "box", x: 150, y: 620, w: 420, h: 150, color: C.ink, label: "English listing", cue: "English listing" },
    { t: "box", x: 600, y: 620, w: 420, h: 150, color: C.teal, label: "සිංහල meaning", cue: "translation" },
    { t: "box", x: 150, y: 820, w: 520, h: 150, color: C.saffron, label: "poster = real photo + sharp", cue: "Posters" },
    { t: "text", x: 720, y: 860, w: 560, size: 46, color: C.maroon, text: "AI product photos", cue: "never generate" },
    { t: "cross", x: 710, y: 840, w: 440, h: 80, color: C.maroon, cue: "never generate" },
  ],
  s08: [
    { t: "text", x: 140, y: 180, w: 1600, size: 58, color: C.ink, text: "fair price = cost × (1 + margin) ÷ (1 − fees)", cue: "plain maths" },
    { t: "under", x: 140, y: 265, w: 1250, color: C.saffron, cue: "materials" },
    { t: "note", x: 1440, y: 160, w: 300, h: 120, rot: 3, color: C.noteB, text: "→ USD $", cue: "dollars" },
    { t: "box", x: 140, y: 400, w: 520, h: 170, color: C.ink, label: "💬 buyer message", cue: "buyer message" },
    { t: "arrow", x1: 670, y1: 450, x2: 820, y2: 400, color: C.grey, cue: "rules" },
    { t: "arrow", x1: 670, y1: 520, x2: 820, y2: 590, color: C.grey, cue: "AI classifier" },
    { t: "box", x: 830, y: 340, w: 360, h: 110, color: C.saffron, label: "rules", cue: "rules" },
    { t: "box", x: 830, y: 540, w: 360, h: 110, color: C.teal, label: "AI classifier", cue: "AI classifier" },
    { t: "box", x: 1260, y: 430, w: 300, h: 130, color: C.maroon, label: "max(risk)", cue: "higher risk" },
    { t: "img", src: "wali-warning.png", x: 1580, y: 360, w: 280, h: 280, frame: false, cue: "higher risk" },
    { t: "note", x: 300, y: 760, w: 1100, h: 150, rot: -1, color: C.note, text: "🔒 reply drafted → only Kamala approves & copies", cue: "reply" },
  ],
  s09: [
    { t: "img", src: "approvals.png", x: 120, y: 140, w: 400, h: 889, frame: true, rot: -2, cue: "Every draft" },
    { t: "box", x: 640, y: 220, w: 300, h: 110, color: C.ink, label: "created", cue: "lands" },
    { t: "arrow", x1: 950, y1: 275, x2: 1040, y2: 275, color: C.grey, cue: "history" },
    { t: "box", x: 1050, y: 220, w: 280, h: 110, color: C.saffron, label: "edited", cue: "history" },
    { t: "arrow", x1: 1340, y1: 275, x2: 1430, y2: 275, color: C.grey, cue: "history" },
    { t: "box", x: 1440, y: 220, w: 320, h: 110, color: C.leaf, label: "approved", cue: "history" },
    { t: "box", x: 640, y: 450, w: 1120, h: 240, color: C.teal, label: "co-op officer → every maker’s 4 steps", cue: "officers" },
    { t: "img", src: "wali-handshake.png", x: 1640, y: 740, w: 220, h: 220, frame: false, cue: "officers" },
    { t: "note", x: 760, y: 790, w: 860, h: 160, rot: -2, color: C.noteP, text: "HUMAN IN CONTROL", size: 72, cue: "proof" },
  ],
  s10: [
    { t: "img", src: "wali-base.png", x: 110, y: 200, w: 420, h: 420, frame: false, cue: "Wali" },
    { t: "text", x: 140, y: 650, w: 600, size: 42, text: "OpenAI Images API", cue: "Images" },
    { t: "box", x: 640, y: 200, w: 1100, h: 90, color: C.ink, cue: "budget" },
    { t: "bar", x: 645, y: 205, w: 1090 * (0.68 / 1.5), h: 80, color: C.leaf, cue: "sixty-eight" },
    { t: "text", x: 650, y: 310, w: 1100, size: 44, text: "$0.68 spent of the $1.50 cap", cue: "sixty-eight" },
    { t: "arrow", x1: 540, y1: 430, x2: 700, y2: 470, color: C.saffron, cue: "reference" },
    ...["wave", "thinking", "celebrate", "explore", "ship"].map((m, i) => ({ t: "img", src: `wali-${m}.png`, x: 710 + i * 210, y: 400, w: 190, h: 190, frame: false, cue: "reference" })),
    { t: "box", x: 640, y: 700, w: 420, h: 220, color: C.ink, label: "sprite sheet 4 × 2", cue: "sprite sheet" },
    { t: "arrow", x1: 1070, y1: 810, x2: 1190, y2: 810, color: C.grey, cue: "animated" },
    { t: "note", x: 1200, y: 690, w: 560, h: 240, rot: 1.5, color: C.noteB, text: "WebP (app) · GIF (share) · still (reduced motion)", cue: "animated WebP" },
  ],
  s11: [
    { t: "box", x: 120, y: 200, w: 640, h: 130, color: C.ink, label: "unit tests · demo mode · $0", cue: "Unit tests" },
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ t: "box", x: 120 + i * 108, y: 400, w: i > 3 ? 100 : 70, h: i > 3 ? 75 : 130, color: C.teal, cue: "Playwright" })),
    { t: "text", x: 120, y: 560, w: 660, size: 42, text: "Playwright · 6 screen sizes", cue: "Playwright" },
    { t: "line", d: "M900 900 L1750 900", color: C.ink, cue: "evaluation" },
    { t: "bar", x: 960, y: 900 - 0.43 * 560, w: 200, h: 0.43 * 560, color: C.saffron, cue: "rules alone" },
    { t: "text", x: 950, y: 900 - 0.43 * 560 - 80, w: 240, size: 44, text: "rules 43%", cue: "rules alone" },
    { t: "bar", x: 1260, y: 900 - 560, w: 200, h: 560, color: C.leaf, cue: "one hundred" },
    { t: "text", x: 1235, y: 900 - 560 - 80, w: 300, size: 44, text: "+AI 100%", cue: "one hundred" },
    { t: "text", x: 960, y: 930, w: 800, size: 36, color: C.grey, text: "scam recall on the test set", cue: "recall" },
    { t: "note", x: 120, y: 700, w: 640, h: 200, rot: -2, color: C.note, text: "coach 95% accurate · 100% “I don’t know” off-topic", cue: "coach" },
  ],
  s12: [
    { t: "box", x: 120, y: 300, w: 360, h: 140, color: C.teal, label: "🐳 Docker image", cue: "Docker" },
    { t: "arrow", x1: 490, y1: 370, x2: 640, y2: 370, color: C.grey, cue: "Cloud Build" },
    { t: "box", x: 650, y: 300, w: 360, h: 140, color: C.ink, label: "Cloud Build", cue: "Cloud Build" },
    { t: "arrow", x1: 1020, y1: 370, x2: 1170, y2: 370, color: C.grey, cue: "Cloud Run" },
    { t: "box", x: 1180, y: 290, w: 520, h: 160, color: C.leaf, label: "Cloud Run · Mumbai", cue: "Cloud Run" },
    { t: "note", x: 1200, y: 500, w: 480, h: 120, rot: 2, color: C.noteB, text: "🔑 Secret Manager", cue: "Secret" },
    { t: "text", x: 650, y: 530, w: 520, size: 46, color: C.leaf, text: "/api/health ✓", cue: "health" },
    { t: "text", x: 120, y: 720, w: 1200, size: 110, font: "head", color: C.maroon, text: "Ratakata — for the world", cue: "Welcome" },
    { t: "under", x: 120, y: 860, w: 1050, color: C.saffron, cue: "world" },
    { t: "img", src: "wali-celebrate.png", x: 1420, y: 640, w: 380, h: 380, frame: false, cue: "Welcome" },
  ],
};

// ---------- element → markup + tween ----------
function render(scene, dur) {
  const els = S[scene.id];
  let svg = "";
  let html = "";
  const tweens = [];
  els.forEach((e, i) => {
    const id = `${scene.id}-e${i}`;
    const at = cueTime(scene, e.cue, dur).toFixed(2);
    const draw = (sel, d = 0.7) => tweens.push(`tl.fromTo("${sel}", { strokeDashoffset: (k, el) => el.getTotalLength() }, { strokeDashoffset: 0, duration: ${d}, ease: "power1.inOut" }, ${at});`);
    const pop = (sel, d = 0.45) => tweens.push(`tl.fromTo("${sel}", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: ${d}, ease: "power2.out" }, ${at});`);
    if (e.t === "box") {
      svg += `<path id="${id}" class="ink" d="${boxPath(e.x, e.y, e.w, e.h)}" stroke="${e.color}" stroke-width="5"/>`;
      draw(`#${id}`, 0.8);
      if (e.label) {
        html += `<div id="${id}-l" class="label" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;color:${e.color}">${esc(e.label)}</div>`;
        tweens.push(`tl.fromTo("#${id}-l", { opacity: 0 }, { opacity: 1, duration: 0.4 }, ${(+at + 0.45).toFixed(2)});`);
      }
    } else if (e.t === "arrow") {
      svg += `<path id="${id}" class="ink" d="${linePath(e.x1, e.y1, e.x2, e.y2)}" stroke="${e.color}" stroke-width="5"/><path id="${id}-h" class="ink" d="${arrowHead(e.x1, e.y1, e.x2, e.y2)}" stroke="${e.color}" stroke-width="5"/>`;
      draw(`#${id}`, 0.5);
      tweens.push(`tl.fromTo("#${id}-h", { strokeDashoffset: (k, el) => el.getTotalLength() }, { strokeDashoffset: 0, duration: 0.2 }, ${(+at + 0.45).toFixed(2)});`);
    } else if (e.t === "line") {
      svg += `<path id="${id}" class="ink" d="${e.d}" stroke="${e.color}" stroke-width="6"/>`;
      draw(`#${id}`, 1.1);
    } else if (e.t === "under") {
      svg += `<path id="${id}" class="ink" d="M${e.x} ${e.y} Q${e.x + e.w / 2} ${e.y + 14} ${e.x + e.w} ${e.y - 4}" stroke="${e.color}" stroke-width="9" opacity="0.85"/>`;
      draw(`#${id}`, 0.6);
    } else if (e.t === "cross") {
      svg += `<path id="${id}" class="ink" d="M${e.x} ${e.y} L${e.x + e.w} ${e.y + e.h} M${e.x} ${e.y + e.h} L${e.x + e.w} ${e.y}" stroke="${e.color}" stroke-width="9"/>`;
      draw(`#${id}`, 0.5);
    } else if (e.t === "dot") {
      svg += `<circle id="${id}" cx="${e.x}" cy="${e.y}" r="${e.r}" fill="${e.color}"/>`;
      tweens.push(`tl.fromTo("#${id}", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, ${at});`);
    } else if (e.t === "bar") {
      svg += `<rect id="${id}" x="${e.x}" y="${e.y}" width="${e.w}" height="${e.h}" fill="${e.color}" opacity="0.85" rx="6"/>`;
      tweens.push(`tl.fromTo("#${id}", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.8, ease: "power2.out" }, ${at});`);
    } else if (e.t === "text") {
      html += `<div id="${id}" class="txt ${e.font === "head" ? "head" : ""}" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;font-size:${e.size}px;color:${e.color ?? C.ink}">${esc(e.text)}</div>`;
      pop(`#${id}`);
    } else if (e.t === "note") {
      html += `<div id="${id}" class="note" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;background:${e.color};font-size:${e.size ?? 44}px"><span>${esc(e.text)}</span></div>`;
      tweens.push(`tl.fromTo("#${id}", { opacity: 0, scale: 0.85, rotation: ${(e.rot ?? 0) - 6} }, { opacity: 1, scale: 1, rotation: ${e.rot ?? 0}, duration: 0.5, ease: "back.out(1.6)" }, ${at});`);
    } else if (e.t === "img") {
      html += `<img id="${id}" class="pic ${e.frame ? "framed" : ""}" src="assets/img/${e.src}" alt="" style="left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px"/>`;
      tweens.push(`tl.fromTo("#${id}", { opacity: 0, scale: 0.92, rotation: ${(e.rot ?? 0) - 3} }, { opacity: 1, scale: 1, rotation: ${e.rot ?? 0}, duration: 0.6, ease: "power2.out" }, ${at});`);
    }
  });
  return { svg, html, tweens };
}

const scenes = N.scenes.map((s, i) => ({ ...s, n: i + 1, dur: DUR[s.id] + PAD }));
let t = 0;
for (const s of scenes) {
  s.start = +t.toFixed(2);
  t += s.dur;
}
const total = +t.toFixed(2);

for (const s of scenes) {
  seed = 7 + s.n * 101;
  const { svg, html, tweens } = render(s, DUR[s.id]);
  const file = `<template>
  <style>
    @font-face { font-family: "Caveat"; src: url("assets/fonts/Caveat.woff2") format("woff2"); font-weight: 700; }
    @font-face { font-family: "Patrick Hand"; src: url("assets/fonts/PatrickHand.woff2") format("woff2"); }
    #root { position: absolute; inset: 0; font-family: "Patrick Hand", sans-serif; color: ${C.ink}; }
    #${s.id}-board { position: absolute; inset: 0; }
    #${s.id}-root { font-family: "Patrick Hand", sans-serif; color: ${C.ink}; }
    #${s.id}-root .ink { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 4000; }
    #${s.id}-root .label { position: absolute; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 44px; line-height: 1.1; padding: 0 18px; }
    #${s.id}-root .txt { position: absolute; line-height: 1.15; }
    #${s.id}-root .txt.head { font-family: "Caveat", "Patrick Hand", sans-serif; font-weight: 700; }
    #${s.id}-root .note { position: absolute; display: flex; align-items: center; justify-content: center; text-align: center; padding: 16px 26px; line-height: 1.15; box-shadow: 4px 6px 0 rgba(30,26,23,.12); }
    #${s.id}-root .pic { position: absolute; object-fit: contain; }
    #${s.id}-root .pic.framed { object-fit: cover; object-position: top; border: 6px solid #fff; box-shadow: 0 10px 30px rgba(30,26,23,.22); border-radius: 10px; }
    #${s.id}-root .chap { position: absolute; left: 110px; top: 46px; font-family: "Caveat", sans-serif; font-weight: 700; font-size: 64px; color: ${C.maroon}; }
    #${s.id}-root .num { position: absolute; right: 110px; top: 54px; font-size: 40px; color: ${C.grey}; }
  </style>
  <div id="${s.id}" data-composition-id="${s.id}" data-width="1920" data-height="1080" data-layout-allow-overlap>
    <div id="${s.id}-root" style="position:absolute;inset:0">
      <div id="${s.id}-chap" class="chap">${esc(s.title)}</div>
      <div id="${s.id}-num" class="num">${s.n} / ${scenes.length}</div>
      <svg id="${s.id}-board" viewBox="0 0 1920 1080" width="1920" height="1080" data-layout-ignore>${svg}</svg>
      ${html}
    </div>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    tl.fromTo("#${s.id}-chap", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.5, ease: "power2.out" }, 0.1);
    tl.fromTo("#${s.id}-num", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.2);
    ${tweens.join("\n    ")}
    tl.to("#${s.id}-root", { opacity: 0, duration: 0.35 }, ${(s.dur - 0.4).toFixed(2)});
    window.__timelines["${s.id}"] = tl;
  </script>
</template>
`;
  writeFileSync(join(DIR, "compositions", `${s.id}.html`), file);
}

const index = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>How Ratakata is built — team tutorial</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: #FAF7F0; }
      #board-bg {
        position: absolute; inset: 0;
        background-color: #FAF7F0;
        background-image: linear-gradient(rgba(14,94,99,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(14,94,99,.06) 1px, transparent 1px);
        background-size: 48px 48px;
        box-shadow: inset 0 0 0 18px #E9E1D0, inset 0 0 0 22px #CDBF9F;
      }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="1920" data-height="1080">
      <div id="board-bg"></div>
${scenes
  .map(
    (s) => `      <div id="${s.id}" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${s.start}" data-duration="${s.dur.toFixed(2)}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <audio id="${s.id}-voice" class="clip" src="assets/voice/${s.id}.mp3" data-start="${(s.start + 0.2).toFixed(2)}" data-duration="${DUR[s.id].toFixed(2)}" data-track-index="2" data-volume="1"></audio>`,
  )
  .join("\n")}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
writeFileSync(join(DIR, "index.html"), index);
console.log(`Wrote ${scenes.length} scenes, total ${total} s`);
