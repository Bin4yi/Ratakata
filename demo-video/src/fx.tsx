import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BRAND } from "./vendor/_fixtures/Brand";
import { EASE, SpeedBlur, mix, ramp, softShadow } from "./vendor/_fixtures/Polish";
import { springAt } from "./vendor/_fixtures/Look";
import { FPS, LEAD_FRAMES, sceneById } from "./timeline";

/**
 * Motion helpers in the video-shotcraft style: slam entrances with impact rings and screen shake,
 * whip transitions with directional motion blur, scan brackets that spring onto targets, and
 * word-synced timing so every hit lands on the narration.
 */

export const RED = "#C8322B";
export const TEAL = "#0F5C63";

/** Frame (inside a scene) where the narrator says word `i` of that scene's line. */
export const wordAt = (sceneId: string, i: number) => {
  const s = sceneById(sceneId);
  const n = s.text.split(/\s+/).filter(Boolean).length || 1;
  return Math.round(LEAD_FRAMES + (i / n) * s.voiceSec * FPS);
};

/** Decaying screen shake after an impact at frame `at`. */
export const shake = (f: number, at: number, amp = 16, decay = 7) => {
  if (f < at) return { x: 0, y: 0 };
  const t = f - at;
  const e = amp * Math.exp(-t / decay);
  return { x: e * Math.sin(t * 2.3), y: e * Math.cos(t * 3.1) * 0.7 };
};
/** Sum of shakes for several impacts. */
export const shakeAll = (f: number, ats: number[], amp = 16) =>
  ats.reduce((acc, at) => {
    const s = shake(f, at, amp);
    return { x: acc.x + s.x, y: acc.y + s.y };
  }, { x: 0, y: 0 });

/** Expanding ring + spark burst on impact. */
export const ImpactRing: React.FC<{ at: number; x: number; y: number; color?: string; size?: number }> = ({ at, x, y, color = BRAND.amber, size = 260 }) => {
  const f = useCurrentFrame();
  if (f < at || f > at + 22) return null;
  const t = ramp(f, at, 18, EASE.out);
  const sparks = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2 + 0.3);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: (-size / 2) * t, top: (-size / 2) * t, width: size * t, height: size * t, borderRadius: "50%", border: `${mix(10, 1, t)}px solid ${color}`, opacity: 1 - t }} />
      {sparks.map((a, i) => {
        const r = mix(size * 0.18, size * 0.62, t);
        return <div key={i} style={{ position: "absolute", left: Math.cos(a) * r - 4, top: Math.sin(a) * r - 4, width: mix(14, 4, t), height: 6, borderRadius: 3, background: color, opacity: 1 - t, transform: `rotate(${(a * 180) / Math.PI}deg)` }} />;
      })}
    </div>
  );
};

/** White (or tinted) flash frame for hard cuts. */
export const Flash: React.FC<{ at: number; dur?: number; color?: string; peak?: number }> = ({ at, dur = 8, color = "#FFFDF7", peak = 0.95 }) => {
  const f = useCurrentFrame();
  if (f < at || f > at + dur) return null;
  const t = (f - at) / dur;
  return <AbsoluteFill style={{ background: color, opacity: peak * (1 - t) * (1 - t), pointerEvents: "none" }} />;
};

/** Text that slams in from 2.4× size with one overshoot. */
export const Slam: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; from?: number; rotate?: number }> = ({ at, children, style, from = 2.4, rotate = 0 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = springAt(f, at, { damping: 13, stiffness: 260 });
  const sc = mix(from, 1, p);
  const op = Math.min(1, (f - at) / 3);
  return <div style={{ ...style, opacity: op * (style?.opacity === undefined ? 1 : Number(style.opacity)), transform: `${style?.transform ?? ""} scale(${sc}) rotate(${rotate * (1 - p) + rotate * 0.0}deg)`, transformOrigin: "center" }}>{children}</div>;
};

/** Chip that pops in with a spring. */
export const Chip: React.FC<{ at: number; children: React.ReactNode; tone?: "light" | "dark" | "amber" | "red" | "teal"; style?: React.CSSProperties; size?: number }> = ({ at, children, tone = "light", style, size = 34 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = springAt(f, at, { damping: 12, stiffness: 220 });
  const bg = { light: "#FFFAF0", dark: BRAND.ink, amber: BRAND.amber, red: RED, teal: TEAL }[tone];
  const fg = tone === "light" || tone === "amber" ? BRAND.ink : "#FFFAF0";
  return (
    <div style={{ position: "absolute", padding: `${size * 0.42}px ${size * 0.8}px`, borderRadius: 999, background: bg, color: fg, fontFamily: BRAND.body, fontWeight: 700, fontSize: size, whiteSpace: "nowrap", boxShadow: softShadow(3), transform: `scale(${p})`, opacity: Math.min(1, p * 1.5), ...style }}>
      {children}
    </div>
  );
};

/** Big chapter kicker, e.g. "STEP 1" + title, slammed in at the top-left. */
export const Kicker: React.FC<{ step?: string; title: string; at?: number; dark?: boolean }> = ({ step, title, at = 2, dark }) => {
  const f = useCurrentFrame();
  const t = ramp(f, at, 12, EASE.snappy);
  const bar = ramp(f, at + 4, 14, EASE.snappy);
  return (
    <div style={{ position: "absolute", left: 90, top: 70, display: "flex", alignItems: "center", gap: 22, opacity: t, transform: `translateX(${(1 - t) * -60}px)` }}>
      {step && <div style={{ fontFamily: BRAND.body, fontWeight: 800, fontSize: 30, letterSpacing: "0.14em", color: BRAND.ink, background: BRAND.amber, padding: "10px 18px", borderRadius: 10 }}>{step}</div>}
      <div style={{ position: "relative", fontFamily: BRAND.font, fontWeight: 700, fontSize: 56, color: dark ? "#FFFAF0" : BRAND.maroon, textShadow: dark ? "0 2px 18px rgba(0,0,0,0.5)" : undefined }}>
        {title}
        <div style={{ position: "absolute", left: 0, bottom: -10, height: 6, width: `${bar * 100}%`, borderRadius: 3, background: BRAND.amber }} />
      </div>
    </div>
  );
};

/** Whip-in: the scene arrives from the right with directional motion blur. */
export const WhipIn: React.FC<{ children: React.ReactNode; dur?: number; dir?: 1 | -1 }> = ({ children, dur = 9, dir = 1 }) => {
  const f = useCurrentFrame();
  const pos = (fr: number) => mix(1920 * 0.55 * dir, 0, ramp(fr, 0, dur, EASE.snappy));
  const x = pos(f);
  const v = pos(f + 0.5) - pos(f - 0.5);
  return (
    <SpeedBlur vx={v} amount={0.5} max={60}>
      <AbsoluteFill style={{ transform: `translateX(${x}px)` }}>{children}</AbsoluteFill>
    </SpeedBlur>
  );
};

/** Viewfinder brackets that spring onto a box, with a typed machine label. */
export const Brackets: React.FC<{ at: number; x: number; y: number; w: number; h: number; label: string; color?: string; labelSide?: "top" | "bottom" }> = ({ at, x, y, w, h, label, color = BRAND.amber, labelSide = "top" }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = springAt(f, at, { damping: 15, stiffness: 200 });
  const arm = springAt(f, at + 3, { damping: 15, stiffness: 200 });
  const off = mix(76, 0, p);
  const L = mix(10, Math.min(56, w / 3, h / 3), arm);
  const flash = Math.max(0, 1 - (f - at) / 10);
  const chars = Math.floor(Math.max(0, f - at - 5) * 1.4);
  const corner = (cx: number, cy: number, sx: number, sy: number) => (
    <div style={{ position: "absolute", left: cx - (sx < 0 ? L : 0), top: cy - (sy < 0 ? L : 0), width: L, height: L, borderColor: color, borderStyle: "solid", borderWidth: 0, [sy > 0 ? "borderTopWidth" : "borderBottomWidth"]: 6, [sx > 0 ? "borderLeftWidth" : "borderRightWidth"]: 6 } as React.CSSProperties} />
  );
  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: color, opacity: 0.18 * flash, borderRadius: 8 }} />
      {corner(x - off, y - off, 1, 1)}
      {corner(x + w + off, y - off, -1, 1)}
      {corner(x - off, y + h + off, 1, -1)}
      {corner(x + w + off, y + h + off, -1, -1)}
      {f >= at + 5 && (
        <div style={{ position: "absolute", left: x - 3, top: labelSide === "top" ? y - 62 : y + h + 12, background: color, color: BRAND.ink, fontFamily: BRAND.body, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", padding: "8px 14px", borderRadius: 8, whiteSpace: "nowrap", clipPath: `inset(0 ${Math.max(0, 100 - ramp(f, at + 5, 8) * 100)}% 0 0)` }}>
          {label.slice(0, chars)}
          <span style={{ opacity: f % 10 < 5 ? 1 : 0 }}>▍</span>
        </div>
      )}
    </div>
  );
};

/** A sound effect at a frame within the current sequence. */
export const Sfx: React.FC<{ src: string; at: number; volume?: number }> = ({ src, at, volume = 0.5 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={150} layout="none">
    <Audio src={staticFile(`sfx/${src}.mp3`)} volume={volume} />
  </Sequence>
);

/** Phone with a real screen; `crop` scrolls the screenshot (px of the 1080-wide capture). */
export const PhoneShot: React.FC<{ screen: string; width?: number; scroll?: number; style?: React.CSSProperties; glow?: number }> = ({ screen, width = 440, scroll = 0, style, glow = 0 }) => {
  const h = width * (800 / 360) + 40;
  const inner = width - 40;
  const k = inner / 1080;
  return (
    <div style={{ position: "absolute", width, height: h, borderRadius: 66, padding: 12, background: "linear-gradient(145deg,#3a332c,#1b1714 40%,#4a4038 70%,#1b1714)", boxShadow: `0 50px 100px -30px rgba(40,25,10,0.6), 0 10px 24px rgba(40,25,10,0.3)${glow ? `, 0 0 ${80 * glow}px rgba(227,162,26,${0.6 * glow})` : ""}`, ...style }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 54, background: "#0d0b09", padding: 8, boxSizing: "border-box" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 46, overflow: "hidden", background: BRAND.paper, position: "relative" }}>
          <Img src={staticFile(screen)} style={{ width: "100%", display: "block", transform: `translateY(${-scroll * k}px)` }} />
        </div>
      </div>
    </div>
  );
};

/** Count-up number. */
export const useCount = (f: number, at: number, dur: number, to: number, decimals = 0) =>
  (to * ramp(f, at, dur, EASE.out)).toFixed(decimals);
