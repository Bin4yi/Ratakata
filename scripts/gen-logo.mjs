// Generates Ratakata logo candidates (a Sri Lanka island mark) with the Meta image model.
// Usage: node scripts/gen-logo.mjs [count]   (reads .env; writes assets-src/logo/candidate-N.png)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const env = Object.fromEntries(
  readFileSync(join(process.cwd(), ".env"), "utf8")
    .split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const BASE = (env.META_API_BASE_URL || env.META_BASE_URL || "https://api.meta.ai/v1").replace(/\/$/, "");
const OUT = join(process.cwd(), "assets-src", "logo");
mkdirSync(OUT, { recursive: true });

const PROMPTS = [
  "Minimal flat vector app logo: the silhouette of the island of Sri Lanka (teardrop shape, pointed tip at the north, wider rounded south), filled with a warm gradient from deep maroon #7A1F2B at the bottom to saffron #E3A21A at the top. Inside the island, a small cream-coloured lotus flower near the centre. Clean smooth edges, centred, plain pure white background, no text, no letters, no border, no shadow.",
  "Flat geometric logo mark: the island of Sri Lanka as a solid maroon #7A1F2B shape, with a curved saffron #E3A21A thread line running through it like a stitch, ending in a small needle eye at the top, suggesting handmade craft travelling to the world. Plain pure white background, centred, no text, no letters, no shadow.",
  "Simple modern emblem: the island of Sri Lanka in deep maroon #7A1F2B, with a small saffron #E3A21A arrow-shaped leaf rising from it to the upper right, suggesting export and growth. Flat vector, smooth edges, plain pure white background, centred, no text, no letters, no shadow.",
];

const count = Number(process.argv[2] || PROMPTS.length);
for (let i = 0; i < count; i++) {
  const prompt = PROMPTS[i % PROMPTS.length];
  const res = await fetch(`${BASE}/images/generations`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.META_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "muse-image-1.0", prompt, size: "1024x1024", n: 1 }),
  });
  const j = await res.json();
  if (!res.ok || !j.data?.[0]?.b64_json) {
    console.log(`✗ ${i + 1}: ${JSON.stringify(j.error ?? j).slice(0, 200)}`);
    continue;
  }
  writeFileSync(join(OUT, `candidate-${i + 1}.png`), Buffer.from(j.data[0].b64_json, "base64"));
  console.log(`✓ candidate-${i + 1}`);
}
