/**
 * Turns the raw generated images (scripts/.asset-cache/raw) into web assets. No API calls.
 *
 * Wali sprite sheets (4×2 grid, 1536×1024):
 *   remove background → detect the grid → trim each frame by its alpha bounding box → align frames
 *   on a common bottom-centre anchor (so Wali does not jump) → export
 *     - animated WebP for the UI (full alpha, 8 frames, 10 fps, < 150 KB)
 *     - GIF for downloads/social (matte = ola cream)
 *     - still PNG (first frame) for reduced motion / Data Saver
 * Stills/illustrations: background removed, WebP 480/960 + PNG.
 * Heroes: WebP 480/960/1440 (metadata stripped). og-image: title drawn in code, 1200×630 PNG.
 * Every transparent asset gets a light/dark check image in docs/asset-checks/.
 *
 * Usage: npm run animations:build
 */
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { framesToGif, framesToWebp } from "../lib/media/encode";
import { alphaBox, checkSheet, removeBackground } from "./lib/keying";

const ROOT = process.cwd();
const RAW = join(ROOT, "scripts", ".asset-cache", "raw");
const OUT = join(ROOT, "public", "assets");
const WALI = join(OUT, "wali");
const CHECKS = join(ROOT, "docs", "asset-checks");
[OUT, WALI, CHECKS].forEach((d) => mkdirSync(d, { recursive: true }));

const FPS = 10;
const MAX_WEBP = 150 * 1024;
const kb = (n: number) => Math.round(n / 102.4) / 10;

type Mood = { still: string; stillSm?: string; stillMd?: string; stillSmKb?: number; stillMdKb?: number; webp?: string; webpMd?: string; webpSm?: string; webpMdKb?: number; webpSmKb?: number; gif?: string; w: number; h: number; stillKb: number; webpKb?: number; gifKb?: number; frames?: number };
const moods: Record<string, Mood> = {};
const other: Record<string, { files: string[]; kb: number[]; type: string }> = {};

async function sliceSheet(png: Buffer) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const cols = 4;
  const rows = 2;
  const cw = Math.floor(W / cols);
  const ch = Math.floor(H / rows);
  const boxes = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const region = { x: c * cw, y: r * ch, w: cw, h: ch };
      const b = alphaBox(data, W, region, 40);
      if (b && b.w > 20 && b.h > 20) boxes.push(b);
    }
  }
  if (boxes.length < 4) throw new Error(`only ${boxes.length} frames found`);
  // Common canvas: big enough for every frame, frames anchored bottom-centre.
  const fw = Math.max(...boxes.map((b) => b.w));
  const fh = Math.max(...boxes.map((b) => b.h));
  const side = Math.max(fw, fh) + 8;
  const frames: Buffer[] = [];
  for (const b of boxes) {
    const crop = await sharp(png).extract({ left: b.x, top: b.y, width: b.w, height: b.h }).png().toBuffer();
    frames.push(
      await sharp({ create: { width: side, height: side, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
        .composite([{ input: crop, left: Math.round((side - b.w) / 2), top: side - b.h - 4 }])
        .png()
        .toBuffer(),
    );
  }
  return frames;
}

/** Small WebP stills (96/192 px) shown while an animation loads, and for small sizes. */
async function smallStills(mood: string, src: Buffer) {
  const out: Record<string, string | number> = {};
  for (const [k, s] of [["Sm", 96], ["Md", 192]] as const) {
    const buf = await sharp(src).resize(s, s, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 72, alphaQuality: 85 }).toBuffer();
    writeFileSync(join(WALI, `${mood}-still-${k.toLowerCase()}.webp`), buf);
    out[`still${k}`] = `/assets/wali/${mood}-still-${k.toLowerCase()}.webp`;
    out[`still${k}Kb`] = kb(buf.length);
  }
  return out;
}

async function rawFrames(frames: Buffer[], size: number) {
  return Promise.all(frames.map((f) => sharp(f).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).ensureAlpha().raw().toBuffer()));
}

async function buildSprite(name: string, file: string) {
  const mood = name.replace(/^wali-/, "");
  const { png, method } = await removeBackground(await sharp(file).png().toBuffer());
  const frames = await sliceSheet(png);
  let size = 256;
  let quality = 70;
  let webp: Buffer;
  for (;;) {
    webp = await framesToWebp(await rawFrames(frames, size), size, size, { fps: FPS, quality });
    if (webp.length <= MAX_WEBP || (quality <= 35 && size <= 176)) break;
    if (quality > 40) quality -= 10;
    else size -= 32;
  }
  const gifFrames = await rawFrames(frames, size);
  const gif = framesToGif(gifFrames, size, size, { fps: FPS, colors: 128 });
  const still = await sharp(frames[0]).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer();
  writeFileSync(join(WALI, `${mood}.webp`), webp);
  // Smaller variants so small on-screen sizes (48/96 CSS px) do not download the 256 px file.
  const md = await framesToWebp(await rawFrames(frames, 192), 192, 192, { fps: FPS, quality: Math.min(quality, 60) });
  const sm = await framesToWebp(await rawFrames(frames, 96), 96, 96, { fps: FPS, quality: 55 });
  writeFileSync(join(WALI, `${mood}-md.webp`), md);
  writeFileSync(join(WALI, `${mood}-sm.webp`), sm);
  writeFileSync(join(WALI, `${mood}.gif`), gif);
  writeFileSync(join(WALI, `${mood}.png`), still);
  const stills = await smallStills(mood, frames[0]);
  writeFileSync(join(CHECKS, `${name}.png`), await checkSheet(frames[Math.min(3, frames.length - 1)]));
  moods[mood] = { still: `/assets/wali/${mood}.png`, webp: `/assets/wali/${mood}.webp`, webpMd: `/assets/wali/${mood}-md.webp`, ...stills, webpSm: `/assets/wali/${mood}-sm.webp`, webpMdKb: kb(md.length), webpSmKb: kb(sm.length), gif: `/assets/wali/${mood}.gif`, w: size, h: size, stillKb: kb(still.length), webpKb: kb(webp.length), gifKb: kb(gif.length), frames: frames.length };
  console.log(`✓ ${name}: ${frames.length} frames, ${size}px, WebP ${kb(webp.length)} KB (q${quality}) / md ${kb(md.length)} / sm ${kb(sm.length)}, GIF ${kb(gif.length)} KB, bg ${method}`);
}

async function buildStill(name: string, file: string, wali: boolean) {
  // Illustrations stay opaque: they were painted on their own dark background, which touches dark
  // hair at the edges, so keying it out damaged the picture (see docs/asset-checks, DECISIONS.md).
  const { png, method } = wali ? await removeBackground(await sharp(file).png().toBuffer()) : { png: await sharp(file).png().toBuffer(), method: "opaque" as const };
  const trimmed = await sharp(png).trim({ threshold: 10 }).png().toBuffer();
  writeFileSync(join(CHECKS, `${name}.png`), await checkSheet(trimmed));
  if (wali) {
    const mood = name.replace(/^wali-/, "");
    const still = await sharp(trimmed).resize(320, 320, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer();
    writeFileSync(join(WALI, `${mood}.png`), still);
    // Full-resolution transparent original, used as the GIF/social and edits reference.
    writeFileSync(join(WALI, `${mood}-full.png`), await sharp(trimmed).png({ compressionLevel: 9 }).toBuffer());
    moods[mood] = { still: `/assets/wali/${mood}.png`, w: 320, h: 320, stillKb: kb(still.length), ...(await smallStills(mood, trimmed)) };
    console.log(`✓ ${name}: still ${kb(still.length)} KB, bg ${method}`);
    return;
  }
  const files: string[] = [];
  const sizes: number[] = [];
  for (const w of [480, 960]) {
    const buf = await sharp(trimmed).resize({ width: w, withoutEnlargement: true }).webp({ quality: 62, alphaQuality: 80, effort: 6 }).toBuffer();
    writeFileSync(join(OUT, `${name}-${w}.webp`), buf);
    files.push(`/assets/${name}-${w}.webp`);
    sizes.push(kb(buf.length));
  }
  other[name] = { files, kb: sizes, type: "illustration (opaque, own background)" };
  console.log(`✓ ${name}: ${sizes.join(" / ")} KB, bg ${method}`);
}

async function buildHero(name: string, file: string) {
  const files: string[] = [];
  const sizes: number[] = [];
  for (const w of [480, 960, 1440]) {
    const buf = await sharp(file).resize({ width: w }).webp({ quality: 74 }).toBuffer();
    writeFileSync(join(OUT, `${name}-${w}.webp`), buf);
    files.push(`/assets/${name}-${w}.webp`);
    sizes.push(kb(buf.length));
  }
  if (name === "og-image") {
    // Title is always drawn in code, never generated.
    const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
      <text x="64" y="270" font-family="Georgia, 'DejaVu Serif', serif" font-size="96" font-weight="700" fill="#7A1F1F">Ratakata</text>
      <text x="64" y="350" font-family="'Nirmala UI', 'Iskoola Pota', 'Noto Sans Sinhala', sans-serif" font-size="52" fill="#0E5E63">රටකට · ரடகட</text>
      <text x="64" y="430" font-family="Arial, 'DejaVu Sans', sans-serif" font-size="32" fill="#1E1A17">AI export partner for Sri Lankan makers</text>
    </svg>`);
    const og = await sharp(file).resize(1200, 630, { fit: "cover" }).composite([{ input: svg }]).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
    writeFileSync(join(OUT, "og-image.jpg"), og);
    files.push("/assets/og-image.jpg");
    sizes.push(kb(og.length));
  }
  other[name] = { files, kb: sizes, type: "hero (full-bleed)" };
  console.log(`✓ ${name}: ${sizes.join(" / ")} KB`);
}

async function main() {
  if (!existsSync(RAW)) throw new Error("No raw assets yet: run npm run assets:generate first.");
  const raws = readdirSync(RAW).filter((f) => f.endsWith(".png"));
  for (const f of raws.sort()) {
    const name = f.replace(/\.png$/, "");
    const file = join(RAW, f);
    try {
      if (name === "wali-base") await buildStill(name, file, true);
      else if (name.startsWith("wali-")) await buildSprite(name, file);
      else if (name.startsWith("hero-") || name === "og-image") await buildHero(name, file);
      else await buildStill(name, file, false);
    } catch (e) {
      console.error(`✗ ${name}: ${(e as Error).message}`);
    }
  }
  writeFileSync(join(WALI, "manifest.json"), JSON.stringify({ generatedAt: new Date().toISOString(), moods }, null, 2));
  writeFileSync(join(OUT, "manifest.json"), JSON.stringify({ generatedAt: new Date().toISOString(), assets: other }, null, 2));
  const total = readdirSync(WALI).reduce((s, f) => s + statSync(join(WALI, f)).size, 0);
  console.log(`\nWali folder: ${kb(total)} KB total. Manifests written.`);
}

main();
