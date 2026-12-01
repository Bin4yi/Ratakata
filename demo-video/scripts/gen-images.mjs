// Generates the demo video's story images with the Meta API image model (muse-image-1.0).
// Skips images that already exist. Usage: node scripts/gen-images.mjs  (reads ../.env)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const env = Object.fromEntries(
  readFileSync(join(process.cwd(), "..", ".env"), "utf8")
    .split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);
const BASE = (env.META_API_BASE_URL || env.META_BASE_URL || "https://api.meta.ai/v1").replace(/\/$/, "");
const OUT = join(process.cwd(), "public", "img");
mkdirSync(OUT, { recursive: true });

const RULES = "No text, no letters, no logos, no flags, no religious symbols. Warm natural light, authentic, dignified, editorial photography.";
const IMAGES = {
  "kamala-sewing": `A Sri Lankan woman in her forties, wearing a simple cotton dress, smiling while sewing a colourful tote bag from an old maroon and saffron silk sari on a manual sewing machine, on the veranda of a village house in Kalutara with coconut palms behind. ${RULES}`,
  "materials": `Top-down view of coconut husks, polished coconut shells and neatly folded colourful old silk saris arranged on a woven palm-leaf mat, Sri Lankan village, soft morning light. ${RULES}`,
  "middleman": `A small roadside craft stall in rural Sri Lanka, handmade baskets, batik cloth and coir items stacked high, late afternoon light, a quiet empty road, slightly melancholic mood. ${RULES}`,
  "parcel-abroad": `A brown paper parcel tied with string, a colourful sari tote bag peeking out, resting on the doorstep of a townhouse in a European city, autumn light, a hand reaching to pick it up. ${RULES}`,
  "coir-pots": `Natural coconut coir plant pots with small green seedlings in a row on a wooden table in a bright greenhouse, close-up product photography. ${RULES}`,
};

for (const [name, prompt] of Object.entries(IMAGES)) {
  const file = join(OUT, `${name}.png`);
  if (existsSync(file)) {
    console.log(`skip ${name}`);
    continue;
  }
  const res = await fetch(`${BASE}/images/generations`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.META_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "muse-image-1.0", prompt, size: name === "middleman" || name === "parcel-abroad" || name === "materials" ? "1536x1024" : "1024x1024", n: 1 }),
  });
  const j = await res.json();
  if (!res.ok || !j.data?.[0]?.b64_json) {
    console.log(`✗ ${name}: ${JSON.stringify(j.error ?? j).slice(0, 200)}`);
    continue;
  }
  writeFileSync(file, Buffer.from(j.data[0].b64_json, "base64"));
  console.log(`✓ ${name} (${j.size ?? ""})`);
}
