import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BRAND } from "../vendor/_fixtures/Brand";
import { EASE, Grain, Vignette, mix, ramp, softShadow } from "../vendor/_fixtures/Polish";
import { springAt } from "../vendor/_fixtures/Look";
import { Brackets, Chip, Flash, ImpactRing, Kicker, Sfx, shakeAll, wordAt } from "../fx";
import { sceneById } from "../timeline";
import { Clip } from "./Story";

/** Step 1 — camera scan of Kamala's surroundings, then real trade data and three product ideas. */

// Kamala's materials (fractions of the photo).
const OBJECTS = [
  { label: "COCONUT HUSK", x: 0.1, y: 0.04, w: 0.21, h: 0.2, at: 10 },
  { label: "COCONUT SHELLS", x: 0.46, y: 0.12, w: 0.31, h: 0.35, at: 22 },
  { label: "PALM-LEAF MAT", x: 0.8, y: 0.05, w: 0.17, h: 0.22, at: 34 },
  { label: "OLD SILK SARIS ×4", x: 0.23, y: 0.48, w: 0.75, h: 0.44, at: 46 },
];
const IW = 1920, IH = 1280;

const CameraScan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  // Handheld drift + a slow tilt down the mat.
  const tilt = ramp(f, 0, 70, EASE.smooth);
  const dx = 14 * Math.sin(f / 17) + 8 * Math.sin(f / 7.3);
  const dy = 10 * Math.cos(f / 19) + 5 * Math.sin(f / 5.1) - tilt * 180;
  const shutter = dur - 22;
  const press = f >= shutter && f < shutter + 6 ? 0.86 : 1;
  const scanY = mix(-40, 1120, ramp(f, 2, 56, EASE.linear));
  const scan2 = -100;
  const found = f >= 60;
  const zoom = mix(1.08, 1, ramp(f, 0, 30, EASE.out));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <div style={{ position: "absolute", left: dx, top: dy, width: IW, height: IH }}>
          <Img src={staticFile("img/materials.png")} style={{ width: IW, height: IH, objectFit: "cover" }} />
          {OBJECTS.map((o) => (
            <Brackets key={o.label} at={o.at} x={o.x * IW} y={o.y * IH} w={o.w * IW} h={o.h * IH} label={o.label} labelSide={o.y > 0.4 ? "top" : "bottom"} />
          ))}
        </div>
      </AbsoluteFill>
      {/* Scanlines */}
      {[scanY, scan2].map((y, i) => (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y - 140, height: 140, background: "linear-gradient(180deg, rgba(227,162,26,0) 0%, rgba(227,162,26,0.22) 100%)", borderBottom: "4px solid #FFD36B", boxShadow: "0 0 30px rgba(255,211,107,0.9)", opacity: y > -60 && y < 1110 ? 1 : 0 }} />
      ))}
      <Vignette strength={0.5} color="#000" inner={0.55} />
      {/* Camera UI */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, background: "linear-gradient(180deg, rgba(0,0,0,0.6), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 230, background: "linear-gradient(0deg, rgba(0,0,0,0.7), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: "50%", top: 44, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 14, padding: "12px 26px", borderRadius: 999, background: "rgba(255,250,240,0.92)", boxShadow: softShadow(3) }}>
        <Img src={staticFile("brand/logo-mark.png")} style={{ width: 46, height: 46 }} />
        <span style={{ fontFamily: BRAND.body, fontWeight: 700, fontSize: 30, color: BRAND.ink }}>Discover · show what's around you</span>
      </div>
      {/* Viewfinder corners */}
      {[[120, 190, 1, 1], [1800, 190, -1, 1], [120, 860, 1, -1], [1800, 860, -1, -1]].map(([x, y, sx, sy], i) => (
        <div key={i} style={{ position: "absolute", left: sx > 0 ? x : x - 70, top: sy > 0 ? y : y - 70, width: 70, height: 70, borderColor: "rgba(255,255,255,0.85)", borderStyle: "solid", borderWidth: 0, [sy > 0 ? "borderTopWidth" : "borderBottomWidth"]: 4, [sx > 0 ? "borderLeftWidth" : "borderRightWidth"]: 4 } as React.CSSProperties} />
      ))}
      {/* Status line */}
      <div style={{ position: "absolute", left: 130, bottom: 92, display: "flex", alignItems: "center", gap: 14, fontFamily: BRAND.body, fontWeight: 800, fontSize: 32, letterSpacing: "0.08em", color: found ? "#FFD36B" : "#FFFAF0" }}>
        <div style={{ width: 18, height: 18, borderRadius: 9, background: found ? "#FFD36B" : "#FF5A4E", opacity: found || f % 16 < 10 ? 1 : 0.3 }} />
        {found ? "4 MATERIALS FOUND" : "GEMINI VISION · SCANNING…"}
      </div>
      {/* Shutter */}
      <div style={{ position: "absolute", left: 960 - 60, bottom: 54, width: 120, height: 120, borderRadius: 60, border: "8px solid #FFFAF0", display: "grid", placeItems: "center" }}>
        <div style={{ width: 88, height: 88, borderRadius: 44, background: "#FFFAF0", transform: `scale(${press})` }} />
      </div>
      {found && (
        <Chip at={60} tone="amber" style={{ right: 130, bottom: 100 }} size={30}>
          → 3 export ideas
        </Chip>
      )}
      <Flash at={shutter + 2} dur={10} />
      <Grain opacity={0.07} />
      
      <Sfx src="swoosh-quick" at={2} volume={0.35} />
      {OBJECTS.map((o) => <Sfx key={o.label} src="transition-snap" at={o.at} volume={0.22} />)}
      <Sfx src="click-camera" at={shutter} volume={0.8} />
    </AbsoluteFill>
  );
};

// Real UN Comtrade numbers (data/trends-snapshot.json, HS 420222, consistent reporters, USD bn).
const SERIES = [9.33, 11.51, 12.89, 13.48, 13.95];
const BUYERS = [
  { n: "China", v: 2.11 },
  { n: "USA", v: 1.74 },
  { n: "France", v: 1.08 },
  { n: "Italy", v: 0.93 },
];
const IDEAS = [
  { t: "Sari tote bags", p: "$15–35", img: "img/sari-tote.png", pos: "50% 50%" },
  { t: "Coir plant pots", p: "$4–12", img: "img/coir-pots.png", pos: "50% 50%" },
  { t: "Coconut shell bowls", p: "$6–18", img: "img/materials.png", pos: "62% 24%" },
];

const Analysis: React.FC<{ dur: number; base: number }> = ({ dur, base }) => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("d04", i) - base;
  const chartIn = ramp(f, 0, 14, EASE.snappy);
  const draw = ramp(f, 6, 40, EASE.smooth);
  const growthAt = w(35);
  const buyersAt = w(36);
  const dealAt = w(27);
  const priceAt = w(39);
  const shake = shakeAll(f, [growthAt, dealAt + 10], 10);
  // Chart geometry
  const CX = 150, CY = 300, CW = 640, CH = 300, MAX = 15;
  const pts = SERIES.map((v, i) => [CX + (i / 4) * CW, CY + CH - (v / MAX) * CH]);
  const visible = draw * 4;
  const path = pts
    .map((p, i) => {
      if (i === 0) return `M${p[0]},${p[1]}`;
      const t = Math.max(0, Math.min(1, visible - (i - 1)));
      if (t <= 0) return "";
      const [x0, y0] = pts[i - 1];
      return `L${mix(x0, p[0], t)},${mix(y0, p[1], t)}`;
    })
    .join(" ");
  const growth = (49.5 * ramp(f, growthAt, 18, EASE.out)).toFixed(1);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 70% at 40% 40%, #FFFAF0 0%, ${BRAND.paper} 60%, #E7D8BC 100%)`, transform: `translate(${shake.x}px, ${shake.y}px)` }}>
      {/* Chart card */}
      <div style={{ position: "absolute", left: 70, top: 150, width: 860, height: 820, borderRadius: 34, background: "#FFFDF8", boxShadow: softShadow(4), opacity: chartIn, transform: `translateY(${(1 - chartIn) * 40}px)` }}>
        <div style={{ position: "absolute", left: 50, top: 40, fontFamily: BRAND.body, fontWeight: 800, fontSize: 24, letterSpacing: "0.12em", color: "rgba(30,26,23,0.55)" }}>WORLD IMPORTS · TEXTILE HANDBAGS (HS 420222)</div>
        <svg width={860} height={700} style={{ position: "absolute", left: 0, top: 0 }}>
          {[0, 5, 10, 15].map((g) => (
            <g key={g}>
              <line x1={CX} x2={CX + CW} y1={CY + CH - (g / MAX) * CH} y2={CY + CH - (g / MAX) * CH} stroke="rgba(30,26,23,0.08)" strokeWidth={2} />
              <text x={CX - 18} y={CY + CH - (g / MAX) * CH + 8} textAnchor="end" fontFamily="Inter" fontSize={22} fill="rgba(30,26,23,0.45)">${g}B</text>
            </g>
          ))}
          {SERIES.map((_, i) => (
            <text key={i} x={CX + (i / 4) * CW} y={CY + CH + 40} textAnchor="middle" fontFamily="Inter" fontSize={22} fill="rgba(30,26,23,0.55)">{2020 + i}</text>
          ))}
          <path d={path} fill="none" stroke={BRAND.peacock ?? "#0F5C63"} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          {pts.map((p, i) => (visible >= i ? <circle key={i} cx={p[0]} cy={p[1]} r={11} fill="#FFFDF8" stroke={BRAND.peacock ?? "#0F5C63"} strokeWidth={6} /> : null))}
        </svg>
        {f >= growthAt && (
          <div style={{ position: "absolute", left: 470, top: 150, transform: `scale(${mix(2.2, 1, springAt(f, growthAt, { damping: 12, stiffness: 240 }))})`, transformOrigin: "left center" }}>
            <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 104, color: "#2E7D32", lineHeight: 1 }}>+{growth}%</div>
            <div style={{ fontFamily: BRAND.body, fontWeight: 700, fontSize: 26, color: "rgba(30,26,23,0.6)" }}>demand growth, 2020–2024</div>
          </div>
        )}
        <ImpactRing at={growthAt} x={640} y={210} color="#2E7D32" />
        {/* Top buyers */}
        <div style={{ position: "absolute", left: 50, top: 650, display: "flex", gap: 18 }}>
          {BUYERS.map((b, i) => {
            const t = ramp(f, buyersAt + i * 4, 14, EASE.overshoot);
            return (
              <div key={b.n} style={{ width: 178, opacity: Math.min(1, t * 2), transform: `translateY(${(1 - Math.min(1, t)) * 30}px)` }}>
                <div style={{ fontFamily: BRAND.body, fontWeight: 700, fontSize: 26, color: BRAND.ink }}>{b.n}</div>
                <div style={{ height: 16, borderRadius: 8, background: "rgba(15,92,99,0.12)", marginTop: 8 }}>
                  <div style={{ height: 16, borderRadius: 8, width: `${(b.v / 2.11) * 100 * Math.min(1, t)}%`, background: "#0F5C63" }} />
                </div>
                <div style={{ fontFamily: BRAND.body, fontWeight: 600, fontSize: 22, color: "rgba(30,26,23,0.6)", marginTop: 6 }}>${b.v.toFixed(2)}B</div>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 50, bottom: 22, fontFamily: BRAND.body, fontSize: 20, color: "rgba(30,26,23,0.5)" }}>Source: UN Comtrade · real data, 2020–2024 · ideas by Gemini</div>
      </div>
      {/* Idea cards dealt in */}
      {IDEAS.map((idea, i) => {
        const at = dealAt + i * 6;
        if (f < at) return null;
        const p = springAt(f, at, { damping: 14, stiffness: 180 });
        const priceHit = f >= priceAt ? springAt(f, priceAt + i * 3, { damping: 10, stiffness: 260 }) : 0;
        const top = 150 + i * 274;
        return (
          <div key={idea.t} style={{ position: "absolute", left: 990, top, width: 860, height: 250, borderRadius: 30, background: "#FFFDF8", boxShadow: softShadow(4), display: "flex", overflow: "hidden", transform: `translate(${(1 - p) * 700}px, ${(1 - p) * 120}px) rotate(${(1 - p) * 14}deg)` }}>
            <Img src={staticFile(idea.img)} style={{ width: 300, height: 250, objectFit: "cover", objectPosition: idea.pos }} />
            <div style={{ padding: "34px 36px", display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ fontFamily: BRAND.body, fontWeight: 800, fontSize: 22, letterSpacing: "0.12em", color: BRAND.amber }}>IDEA {i + 1}</div>
              <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 50, color: BRAND.maroon, lineHeight: 1.05 }}>{idea.t}</div>
              <div style={{ display: "flex", gap: 12 }}>
                <span style={{ fontFamily: BRAND.body, fontWeight: 800, fontSize: 30, padding: "6px 16px", borderRadius: 999, background: priceHit ? BRAND.amber : "rgba(227,162,26,0.18)", color: BRAND.ink, transform: `scale(${1 + 0.18 * Math.sin(Math.min(1, priceHit) * Math.PI)})` }}>{idea.p}</span>
                <span style={{ fontFamily: BRAND.body, fontWeight: 700, fontSize: 26, padding: "8px 16px", borderRadius: 999, background: "rgba(15,92,99,0.1)", color: "#0F5C63" }}>Easy to start</span>
              </div>
            </div>
          </div>
        );
      })}
      {IDEAS.map((_, i) => <ImpactRing key={i} at={dealAt + i * 6 + 6} x={1420} y={275 + i * 274} size={320} />)}
      <Kicker step="STEP 1" title="Find the right product" at={-20} />
      <Sfx src="whoosh-fast" at={0} volume={0.35} />
      {IDEAS.map((_, i) => <Sfx key={i} src="swoosh-quick" at={dealAt + i * 6} volume={0.3} />)}
      <Sfx src="impact-cine" at={growthAt} volume={0.35} />
    </AbsoluteFill>
  );
};

export const DiscoverScene: React.FC = () => {
  const dur = sceneById("d04").dur;
  const a = wordAt("d04", 6); // "Kamala points her camera…"
  const b = wordAt("d04", 12) + 4;
  const SCAN = 92;
  const c = b + SCAN;
  return (
    <>
      <Sequence durationInFrames={a + 2}>
        <Clip id="c04" fallback="img/kamala-sewing.png" start={1} dur={a} push={[1.02, 1.1]} />
        <Kicker step="STEP 1" title="Find the right product" dark />
      </Sequence>
      <Sequence from={a} durationInFrames={b - a + 2}>
        <Clip id="c01" fallback="img/materials.png" start={2} dur={b - a} push={[1.0, 1.12]} />
        <Kicker step="STEP 1" title="Find the right product" dark at={-20} />
        <Sfx src="swoosh-quick" at={0} volume={0.3} />
      </Sequence>
      <Sequence from={b} durationInFrames={SCAN}>
        <CameraScan dur={SCAN} />
        <Flash at={0} dur={6} />
      </Sequence>
      <Sequence from={c} durationInFrames={dur - c}>
        <Analysis dur={dur - c} base={c} />
      </Sequence>
    </>
  );
};
