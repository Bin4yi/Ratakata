import sharp from "sharp";

/**
 * Background removal for generated art.
 * 1. If the image already has real transparency (corners transparent), keep it.
 * 2. Otherwise key out the background colour sampled from the corners (pure green #00FF00 when we
 *    asked for it): soft (feathered) edges between two distance thresholds, and green/colour spill
 *    removal on the semi-transparent edge pixels.
 */
export async function removeBackground(input: Buffer, opts: { inner?: number; outer?: number } = {}): Promise<{ png: Buffer; method: "alpha" | "key"; keyColor?: number[] }> {
  const img = sharp(input).ensureAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const px = (x: number, y: number) => (y * w + x) * 4;
  const corners = [px(2, 2), px(w - 3, 2), px(2, h - 3), px(w - 3, h - 3)];
  if (corners.every((i) => data[i + 3] < 20)) return { png: await sharp(input).png().toBuffer(), method: "alpha" };

  // Background colour = median of corner/edge samples.
  const samples: number[][] = [];
  for (let k = 0; k < 40; k++) {
    const x = Math.round((k / 39) * (w - 1));
    for (const y of [1, h - 2]) samples.push([data[px(x, y)], data[px(x, y) + 1], data[px(x, y) + 2]]);
  }
  const med = [0, 1, 2].map((c) => samples.map((s) => s[c]).sort((a, b) => a - b)[Math.floor(samples.length / 2)]);
  const inner = opts.inner ?? 70; // distance below which a pixel is fully background
  const outer = opts.outer ?? 150; // distance above which a pixel is fully foreground
  const isGreen = med[1] > 180 && med[0] < 90 && med[2] < 90;

  if (!isGreen) {
    // Flood fill from the image border: only background CONNECTED to the edge is removed, so
    // light colours inside the picture (white clothes, highlights) stay opaque.
    const dist = new Float32Array(w * h);
    for (let p = 0; p < w * h; p++) dist[p] = Math.hypot(data[p * 4] - med[0], data[p * 4 + 1] - med[1], data[p * 4 + 2] - med[2]);
    const alpha = new Uint8Array(w * h).fill(255);
    const seen = new Uint8Array(w * h);
    const queue: number[] = [];
    const push = (p: number) => {
      if (!seen[p] && dist[p] < outer) {
        seen[p] = 1;
        queue.push(p);
      }
    };
    for (let x = 0; x < w; x++) {
      push(x);
      push((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      push(y * w);
      push(y * w + w - 1);
    }
    while (queue.length) {
      const p = queue.pop()!;
      const d = dist[p];
      alpha[p] = d <= inner ? 0 : Math.round((255 * (d - inner)) / (outer - inner));
      // Only keep flooding through pixels that are clearly background.
      if (d > inner) continue;
      const x = p % w;
      if (x > 0) push(p - 1);
      if (x < w - 1) push(p + 1);
      if (p >= w) push(p - w);
      if (p < w * (h - 1)) push(p + w);
    }
    for (let p = 0; p < w * h; p++) {
      const a = alpha[p];
      const i = p * 4;
      if (a > 0 && a < 255) {
        // Un-blend the background colour from semi-transparent edge pixels (removes the halo).
        const k = a / 255;
        for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - med[c] * (1 - k)) / k)));
      }
      data[i + 3] = Math.min(data[i + 3], a);
    }
    // Shrink the edge by one pixel where it touches removed background (kills the last fringe).
    const a0 = Uint8Array.from({ length: w * h }, (_, p) => data[p * 4 + 3]);
    for (let p = w; p < w * (h - 1); p++) {
      if (a0[p] === 0 || a0[p] === 255) continue;
      if (a0[p - 1] === 0 || a0[p + 1] === 0 || a0[p - w] === 0 || a0[p + w] === 0) data[p * 4 + 3] = Math.round(a0[p] * 0.4);
    }
    const png = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
    return { png, method: "key", keyColor: med };
  }

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    let a: number;
    if (isGreen) {
      // Greenness: how much green exceeds the other channels (robust for #00FF00 screens).
      const gExcess = g - Math.max(r, b);
      a = gExcess >= 120 ? 0 : gExcess <= 40 ? 255 : Math.round(255 * (1 - (gExcess - 40) / 80));
      // Spill removal: pull green down to the other channels on edge pixels.
      if (gExcess > 0 && a > 0) data[i + 1] = Math.max(r, b) + Math.round(gExcess * 0.15);
    } else {
      const d = Math.hypot(r - med[0], g - med[1], b - med[2]);
      a = d <= inner ? 0 : d >= outer ? 255 : Math.round((255 * (d - inner)) / (outer - inner));
    }
    data[i + 3] = Math.min(data[i + 3], a);
  }
  const png = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
  return { png, method: "key", keyColor: med };
}

/** Bounding box of non-transparent pixels in an RGBA buffer region. */
export function alphaBox(data: Buffer, w: number, region: { x: number; y: number; w: number; h: number }, threshold = 24) {
  let minX = Infinity, minY = Infinity, maxX = -1, maxY = -1;
  for (let y = region.y; y < region.y + region.h; y++) {
    for (let x = region.x; x < region.x + region.w; x++) {
      if (data[(y * w + x) * 4 + 3] > threshold) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/** Side-by-side check image of a transparent asset on the light (ola) and dark backgrounds. */
export async function checkSheet(png: Buffer, size = 320) {
  const fg = await sharp(png).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return sharp({ create: { width: size * 2, height: size, channels: 4, background: "#F5EBD7" } })
    .composite([
      { input: { create: { width: size, height: size, channels: 4, background: "#14110F" } }, left: size, top: 0 },
      { input: fg, left: 0, top: 0 },
      { input: fg, left: size, top: 0 },
    ])
    .png()
    .toBuffer();
}
