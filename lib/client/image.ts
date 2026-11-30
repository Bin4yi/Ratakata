"use client";

/**
 * Compress a photo in the browser before upload: max 1280 px on the long side (960 with Data
 * Saver), WebP (JPEG fallback) at about 75% quality, aiming for under 300 KB.
 */
export async function compressImage(file: File, opts: { maxSide?: number; quality?: number; maxBytes?: number } = {}): Promise<string> {
  const maxSide = opts.maxSide ?? 1280;
  const maxBytes = opts.maxBytes ?? 300_000;
  const bitmap = await loadBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  if ("close" in bitmap) (bitmap as ImageBitmap).close();

  // The vision APIs accept JPEG reliably; WebP is smaller but not supported everywhere for input.
  let q = opts.quality ?? 0.75;
  let url = canvas.toDataURL("image/jpeg", q);
  while (url.length * 0.75 > maxBytes && q > 0.4) {
    q -= 0.1;
    url = canvas.toDataURL("image/jpeg", q);
  }
  return url;
}

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
    } catch {}
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function dataUrlBytes(url: string) {
  return Math.round((url.length - url.indexOf(",") - 1) * 0.75);
}
