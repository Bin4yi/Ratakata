import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { framesToGif, framesToWebp } from "./encode";

/**
 * Code-rendered posters from the maker's REAL photo (never AI-generated product images).
 * Text is drawn in code. Static: PNG. Animated: GIF (WhatsApp/Facebook) + animated WebP.
 */
export type StaticTemplate = "square" | "story" | "facebook";
export type AnimTemplate = "reveal" | "kenburns" | "wali";

const C = { maroon: "#7A1F1F", saffron: "#E3A21A", peacock: "#0E5E63", lotus: "#E58FA6", ola: "#F5EBD7", ink: "#1E1A17" };
const SERIF = "Fraunces, Georgia, 'DejaVu Serif', 'Noto Serif', serif";
const SANS = "Inter, 'Segoe UI', 'DejaVu Sans', 'Noto Sans', Arial, sans-serif";

const esc = (s: string) => s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]!);

/** Greedy word wrap using an average glyph width estimate. */
export function wrap(text: string, fontSize: number, maxWidth: number, maxLines = 3) {
  const perLine = Math.max(8, Math.floor(maxWidth / (fontSize * 0.52)));
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > perLine && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…";
  }
  return lines;
}

function textBlock(lines: string[], x: number, y: number, size: number, fill: string, family = SERIF, weight = 700, anchor: "start" | "middle" = "start", opacity = 1) {
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" opacity="${opacity}">${lines
    .map((l, i) => `<tspan x="${x}" dy="${i ? size * 1.22 : 0}">${esc(l)}</tspan>`)
    .join("")}</text>`;
}

/** Liyawela vine path along a rectangle edge (top + bottom), with leaf pairs. */
function vineBorder(w: number, h: number, inset: number, color: string, progress = 1) {
  const len = 2 * (w + h);
  const seg = (y: number) => {
    let d = `M${inset} ${y}`;
    const step = 60;
    for (let x = inset; x < w - inset; x += step) d += ` q${step / 4} -14 ${step / 2} 0 t${step / 2} 0`;
    return d;
  };
  return `<g fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" style="stroke-dasharray:${len};stroke-dashoffset:${len * (1 - progress)}">
    <path d="${seg(inset)}"/><path d="${seg(h - inset)}"/>
    <path d="M${inset} ${inset} V${h - inset}"/><path d="M${w - inset} ${inset} V${h - inset}"/>
  </g>`;
}

function lotusMark(cx: number, cy: number, r: number) {
  return Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45} ${cx} ${cy})" d="M${cx} ${cy - r} C${cx + r * 0.25} ${cy - r * 0.6} ${cx + r * 0.25} ${cy - r * 0.3} ${cx} ${cy - r * 0.15} C${cx - r * 0.25} ${cy - r * 0.3} ${cx - r * 0.25} ${cy - r * 0.6} ${cx} ${cy - r}z" fill="${i % 2 ? C.lotus : C.saffron}"/>`).join("") + `<circle cx="${cx}" cy="${cy}" r="${r * 0.18}" fill="${C.maroon}"/>`;
}

function decodePhoto(dataUrl: string) {
  return Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
}

async function coverPhoto(photo: Buffer, w: number, h: number, radius: number, zoom = 1) {
  const zw = Math.round(w * zoom);
  const zh = Math.round(h * zoom);
  let img = sharp(photo).rotate().resize(zw, zh, { fit: "cover", position: "attention" });
  if (zoom !== 1) img = sharp(await img.toBuffer()).extract({ left: Math.round((zw - w) / 2), top: Math.round((zh - h) / 2), width: w, height: h });
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${radius}" fill="#fff"/></svg>`);
  return img.composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
}

const SIZES: Record<StaticTemplate, [number, number]> = { square: [1080, 1080], story: [1080, 1920], facebook: [1200, 630] };

export async function renderPoster(o: { template: StaticTemplate; photo: string; caption: string; maker: string; district: string }) {
  const [W, H] = SIZES[o.template];
  const photo = decodePhoto(o.photo);
  const tag = `Handmade in Sri Lanka · ${o.maker}${o.district ? `, ${o.district}` : ""}`;

  if (o.template === "facebook") {
    const img = await coverPhoto(photo, 590, 590, 28);
    const lines = wrap(o.caption, 50, 500, 4);
    const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="${C.ola}"/>${vineBorder(W, H, 14, C.saffron)}${lotusMark(1110, 90, 44)}${textBlock(lines, 650, 210, 50, C.maroon)}${textBlock([tag], 650, 540, 24, C.peacock, SANS, 600)}</svg>`;
    return sharp(Buffer.from(svg)).composite([{ input: img, left: 20, top: 20 }]).png({ compressionLevel: 9 }).toBuffer();
  }

  if (o.template === "story") {
    const img = await coverPhoto(photo, 960, 1180, 40);
    const lines = wrap(o.caption, 64, 900, 4);
    const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="${C.maroon}"/>${vineBorder(W, H, 24, C.saffron)}${lotusMark(540, 130, 56)}${textBlock(lines, 540, 1470, 64, C.ola, SERIF, 700, "middle")}${textBlock([tag], 540, 1820, 30, C.saffron, SANS, 600, "middle")}</svg>`;
    return sharp(Buffer.from(svg)).composite([{ input: img, left: 60, top: 230 }]).png({ compressionLevel: 9 }).toBuffer();
  }

  const img = await coverPhoto(photo, 1000, 720, 32);
  const lines = wrap(o.caption, 52, 960, 2);
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="${C.ola}"/>${vineBorder(W, H, 16, C.maroon)}${textBlock(lines, 40, 860, 52, C.maroon)}${textBlock([tag], 40, 1030, 28, C.peacock, SANS, 600)}${lotusMark(1010, 990, 42)}</svg>`;
  return sharp(Buffer.from(svg)).composite([{ input: img, left: 40, top: 40 }]).png({ compressionLevel: 9 }).toBuffer();
}

// ---------- Animated posts ----------
const ANIM_SIZES = { square: [720, 720], story: [540, 960] } as const;
const FRAMES = 14;
const FPS = 7;

async function waliFrames(size: number): Promise<Buffer[] | null> {
  const file = join(process.cwd(), "public", "assets", "wali", "wave.webp");
  if (!existsSync(file)) return null;
  const meta = await sharp(file, { animated: true }).metadata();
  const pages = meta.pages ?? 1;
  const ph = meta.pageHeight ?? meta.height!;
  const all = await sharp(file, { animated: true }).raw().ensureAlpha().toBuffer();
  const fw = meta.width!;
  const frames: Buffer[] = [];
  for (let i = 0; i < pages; i++) {
    const slice = all.subarray(i * fw * ph * 4, (i + 1) * fw * ph * 4);
    frames.push(await sharp(slice, { raw: { width: fw, height: ph, channels: 4 } }).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer());
  }
  return frames;
}

export async function renderAnimatedPost(o: { template: AnimTemplate; size: "square" | "story"; format: "gif" | "webp"; photo: string; caption: string }) {
  const [W, H] = ANIM_SIZES[o.size];
  const photo = decodePhoto(o.photo);
  const story = o.size === "story";
  const pw = W - 48;
  const ph = story ? Math.round(H * 0.62) : Math.round(H * 0.68);
  const capSize = story ? 38 : 34;
  const lines = wrap(o.caption, capSize, W - 64, story ? 4 : 2);
  const capY = 24 + ph + (story ? 80 : 56);
  const wali = o.template === "wali" ? await waliFrames(story ? 180 : 150) : null;
  const staticPhoto = o.template !== "kenburns" ? await coverPhoto(photo, pw, ph, 24) : null;

  const frames: Buffer[] = [];
  for (let f = 0; f < FRAMES; f++) {
    const k = f / (FRAMES - 1);
    const img = staticPhoto ?? (await coverPhoto(photo, pw, ph, 24, 1 + 0.12 * k));
    let overlay = "";
    if (o.template === "reveal") {
      overlay = vineBorder(W, H, 10, C.saffron, Math.min(1, k / 0.7)) + textBlock(lines, 32, capY, capSize, C.maroon, SERIF, 700, "start", Math.max(0, (k - 0.55) / 0.45));
    } else if (o.template === "kenburns") {
      overlay =
        vineBorder(W, H, 10, C.lotus) +
        textBlock(lines, 32, capY, capSize, C.maroon) +
        `<rect x="${W - 300}" y="40" width="268" height="52" rx="26" fill="${C.maroon}"/>` +
        textBlock(["Handmade in Sri Lanka"], W - 166, 74, 22, C.ola, SANS, 700, "middle");
    } else {
      overlay = vineBorder(W, H, 10, C.peacock) + textBlock(lines, 32, capY, capSize, C.maroon);
    }
    const svg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="${C.ola}"/>${overlay}</svg>`);
    const layers: OverlayOptions[] = [{ input: img, left: 24, top: 24 }];
    if (wali?.length) {
      const wf = wali[f % wali.length];
      const ws = story ? 180 : 150;
      layers.push({ input: wf, left: W - ws - 8, top: 24 + ph - ws + 30 });
    }
    // Paint SVG background first, then photo, then text overlay again on top.
    const base = await sharp(svg).composite(layers).raw().ensureAlpha().toBuffer();
    frames.push(base);
  }
  if (o.format === "webp") return { buf: await framesToWebp(frames, W, H, { fps: FPS, quality: 70 }), type: "image/webp" };
  let gif = framesToGif(frames, W, H, { fps: FPS, colors: 160 });
  if (gif.length > 3_000_000) gif = framesToGif(frames.filter((_, i) => i % 2 === 0), W, H, { fps: FPS / 2, colors: 96 });
  return { buf: gif, type: "image/gif" };
}
