/**
 * Draws the demo "product photo" for Kamala's story in code: an abstract sari-tote shape with a
 * fabric pattern, clearly labelled "DEMO PHOTO". It is not a fake product photo; replace it with a
 * real photo of a real product. Usage: npx tsx scripts/make-demo-photo.ts
 */
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const W = 900;
const H = 900;
const stripes = Array.from({ length: 14 }, (_, i) => `<rect x="${210 + i * 34}" y="300" width="18" height="470" fill="${i % 3 === 0 ? "#E3A21A" : i % 3 === 1 ? "#E58FA6" : "#0E5E63"}" opacity="0.85"/>`).join("");
const dots = Array.from({ length: 60 }, (_, i) => `<circle cx="${230 + (i % 10) * 46}" cy="${330 + Math.floor(i / 10) * 70}" r="6" fill="#F5EBD7" opacity="0.9"/>`).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<defs><clipPath id="bag"><path d="M190 290 H710 L680 790 Q450 820 220 790 Z"/></clipPath></defs>
<rect width="100%" height="100%" fill="#d9c7a3"/>
<rect y="640" width="100%" height="260" fill="#b99a6b"/>
<path d="M320 300 C320 150 580 150 580 300" fill="none" stroke="#7A1F1F" stroke-width="26" stroke-linecap="round"/>
<g clip-path="url(#bag)"><rect x="150" y="280" width="600" height="560" fill="#9b2335"/>${stripes}${dots}
<path d="M190 520 Q450 470 710 520" stroke="#E3A21A" stroke-width="14" fill="none"/></g>
<rect x="24" y="24" width="250" height="52" rx="10" fill="#1E1A17" opacity="0.8"/>
<text x="149" y="58" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">DEMO PHOTO</text>
</svg>`;

mkdirSync("public/demo", { recursive: true });
sharp(Buffer.from(svg))
  .jpeg({ quality: 78 })
  .toFile("public/demo/kamala-tote-demo.jpg")
  .then((i) => console.log("written", i.size, "bytes"));
