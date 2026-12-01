import React, { useEffect, useState } from "react";
import { AbsoluteFill, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { BRAND } from "./vendor/_fixtures/Brand";

/** Load the app's fonts before the first frame renders. */
const FONTS: [string, string, string][] = [
  ["Fraunces", "Fraunces-700.woff2", "700"],
  ["Inter", "Inter-400.woff2", "400"],
  ["Inter", "Inter-600.woff2", "600"],
  ["Inter", "Inter-700.woff2", "700"],
  ["Noto Sans Sinhala", "NotoSansSinhala-400.woff2", "400"],
  ["Noto Sans Sinhala", "NotoSansSinhala-700.woff2", "700"],
  ["Noto Sans Tamil", "NotoSansTamil-700.woff2", "700"],
];
export const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all(
      FONTS.map(([family, file, weight]) => {
        const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, { weight });
        document.fonts.add(face);
        return face.load();
      }),
    )
      .catch(() => {})
      .finally(() => continueRender(handle));
  }, [handle]);
};

/** Slow push-in on a still image (story beats between the product shots). */
export const KenBurns: React.FC<{ src: string; dur: number; from?: number; to?: number; origin?: string; fadeOut?: boolean }> = ({ src, dur, from = 1.02, to = 1.12, origin = "50% 45%", fadeOut = true }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, dur], [0, 1], { extrapolateRight: "clamp", easing: Easing.bezier(0.33, 0, 0.67, 1) });
  const op = interpolate(f, [0, 8, dur - 10, dur], [0, 1, 1, fadeOut ? 0 : 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.ink, opacity: op }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${from + (to - from) * k})`, transformOrigin: origin }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,17,15,0) 55%, rgba(20,17,15,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Chapter tag shown on the story images (e.g. "1 · Find the right product"). */
export const ChapterTag: React.FC<{ text: string; start?: number }> = ({ text, start = 6 }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [start, start + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0.7, 0.25, 1) });
  return (
    <div style={{ position: "absolute", left: 96, top: 84, opacity: t, transform: `translateY(${(1 - t) * 16}px)`, display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 10, height: 54, borderRadius: 5, background: BRAND.amber }} />
      <div style={{ fontFamily: BRAND.font, fontSize: 58, fontWeight: 700, color: BRAND.paper, textShadow: "0 2px 18px rgba(0,0,0,0.45)" }}>{text}</div>
    </div>
  );
};

/** Subtitles: the scene's narration split into short phrases, timed by word count. */
export const Subtitles: React.FC<{ text: string; startFrame: number; voiceSec: number; fps: number }> = ({ text, startFrame, voiceSec, fps }) => {
  const f = useCurrentFrame();
  if (!text) return null;
  const words = text.split(/\s+/);
  const chunks: string[][] = [];
  let cur: string[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 8 || /[.?!,:]$/.test(w) && cur.length >= 4) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.length && cur.length < 3 ? chunks[chunks.length - 1].push(...cur) : chunks.push(cur);
  const perWord = (voiceSec * fps) / words.length;
  let at = startFrame;
  const timed = chunks.map((c) => {
    const s = at;
    at += c.length * perWord;
    return { text: c.join(" "), s, e: at };
  });
  const cur2 = timed.find((c) => f >= c.s && f < c.e + 6);
  if (!cur2) return null;
  const op = interpolate(f, [cur2.s, cur2.s + 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 1400, padding: "8px 22px", borderRadius: 12, background: "rgba(20,17,15,0.7)", color: "#FFFAF0", fontFamily: BRAND.body, fontSize: 32, fontWeight: 600, lineHeight: 1.3, textAlign: "center", opacity: op }}>
        {cur2.text}
      </div>
    </div>
  );
};

/** Phone frame around a real screen capture (used by scenes that show one screen). */
export const Phone: React.FC<{ screen: string; width?: number; scrollPx?: number; style?: React.CSSProperties }> = ({ screen, width = 420, scrollPx = 0, style }) => {
  const h = width * (800 / 360) + 40;
  return (
    <div style={{ width, height: h, borderRadius: 64, padding: 12, background: "linear-gradient(145deg,#d9cdbb,#9d907f 30%,#c7baa7 55%,#7c705f 80%,#b5a894)", boxShadow: "0 40px 90px -30px rgba(40,25,10,0.55), 0 8px 20px rgba(40,25,10,0.25)", ...style }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 52, background: "#0d0b09", padding: 8, boxSizing: "border-box" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 44, overflow: "hidden", background: BRAND.paper, position: "relative" }}>
          <Img src={staticFile(screen)} style={{ width: "100%", display: "block", transform: `translateY(${-scrollPx}px)` }} />
        </div>
      </div>
    </div>
  );
};
