/** Writes docs/ASSETS.md from the ledger and the asset manifests. Usage: npx tsx scripts/write-assets-doc.ts */
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const ledger = JSON.parse(readFileSync("scripts/.asset-ledger.json", "utf8")) as {
  model: string;
  transparency?: string;
  entries: { name: string; size: string; quality: string; endpoint: string; costUsd: number; costSource: string; usage?: { input_tokens?: number; output_tokens?: number } }[];
  dropped: string[];
  failures: { name: string; error: string }[];
  notes: string[];
};
const wali = JSON.parse(readFileSync("public/assets/wali/manifest.json", "utf8")).moods as Record<string, { webpKb?: number; gifKb?: number; stillKb: number; frames?: number; w: number }>;
const other = existsSync("public/assets/manifest.json") ? (JSON.parse(readFileSync("public/assets/manifest.json", "utf8")).assets as Record<string, { files: string[]; kb: number[]; type: string }>) : {};

const USED: Record<string, string> = {
  base: "Approvals header, gallery; reference image for every other Wali asset",
  wave: "Onboarding, Home hero greeting, 'Wali presents' animated post",
  thinking: "Replaces the spinner on AI calls longer than 1 s",
  celebrate: "Approvals after approving a draft",
  warning: "High-risk scam result (Sell)",
  idea: "Discover results header",
  explore: "Step 1 intro + Home step card",
  learn: "Step 2 intro + Home step card",
  market: "Step 3 intro + Home step card",
  ship: "Step 4 intro + Home step card",
  camera: "Discover photo question",
  listen: "Reserved for voice input (not built yet)",
  handshake: "Co-op officer dashboard",
  oops: "Error / AI failure messages",
  sleep: "Empty states (no products, no project)",
  language: "Onboarding language picker",
};
const cost = (name: string) => ledger.entries.filter((e) => e.name === name).reduce((s, e) => s + e.costUsd, 0);
const total = ledger.entries.reduce((s, e) => s + e.costUsd, 0);

let md = `# Assets

Image model: **${ledger.model}** (OpenAI Images API). Transparency method: **${ledger.transparency === "api" ? "API `background: \"transparent\"` (worked)" : "green screen + local chroma key"}**. Costs are computed from the \`usage\` returned by the API (\`scripts/.asset-ledger.json\`).

## Wali (mascot)

| Asset | Type | Frames | WebP (UI) | GIF (social) | Still PNG | Used in | Real cost |
|---|---|---|---|---|---|---|---|
`;
for (const [mood, m] of Object.entries(wali)) {
  md += `| wali-${mood} | ${m.webpKb ? "animated" : "still"} | ${m.frames ?? "–"} | ${m.webpKb ? `${m.webpKb} KB` : "–"} | ${m.gifKb ? `${m.gifKb} KB` : "–"} | ${m.stillKb} KB | ${USED[mood] ?? ""} | $${cost(`wali-${mood}`).toFixed(4)} |\n`;
}
md += `\n## Illustrations and heroes\n\n| Asset | Type | Files (KB) | Real cost |\n|---|---|---|---|\n`;
for (const [name, a] of Object.entries(other)) md += `| ${name} | ${a.type} | ${a.files.map((f, i) => `${f.split("/").pop()} ${a.kb[i]}`).join(", ")} | $${cost(name).toFixed(4)} |\n`;
md += `\n## Made in code (no cost)

| Asset | How |
|---|---|
| Liyawela, palapethi, lotus rosette, Beeralu lace, batik crackle, vine-to-circuit | Inline SVG components (\`components/patterns\`) |
| Vine growth, lotus bloom, falling petals, petal progress, count-up, lace shimmer, batik reveal, approval stamp | CSS/SVG animations (\`app/globals.css\`) |
| PWA icons (192, 512, maskable, apple-touch) | \`scripts/make-icons.ts\` |
| Static posters (square, story, Facebook) and animated posts (pattern reveal, slow zoom, Wali presents) | \`lib/media/poster.ts\` from the maker's real photo |
| Demo product photo (labelled "DEMO PHOTO") | \`scripts/make-demo-photo.ts\` |

## Not generated (by decision)

- \`step-1…4\` — replaced by the Wali step animations (follow-up brief).
- \`empty-projects\`, \`empty-approvals\` — replaced by \`wali-sleep\`.
- \`app-icon-base\` — the icons are drawn in code instead.
${ledger.dropped.length ? `- Dropped for budget: ${ledger.dropped.join(", ")}.` : "- Nothing had to be dropped for budget."}
${ledger.failures.length ? `\nFailures (retried once): ${ledger.failures.map((f) => f.name).join(", ")}.` : ""}

## Spend

| | |
|---|---|
| Images generated | ${ledger.entries.length} |
| **Total spend** | **$${total.toFixed(4)}** of the $1.50 cap |
`;
writeFileSync("docs/ASSETS.md", md);
console.log(`docs/ASSETS.md written — total $${total.toFixed(4)}`);
