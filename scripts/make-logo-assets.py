"""Turns the chosen logo (assets-src/logo/logo-source.png, white background) into transparent
logo files and the app icons.  Usage: python scripts/make-logo-assets.py  (needs Pillow + numpy)"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src" / "logo" / "logo-source.png"
CREAM = (245, 235, 215)

rgb = np.asarray(Image.open(SRC).convert("RGB")).astype(np.float32)
# Alpha from distance to white (both logo colours have one channel near 30, white has none).
alpha = np.clip((255.0 - rgb.min(axis=2) - 12) / 190.0, 0, 1)
safe = np.maximum(alpha, 1e-3)[..., None]
colour = np.clip((rgb - 255.0 * (1 - alpha[..., None])) / safe, 0, 255)
rgba = np.dstack([colour, alpha * 255]).astype(np.uint8)
img = Image.fromarray(rgba, "RGBA")
img = img.crop(img.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox())


def square(im: Image.Image, size: int, pad: float, bg=None) -> Image.Image:
    """Fit the mark in a square canvas with `pad` (fraction of size) on every side."""
    inner = int(size * (1 - 2 * pad))
    w, h = im.size
    k = inner / max(w, h)
    mark = im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (*bg, 255) if bg else (0, 0, 0, 0))
    canvas.alpha_composite(mark, ((size - mark.width) // 2, (size - mark.height) // 2))
    return canvas


out = [
    (ROOT / "public" / "icons" / "logo-mark.png", 512, 0.02, None),
    (ROOT / "demo-video" / "public" / "brand" / "logo-mark.png", 1024, 0.02, None),
    (ROOT / "public" / "icons" / "icon-192.png", 192, 0.08, CREAM),
    (ROOT / "public" / "icons" / "icon-512.png", 512, 0.08, CREAM),
    (ROOT / "public" / "icons" / "maskable-512.png", 512, 0.2, CREAM),
    (ROOT / "public" / "icons" / "apple-touch-icon.png", 180, 0.1, CREAM),
    (ROOT / "public" / "icons" / "favicon-48.png", 48, 0.04, None),
]
for path, size, pad, bg in out:
    path.parent.mkdir(parents=True, exist_ok=True)
    im = square(img, size, pad, bg)
    (im.convert("RGB") if bg else im).save(path, optimize=True)
    print("wrote", path.relative_to(ROOT), size)
