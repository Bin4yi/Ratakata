import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BRAND } from "./vendor/_fixtures/Brand";
import { EASE, mix, ramp, softShadow } from "./vendor/_fixtures/Polish";
import { springAt } from "./vendor/_fixtures/Look";
import box from "../public/brand/island-box.json";

/**
 * The Ratakata logo is the island of Sri Lanka with a saffron craft stitch.
 * Map intro: the island appears, the stitch sews itself from south to north, then craft and
 * resource pins pop up in the part of the country they come from, and the mark settles next to
 * the name. Pin places are approximate (projected from latitude/longitude onto the logo's bounds).
 */
const S = 880; // logo size on screen
const LEFT = 960 - S / 2;
const TOP = 96;
const k = S / box.size;
const IX0 = LEFT + box.x0 * k;
const IX1 = LEFT + box.x1 * k;
const IY0 = TOP + box.y0 * k;
const IY1 = TOP + box.y1 * k;
// Sri Lanka's extent (degrees).
const LAT_N = 9.83, LAT_S = 5.92, LON_W = 79.65, LON_E = 81.88;
const project = (lat: number, lon: number) => ({
  x: IX0 + ((lon - LON_W) / (LON_E - LON_W)) * (IX1 - IX0),
  y: IY0 + ((LAT_N - lat) / (LAT_N - LAT_S)) * (IY1 - IY0),
});

type Pin = { item: string; place: string; lat: number; lon: number; side: "l" | "r"; dx?: number; dy?: number; home?: boolean };
export const PINS: Pin[] = [
  { item: "Palmyrah crafts", place: "Jaffna", lat: 9.66, lon: 80.02, side: "l", dx: 40 },
  { item: "Coconut & coir", place: "Kurunegala", lat: 7.49, lon: 80.36, side: "l" },
  { item: "Handloom", place: "Maruthamunai", lat: 7.43, lon: 81.82, side: "r", dx: -14 },
  { item: "Brass & Dumbara mats", place: "Kandy", lat: 7.29, lon: 80.63, side: "r" },
  { item: "Ceylon tea", place: "Nuwara Eliya", lat: 6.97, lon: 80.78, side: "r" },
  { item: "Gems", place: "Ratnapura", lat: 6.68, lon: 80.4, side: "r" },
  { item: "Baskets & saris", place: "Kalutara · Kamala's home", lat: 6.58, lon: 79.96, side: "l", home: true },
  { item: "Masks", place: "Ambalangoda", lat: 6.24, lon: 80.05, side: "l" },
  { item: "Cinnamon", place: "Galle", lat: 6.05, lon: 80.22, side: "r" },
];

// Label rows: keep labels at least GAP apart on each side, in north→south order.
const GAP = 76;
const layout = (() => {
  const placed = PINS.map((p) => {
    const at = project(p.lat, p.lon);
    return { ...p, px: at.x + (p.dx ?? 0), py: at.y + (p.dy ?? 0), ly: at.y + (p.dy ?? 0) };
  });
  for (const side of ["l", "r"] as const) {
    let last = -1e9;
    for (const p of placed.filter((q) => q.side === side).sort((a, b) => a.py - b.py)) {
      p.ly = Math.max(p.ly, last + GAP);
      last = p.ly;
    }
  }
  return placed;
})();

const LABEL_L = 560; // right edge of left labels
const LABEL_R = 1360; // left edge of right labels

export const MapIntro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const inT = ramp(f, 0, 26, EASE.out);
  const sew = ramp(f, 14, 50, EASE.smooth);
  const PIN0 = 26;
  const EACH = 8;
  const settle = ramp(f, dur - 78, 34, EASE.swift);
  const labelsOut = ramp(f, dur - 84, 14, EASE.exit);
  const nameIn = ramp(f, dur - 52, 26, EASE.snappy);
  // Stitch reveal: from the south tip (bottom) up to the needle eye at the top.
  const sy0 = box.stitchY0 / box.size, sy1 = box.stitchY1 / box.size;
  const cutTop = (sy0 + (1 - sew) * (sy1 - sy0)) * 100;
  const mapScale = mix(1, 0.78, settle);
  const mapX = mix(0, -330, settle);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 65% at 50% 48%, #FFFAF0 0%, ${BRAND.paper} 62%, #E7D8BC 100%)`, overflow: "hidden" }}>
      {/* Sea rings around the island */}
      {[0, 1, 2].map((i) => {
        const t = ramp(f, 4 + i * 8, 60, EASE.out);
        return (
          <div key={i} style={{ position: "absolute", left: 960 + mapX - (420 + i * 150) * t, top: 540 - (420 + i * 150) * t, width: (840 + i * 300) * t, height: (840 + i * 300) * t, borderRadius: "50%", border: `2px solid rgba(15,92,99,${0.12 - i * 0.03})`, transform: `scale(${mapScale})` }} />
        );
      })}

      <div style={{ position: "absolute", inset: 0, transform: `translateX(${mapX}px) scale(${mapScale})`, transformOrigin: "960px 540px" }}>
        {/* Island */}
        <Img
          src={staticFile("brand/island.png")}
          style={{ position: "absolute", left: LEFT, top: TOP, width: S, height: S, opacity: inT, transform: `translateY(${(1 - inT) * 30}px) scale(${mix(0.94, 1, inT)})`, filter: `drop-shadow(0 26px 40px rgba(60,20,20,${0.28 * inT}))` }}
        />
        {/* Stitch, sewn from south to north */}
        <Img src={staticFile("brand/stitch.png")} style={{ position: "absolute", left: LEFT, top: TOP, width: S, height: S, clipPath: `inset(${cutTop}% 0 0 0)` }} />

        {/* Resource pins */}
        {layout.map((p, i) => {
          const at = PIN0 + i * EACH;
          const pop = springAt(f, at, { damping: 11, stiffness: 190 });
          const ring = ramp(f, at, 26, EASE.out);
          const line = ramp(f, at + 4, 12, EASE.snappy);
          const lab = ramp(f, at + 8, 14, EASE.snappy);
          const left = p.side === "l";
          const x2 = left ? LABEL_L + 16 : LABEL_R - 16;
          const colour = p.home ? BRAND.amber : "#FFF6E6";
          const lo = (1 - labelsOut) * lab;
          return (
            <React.Fragment key={p.place}>
              <svg style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", opacity: 1 - labelsOut }}>
                <polyline
                  points={`${p.px},${p.py} ${mix(p.px, (p.px + x2) / 2, line)},${mix(p.py, p.ly, line)} ${mix(p.px, x2, line)},${mix(p.py, p.ly, line)}`}
                  fill="none"
                  stroke={p.home ? BRAND.amber : "rgba(30,26,23,0.45)"}
                  strokeWidth={p.home ? 3 : 2}
                  strokeDasharray={p.home ? undefined : "1 7"}
                  strokeLinecap="round"
                />
              </svg>
              <div style={{ position: "absolute", left: p.px - 34, top: p.py - 34, width: 68, height: 68, borderRadius: "50%", border: `3px solid ${p.home ? BRAND.amber : "#FFF6E6"}`, opacity: (1 - ring) * 0.9 * (f >= at ? 1 : 0), transform: `scale(${0.3 + ring * 1.1})` }} />
              <div style={{ position: "absolute", left: p.px - 11, top: p.py - 11, width: 22, height: 22, borderRadius: "50%", background: colour, border: `4px solid ${p.home ? BRAND.maroon : BRAND.amber}`, boxShadow: softShadow(2), transform: `scale(${pop})` }} />
              <div
                style={{
                  position: "absolute",
                  top: p.ly - 40,
                  ...(left ? { right: 1920 - LABEL_L, textAlign: "right" as const } : { left: LABEL_R }),
                  opacity: lo,
                  transform: `translateX(${(1 - lab) * (left ? -24 : 24)}px)`,
                  whiteSpace: "nowrap",
                }}
              >
                <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 40, lineHeight: 1.05, color: p.home ? BRAND.maroon : BRAND.ink }}>{p.item}</div>
                <div style={{ fontFamily: BRAND.body, fontWeight: 600, fontSize: 24, color: p.home ? "#9A6A0C" : "rgba(30,26,23,0.6)", letterSpacing: "0.02em", marginTop: 4 }}>{p.place}</div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Name + promise appear as the map settles */}
      <div style={{ position: "absolute", left: 1010, top: 380, opacity: nameIn, transform: `translateY(${(1 - nameIn) * 28}px)` }}>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 150, color: BRAND.maroon, letterSpacing: "-0.02em", lineHeight: 1 }}>Ratakata</div>
        <div style={{ height: 6, width: mix(0, 220, ramp(f, dur - 40, 20, EASE.snappy)), background: BRAND.amber, borderRadius: 3, margin: "26px 0 22px" }} />
        <div style={{ fontFamily: BRAND.body, fontWeight: 600, fontSize: 44, color: BRAND.ink }}>Your AI export partner.</div>
        <div style={{ fontFamily: '"Noto Sans Sinhala"', fontWeight: 700, fontSize: 34, color: "rgba(30,26,23,0.6)", marginTop: 10 }}>රටකට · From your village, to the world.</div>
      </div>
    </AbsoluteFill>
  );
};

/** Outro: the mark sews itself again beside the name and promise. */
export const MapOutro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const inT = ramp(f, 0, 22, EASE.out);
  const sew = ramp(f, 8, 40, EASE.smooth);
  const txt = ramp(f, 18, 24, EASE.snappy);
  const out = ramp(f, dur - 16, 16, EASE.exit);
  const sy0 = box.stitchY0 / box.size, sy1 = box.stitchY1 / box.size;
  const cutTop = (sy0 + (1 - sew) * (sy1 - sy0)) * 100;
  const size = 700;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 65% at 50% 48%, #FFFAF0 0%, ${BRAND.paper} 62%, #E7D8BC 100%)`, opacity: 1 - out }}>
      <div style={{ position: "absolute", left: 250, top: 190, width: size, height: size, opacity: inT, transform: `scale(${mix(0.92, 1, inT)})` }}>
        <Img src={staticFile("brand/island.png")} style={{ position: "absolute", inset: 0, width: size, height: size, filter: "drop-shadow(0 24px 36px rgba(60,20,20,0.25))" }} />
        <Img src={staticFile("brand/stitch.png")} style={{ position: "absolute", inset: 0, width: size, height: size, clipPath: `inset(${cutTop}% 0 0 0)` }} />
      </div>
      <div style={{ position: "absolute", left: 960, top: 370, opacity: txt, transform: `translateY(${(1 - txt) * 26}px)` }}>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 150, color: BRAND.maroon, lineHeight: 1, letterSpacing: "-0.02em" }}>Ratakata</div>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 58, color: BRAND.ink, marginTop: 30 }}>From your village,</div>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 58, color: BRAND.amber }}>to the world.</div>
      </div>
    </AbsoluteFill>
  );
};
