"""Splits the logo into two layers for the map intro: the island (stitch painted over in maroon)
and the saffron stitch alone, and records the island's bounding box.
Usage (from demo-video/): python scripts/split-logo.py"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent.parent / "public" / "brand"
im = np.asarray(Image.open(HERE / "logo-mark.png").convert("RGBA")).astype(np.float32)
r, g, b, a = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
# Saffron (#E3A21A-ish): strong red and green, weak blue. Maroon has low green.
stitch = (g > 95) & (r > 150) & (b < 140) & (a > 0)
# Grow the mask a little so the anti-aliased rim of the stitch goes too.
grown = stitch.copy()
for dy in (-2, -1, 0, 1, 2):
    for dx in (-2, -1, 0, 1, 2):
        grown |= np.roll(np.roll(stitch, dy, 0), dx, 1)
island = im.copy()
maroon = np.median(im[(a > 250) & ~grown][:, :3], axis=0)
island[grown & (a > 0), :3] = maroon
only = np.zeros_like(im)
only[grown] = im[grown]
only[grown, 3] = np.where(stitch[grown], a[grown], a[grown] * 0.5)
Image.fromarray(island.astype(np.uint8), "RGBA").save(HERE / "island.png", optimize=True)
Image.fromarray(only.astype(np.uint8), "RGBA").save(HERE / "stitch.png", optimize=True)

ys, xs = np.nonzero(a > 128)
box = {"size": im.shape[1], "x0": int(xs.min()), "x1": int(xs.max()), "y0": int(ys.min()), "y1": int(ys.max())}
sy, sx = np.nonzero(stitch)
box["stitchY0"], box["stitchY1"] = int(sy.min()), int(sy.max())
(HERE / "island-box.json").write_text(json.dumps(box, indent=1))
print(box)
