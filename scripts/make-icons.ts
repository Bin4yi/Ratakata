/**
 * Renders the PWA icons from code (a lotus rosette of liyawela petals with a circuit node), so the
 * icons are crisp at every size and cost nothing. Usage: npx tsx scripts/make-icons.ts
 */
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "public", "icons");
mkdirSync(OUT, { recursive: true });

function svg(size: number, { maskable = false } = {}) {
  const pad = maskable ? 0.2 : 0.08; // maskable icons keep content inside the safe zone
  const r = (size / 2) * (1 - pad);
  const c = size / 2;
  const petals = Array.from({ length: 8 }, (_, i) => {
    const a = (i * 45 * Math.PI) / 180;
    const fill = i % 2 ? "#E58FA6" : "#E3A21A";
    return `<path transform="rotate(${i * 45} ${c} ${c})" d="M${c} ${c - r * 0.92} C${c + r * 0.22} ${c - r * 0.6} ${c + r * 0.22} ${c - r * 0.32} ${c} ${c - r * 0.16} C${c - r * 0.22} ${c - r * 0.32} ${c - r * 0.22} ${c - r * 0.6} ${c} ${c - r * 0.92}z" fill="${fill}" data-a="${a}"/>`;
  }).join("");
  const nodes = [0, 90, 180, 270]
    .map((deg) => {
      const a = (deg * Math.PI) / 180;
      const x = c + Math.cos(a) * r * 0.16;
      const y = c + Math.sin(a) * r * 0.16;
      return `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="#F5EBD7" stroke-width="${size * 0.008}"/>`;
    })
    .join("");
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${maskable ? 0 : size * 0.22}" fill="#7A1F1F"/>
  ${petals}
  <circle cx="${c}" cy="${c}" r="${r * 0.14}" fill="#0E5E63" stroke="#F5EBD7" stroke-width="${size * 0.012}"/>
  ${nodes}
  <circle cx="${c}" cy="${c}" r="${r * 0.045}" fill="#E3A21A"/>
</svg>`);
}

async function main() {
  await sharp(svg(192)).png().toFile(join(OUT, "icon-192.png"));
  await sharp(svg(512)).png().toFile(join(OUT, "icon-512.png"));
  await sharp(svg(512, { maskable: true })).png().toFile(join(OUT, "maskable-512.png"));
  await sharp(svg(180, { maskable: true })).png().toFile(join(OUT, "apple-touch-icon.png"));
  await sharp(svg(48)).png().toFile(join(OUT, "favicon-48.png"));
  console.log("icons written to public/icons");
}
main();
