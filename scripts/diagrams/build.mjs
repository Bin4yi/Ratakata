// Builds the README architecture diagrams (docs/diagrams/*.html) in the diagram-design style
// (https://github.com/cathrynlavery/diagram-design, MIT) with the Ratakata palette.
// Usage: node scripts/diagrams/build.mjs   then   node scripts/diagrams/export.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "docs", "diagrams");
mkdirSync(OUT, { recursive: true });

// Ratakata skin (app/globals.css): ola paper, ink, maroon accent, peacock link.
const C = {
  paper: "#fffaf0",
  ink: "#1e1a17",
  muted: "#5a4d40",
  soft: "#6b5a48",
  accent: "#7a1f1f",
  link: "#0e5e63",
  ink02: "rgba(30,26,23,0.02)",
  ink05: "rgba(30,26,23,0.05)",
  ink10: "rgba(30,26,23,0.10)",
  ink30: "rgba(30,26,23,0.30)",
  ink40: "rgba(30,26,23,0.40)",
};
const F = {
  sans: "'Geist', system-ui, sans-serif",
  mono: "'Geist Mono', ui-monospace, monospace",
};
const g4 = (n) => Math.ceil(n / 4) * 4;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const KIND = {
  focal: { fill: "rgba(122,31,31,0.07)", stroke: C.accent, tag: C.accent, tagStroke: "rgba(122,31,31,0.50)" },
  backend: { fill: "#ffffff", stroke: C.ink, tag: C.ink, tagStroke: C.ink40 },
  store: { fill: C.ink05, stroke: C.muted, tag: C.muted, tagStroke: "rgba(90,77,64,0.50)" },
  external: { fill: "rgba(14,94,99,0.07)", stroke: C.link, tag: C.link, tagStroke: "rgba(14,94,99,0.50)" },
  cloud: { fill: "rgba(30,26,23,0.03)", stroke: C.ink30, tag: C.soft, tagStroke: "rgba(30,26,23,0.22)" },
  input: { fill: "rgba(90,77,64,0.10)", stroke: C.soft, tag: C.soft, tagStroke: "rgba(107,90,72,0.40)" },
};

function node({ x, y, w, h = 64, tag, name, sub, kind = "backend", rx = 6 }) {
  const k = KIND[kind];
  const cx = x + w / 2;
  const tw = tag ? g4(tag.length * 5.6 + 10) : 0;
  const nameY = sub ? y + h / 2 + 4 : y + h / 2 + (tag ? 8 : 4);
  return `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${C.paper}"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${k.fill}" stroke="${k.stroke}" stroke-width="1"/>
  ${tag ? `<rect x="${x + 8}" y="${y + 6}" width="${tw}" height="12" rx="2" fill="transparent" stroke="${k.tagStroke}" stroke-width="0.8"/>
  <text x="${x + 8 + tw / 2}" y="${y + 15}" fill="${k.tag}" font-size="7" font-family="${F.mono}" text-anchor="middle" letter-spacing="0.08em">${esc(tag)}</text>` : ""}
  <text x="${cx}" y="${nameY}" fill="${C.ink}" font-size="12" font-weight="600" font-family="${F.sans}" text-anchor="middle">${esc(name)}</text>
  ${sub ? `<text x="${cx}" y="${nameY + 16}" fill="${C.muted}" font-size="9" font-family="${F.mono}" text-anchor="middle">${esc(sub)}</text>` : ""}`;
}

function diamond({ cx, cy, hw = 88, hh = 48, name, sub, kind = "backend" }) {
  const k = KIND[kind];
  const pts = `${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}`;
  const nameY = sub ? cy : cy + 4;
  return `
  <polygon points="${pts}" fill="${C.paper}"/>
  <polygon points="${pts}" fill="${k.fill}" stroke="${k.stroke}" stroke-width="1"/>
  <text x="${cx}" y="${nameY}" fill="${C.ink}" font-size="12" font-weight="600" font-family="${F.sans}" text-anchor="middle">${esc(name)}</text>
  ${sub ? `<text x="${cx}" y="${nameY + 15}" fill="${C.muted}" font-size="9" font-family="${F.mono}" text-anchor="middle">${esc(sub)}</text>` : ""}`;
}

const STROKE = {
  muted: { color: C.muted, w: 1.2, marker: "arrow" },
  accent: { color: C.accent, w: 1.4, marker: "arrow-accent" },
  link: { color: C.link, w: 1.2, marker: "arrow-link" },
};
function arrow(d, style = "muted", { dashed = false, marker = true } = {}) {
  const s = STROKE[style];
  return `
  <path d="${d}" fill="none" stroke="${s.color}" stroke-width="${dashed ? 1 : s.w}"${dashed ? ' stroke-dasharray="4,3"' : ""}${marker ? ` marker-end="url(#${s.marker})"` : ""}/>`;
}

/** Arrow label: mask centred on (cx, cy), text in the arrow's colour. */
function label(cx, cy, text, style = "muted") {
  const w = g4(text.length * 5.44 + 10);
  const color = style === "muted" ? C.soft : STROKE[style].color;
  return `
  <rect x="${cx - w / 2}" y="${cy - 6}" width="${w}" height="12" rx="2" fill="${C.paper}"/>
  <text x="${cx}" y="${cy + 3}" fill="${color}" font-size="8" font-family="${F.mono}" text-anchor="middle" letter-spacing="0.06em">${esc(text)}</text>`;
}

function zone({ x, y, w, h, text }) {
  const lw = g4(text.length * 5.3 + 12);
  return `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${C.ink02}" stroke="${C.ink10}" stroke-width="0.8"/>
  <rect x="${x + 12}" y="${y + 4}" width="${lw}" height="12" rx="2" fill="${C.paper}"/>
  <text x="${x + 12 + lw / 2}" y="${y + 13}" fill="${C.soft}" font-size="7" font-family="${F.mono}" text-anchor="middle" letter-spacing="0.14em">${esc(text)}</text>`;
}

function legend(y, width, items) {
  let x = 40;
  const parts = [
    `<line x1="32" y1="${y}" x2="${width - 32}" y2="${y}" stroke="${C.ink10}" stroke-width="0.8"/>`,
    `<text x="40" y="${y + 18}" fill="${C.muted}" font-size="8" font-family="${F.mono}" letter-spacing="0.18em">LEGEND</text>`,
  ];
  const iy = y + 36;
  for (const it of items) {
    if (it.box) {
      const k = KIND[it.box];
      parts.push(`<rect x="${x}" y="${iy - 8}" width="14" height="10" rx="${it.oval ? 5 : 2}" fill="${k.fill}" stroke="${k.stroke}" stroke-width="1"/>`);
    } else {
      const s = STROKE[it.line];
      parts.push(`<line x1="${x}" y1="${iy - 3}" x2="${x + 24}" y2="${iy - 3}" stroke="${s.color}" stroke-width="${it.dashed ? 1 : s.w}"${it.dashed ? ' stroke-dasharray="4,3"' : ""} marker-end="url(#${s.marker})"/>`);
    }
    const tx = x + (it.box ? 20 : 32);
    parts.push(`<text x="${tx}" y="${iy}" fill="${C.muted}" font-size="9" font-family="${F.sans}">${esc(it.text)}</text>`);
    x = tx + it.text.length * 5.4 + 28;
  }
  return parts.join("\n  ");
}

function page({ slug, eyebrow, title, desc, w, h, body, top = 0 }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ratakata · ${esc(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Geist', system-ui, sans-serif; background: ${C.paper}; color: ${C.ink}; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 3rem 2rem; }
    .frame { max-width: ${w + 80}px; width: 100%; }
    .eyebrow { font-family: 'Geist Mono', ui-monospace, monospace; font-size: 0.66rem; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase; color: ${C.muted}; margin-bottom: 0.5rem; }
    h1 { font-family: 'Instrument Serif', serif; font-size: clamp(1.5rem, 2.4vw + 0.75rem, 2rem); font-weight: 400; letter-spacing: -0.02em; line-height: 1.15; margin-bottom: 1.5rem; }
    .diagram-container { width: 100%; overflow-x: auto; }
    svg { width: 100%; min-width: ${w}px; aspect-ratio: ${w} / ${h - top}; display: block; }
  </style>
</head>
<body>
  <div class="frame">
    <p class="eyebrow">${esc(eyebrow)}</p>
    <h1>${esc(title)}</h1>
    <div class="diagram-container">
    <svg viewBox="0 ${top} ${w} ${h - top}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${slug}-title ${slug}-desc">
  <title id="${slug}-title">${esc(title)}</title>
  <desc id="${slug}-desc">${esc(desc)}</desc>
  <defs>
    <marker id="arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${C.muted}"/></marker>
    <marker id="arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${C.accent}"/></marker>
    <marker id="arrow-link" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${C.link}"/></marker>
  </defs>
  <rect x="0" y="${top}" width="${w}" height="${h - top}" fill="${C.paper}"/>
${body}
    </svg>
    </div>
  </div>
</body>
</html>
`;
}

// ── 1. System architecture ────────────────────────────────────────────────────────────────
{
  const W = 960, H = 492;
  const body = [
    zone({ x: 32, y: 132, w: 200, h: 276, text: "PHONE · OFFLINE FIRST" }),
    zone({ x: 272, y: 132, w: 496, h: 276, text: "GOOGLE CLOUD RUN · NEXT.JS" }),
    zone({ x: 784, y: 132, w: 160, h: 276, text: "AI MODELS" }),
    // arrows first
    arrow("M 132,228 V 320"),
    arrow("M 208,196 H 296", "link"),
    arrow("M 208,352 H 248 Q 256,352 256,344 V 228 Q 256,220 264,220 H 296", "muted", { dashed: true }),
    arrow("M 448,208 H 560"),
    arrow("M 336,240 V 336"),
    arrow("M 372,240 V 284 Q 372,292 380,292 H 496 Q 504,292 504,300 V 336"),
    arrow("M 408,240 V 260 Q 408,268 416,268 H 640 Q 648,268 648,276 V 336"),
    arrow("M 712,196 H 808", "accent"),
    arrow("M 712,220 H 740 Q 748,220 748,228 V 344 Q 748,352 756,352 H 808", "muted", { dashed: true }),
    label(90, 274, "SAVE FIRST"),
    label(208, 298, "OUTBOX SYNC"),
    label(244, 182, "HTTPS", "link"),
    label(504, 194, "ASK"),
    label(760, 182, "PRIMARY", "accent"),
    label(790, 284, "ON FAILURE"),
    // nodes
    node({ x: 56, y: 164, w: 152, tag: "PWA", name: "Maker's phone", sub: "Next.js PWA · si/ta/en", kind: "input" }),
    node({ x: 56, y: 320, w: 152, tag: "STORE", name: "On-device store", sub: "localStorage · outbox", kind: "store" }),
    node({ x: 296, y: 176, w: 152, tag: "API", name: "API routes", sub: "/api/* · zod · services" }),
    node({ x: 560, y: 176, w: 152, tag: "AI", name: "AI router", sub: "timeout · retry · zod", kind: "focal" }),
    node({ x: 296, y: 336, w: 128, tag: "CODE", name: "Plain code", sub: "price · scam rules" }),
    node({ x: 440, y: 336, w: 128, tag: "DATA", name: "Data snapshots", sub: "Comtrade · RAG index", kind: "store" }),
    node({ x: 584, y: 336, w: 128, tag: "DB", name: "Database", sub: "Prisma · SQLite/PG", kind: "store" }),
    node({ x: 808, y: 164, w: 128, tag: "LLM", name: "Google Gemini", sub: "3.8 flash · embed", kind: "external" }),
    node({ x: 808, y: 320, w: 128, tag: "LLM", name: "Fallbacks", sub: "Meta · OpenAI · demo", kind: "cloud" }),
    legend(428, W, [
      { box: "input", text: "Maker's device" },
      { box: "focal", text: "Only door to a model" },
      { box: "external", text: "Google service" },
      { box: "store", text: "Stored data" },
      { box: "cloud", text: "Other providers" },
      { line: "accent", text: "Primary path" },
      { line: "muted", dashed: true, text: "Async / fallback" },
    ]),
  ].join("\n");
  writeFileSync(
    join(OUT, "architecture.html"),
    page({
      slug: "architecture",
      eyebrow: "Architecture · Ratakata",
      title: "How Ratakata fits together",
      desc: "The maker's phone saves everything locally and syncs through an outbox to Next.js API routes on Google Cloud Run, which use plain code, data snapshots and a database, and reach Google Gemini through one AI router with Meta, OpenAI and demo fixtures as fallbacks.",
      w: W,
      top: 108,
      h: H,
      body,
    }),
  );
}

// ── 2. AI router (flowchart) ──────────────────────────────────────────────────────────────
{
  const W = 840, H = 900;
  const body = [
    arrow("M 300,88 V 128"),
    arrow("M 300,192 V 232"),
    arrow("M 300,296 V 336"),
    arrow("M 388,384 H 560", "accent"),
    arrow("M 300,432 V 472"),
    arrow("M 300,536 V 576"),
    arrow("M 388,624 H 616 Q 624,624 624,616 V 408"),
    arrow("M 300,672 V 692", "muted", { marker: false }),
    arrow("M 300,700 V 720"),
    arrow("M 200,264 H 160 Q 152,264 152,272 V 688 Q 152,696 160,696 H 296", "muted", { marker: false }),
    arrow("M 212,768 H 108 Q 100,768 100,760 V 168 Q 100,160 108,160 H 200"),
    arrow("M 388,768 H 616"),
    arrow("M 696,744 V 408"),
    `<circle cx="300" cy="696" r="4" fill="${C.ink}"/>`,
    label(474, 370, "YES", "accent"),
    label(318, 452, "NO"),
    label(500, 610, "YES"),
    label(318, 682, "NO"),
    label(180, 442, "ERROR"),
    label(58, 462, "YES · NEXT"),
    label(500, 754, "NO"),
    node({ x: 220, y: 40, w: 160, h: 48, name: "AI task", kind: "input", rx: 20 }),
    node({ x: 200, y: 128, w: 200, tag: "ORDER", name: "Next provider", sub: "Gemini → Meta → OpenAI" }),
    node({ x: 200, y: 232, w: 200, tag: "CALL", name: "Call the model", sub: "30 s timeout · 1 retry" }),
    diamond({ cx: 300, cy: 384, name: "Valid JSON?", sub: "zod schema" }),
    node({ x: 560, y: 360, w: 200, h: 48, name: "Result + log", kind: "focal", rx: 20 }),
    node({ x: 200, y: 472, w: 200, tag: "REPAIR", name: "“Fix your JSON”", sub: "same model, once" }),
    diamond({ cx: 300, cy: 624, name: "Valid now?" }),
    diamond({ cx: 300, cy: 768, name: "Providers left?" }),
    node({ x: 616, y: 744, w: 160, h: 48, name: "Demo fixtures", kind: "store" }),
    legend(840, W, [
      { box: "input", oval: true, text: "Start" },
      { box: "focal", oval: true, text: "Validated result (provider + latency logged)" },
      { box: "store", text: "Always-valid fallback" },
      { line: "accent", text: "Happy path" },
    ]),
  ].join("\n");
  writeFileSync(
    join(OUT, "ai-router.html"),
    page({
      slug: "ai-router",
      eyebrow: "Flowchart · lib/ai/router.ts",
      title: "Every AI answer goes through one router",
      desc: "Each AI task tries providers in order, with a timeout, one retry and one fix-your-JSON turn; only zod-validated JSON is returned, and demo fixtures are the last fallback.",
      w: W,
      h: H,
      body,
    }),
  );
}

// ── 3. Export coach RAG ───────────────────────────────────────────────────────────────────
{
  const W = 960, H = 436;
  const body = [
    zone({ x: 24, y: 72, w: 912, h: 120, text: "BUILD TIME · NPM RUN KNOWLEDGE:BUILD" }),
    zone({ x: 24, y: 232, w: 912, h: 120, text: "EVERY QUESTION · /API/AI/COACH" }),
    arrow("M 224,136 H 272"),
    arrow("M 456,136 H 504", "link"),
    arrow("M 688,136 H 736", "link"),
    arrow("M 828,168 V 208 Q 828,216 820,216 H 372 Q 364,216 364,224 V 264"),
    arrow("M 224,296 H 272"),
    arrow("M 456,296 H 504", "accent"),
    arrow("M 688,296 H 736"),
    label(596, 204, "READ INDEX"),
    node({ x: 40, y: 104, w: 184, tag: "MD", name: "Knowledge files", sub: "14 .md · Customs · EDB · CBSL", kind: "store" }),
    node({ x: 272, y: 104, w: 184, tag: "BUILD", name: "Chunk + translate", sub: "by section · si + ta once" }),
    node({ x: 504, y: 104, w: 184, tag: "LLM", name: "Gemini embeddings", sub: "gemini-embedding-001", kind: "external" }),
    node({ x: 736, y: 104, w: 184, tag: "INDEX", name: "Knowledge index", sub: "en/si/ta vectors · JSON", kind: "store" }),
    node({ x: 40, y: 264, w: 184, tag: "USER", name: "Maker's question", sub: "Sinhala · Tamil · English", kind: "input" }),
    node({ x: 272, y: 264, w: 184, tag: "RAG", name: "Retrieve passages", sub: "top-5 cosine · keyword backup" }),
    node({ x: 504, y: 264, w: 184, tag: "LLM", name: "Gemini answers", sub: "only from those passages", kind: "focal" }),
    node({ x: 736, y: 264, w: 184, tag: "OUT", name: "Answer + sources", sub: "or “please ask the EDB”" }),
    legend(372, W, [
      { box: "focal", text: "Grounded answer, cites passage ids" },
      { box: "external", text: "Google Gemini API" },
      { box: "store", text: "Files in the repo / image" },
      { line: "link", text: "Gemini call" },
    ]),
  ].join("\n");
  writeFileSync(
    join(OUT, "rag-coach.html"),
    page({
      slug: "rag-coach",
      eyebrow: "Data flow · Learn step",
      title: "How the export coach answers",
      desc: "Official Customs, EDB and CBSL pages are chunked, translated and embedded once into a trilingual index; each question retrieves the closest passages and Gemini answers only from them, citing sources, or says to ask the EDB.",
      w: W,
      top: 48,
      h: H,
      body,
    }),
  );
}

console.log("wrote", OUT);
