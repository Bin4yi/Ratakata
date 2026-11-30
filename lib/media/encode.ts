import sharp from "sharp";
// gifenc ships no types; see types/gifenc.d.ts
import { GIFEncoder, applyPalette, quantize } from "gifenc";

/** Raw RGBA frames → animated WebP (full alpha). */
export async function framesToWebp(frames: Buffer[], width: number, height: number, opts: { fps: number; quality?: number; lossless?: boolean }) {
  const buf = Buffer.concat(frames);
  return sharp(buf, { raw: { width, height: height * frames.length, channels: 4, pageHeight: height } })
    .webp({ loop: 0, delay: frames.map(() => Math.round(1000 / opts.fps)), quality: opts.quality ?? 72, alphaQuality: 90, effort: 5, smartSubsample: true, lossless: opts.lossless ?? false })
    .toBuffer();
}

/**
 * Raw RGBA frames → GIF. GIF has only 1-bit transparency, so transparent pixels are flattened
 * onto a matte colour (ola cream by default) for clean edges in social apps.
 */
export function framesToGif(frames: Buffer[], width: number, height: number, opts: { fps: number; matte?: [number, number, number]; colors?: number }) {
  const matte = opts.matte ?? [245, 235, 215];
  const flat = frames.map((f) => {
    const out = new Uint8Array(f.length);
    for (let i = 0; i < f.length; i += 4) {
      const a = f[i + 3] / 255;
      out[i] = Math.round(f[i] * a + matte[0] * (1 - a));
      out[i + 1] = Math.round(f[i + 1] * a + matte[1] * (1 - a));
      out[i + 2] = Math.round(f[i + 2] * a + matte[2] * (1 - a));
      out[i + 3] = 255;
    }
    return out;
  });
  // One global palette from a sample of all frames keeps colours stable between frames.
  const step = Math.max(1, Math.floor(flat.length / 4));
  const sample = new Uint8Array(flat.filter((_, i) => i % step === 0).reduce((n, f) => n + f.length, 0));
  let off = 0;
  flat.forEach((f, i) => {
    if (i % step === 0) {
      sample.set(f, off);
      off += f.length;
    }
  });
  const palette = quantize(sample, opts.colors ?? 192);
  const gif = GIFEncoder();
  const delay = Math.round(1000 / opts.fps);
  flat.forEach((f) => gif.writeFrame(applyPalette(f, palette), width, height, { palette, delay }));
  gif.finish();
  return Buffer.from(gif.bytes());
}
