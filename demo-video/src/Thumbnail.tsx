import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BRAND } from "./vendor/_fixtures/Brand";
import { useFonts } from "./common";

/**
 * YouTube thumbnail, 1280×720, product-pitch style: the app front and centre (three real screens),
 * one bold promise, the four steps, and callouts for the three standout features.
 */
const GREEN = "#2E7D32";
const RED = "#C8322B";
const TEAL = "#0F5C63";

const Phone: React.FC<{ screen: string; x: number; y: number; w: number; r: number; z: number; scroll?: number }> = ({ screen, x, y, w, r, z, scroll = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * (800 / 360) + 16, borderRadius: w * 0.16, padding: 7, background: "linear-gradient(145deg,#3a332c,#1b1714 40%,#4a4038 70%,#1b1714)", transform: `rotate(${r}deg)`, boxShadow: "0 30px 60px rgba(40,15,10,0.45), 0 8px 18px rgba(40,15,10,0.3)", zIndex: z }}>
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.13, overflow: "hidden", background: BRAND.paper }}>
      <Img src={staticFile(screen)} style={{ width: "100%", display: "block", transform: `translateY(${-scroll}px)` }} />
    </div>
  </div>
);

const Callout: React.FC<{ x: number; y: number; bg: string; fg?: string; children: React.ReactNode; r?: number }> = ({ x, y, bg, fg = "#FFFAF0", children, r = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, zIndex: 10, padding: "12px 22px", borderRadius: 999, background: bg, color: fg, fontFamily: BRAND.body, fontWeight: 800, fontSize: 28, whiteSpace: "nowrap", transform: `rotate(${r}deg)`, boxShadow: "0 10px 24px rgba(0,0,0,0.3)", border: "3px solid #FFFAF0" }}>
    {children}
  </div>
);

export const ThumbnailPitch: React.FC = () => {
  useFonts();
  const steps = ["Find", "Learn", "Market", "Sell"];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 90% at 25% 40%, #FFFAF0 0%, ${BRAND.paper} 55%, #E9D9BC 100%)`, overflow: "hidden" }}>
      {/* Maroon stage behind the phones */}
      <div style={{ position: "absolute", left: 640, top: -120, width: 900, height: 980, background: `linear-gradient(160deg, ${BRAND.maroon} 0%, #5A1420 100%)`, transform: "rotate(12deg)", borderRadius: 60 }} />
      <div style={{ position: "absolute", left: 760, top: 120, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(227,162,26,0.45), rgba(227,162,26,0) 70%)" }} />

      {/* Left: brand + promise */}
      <div style={{ position: "absolute", left: 50, top: 44, display: "flex", alignItems: "center", gap: 12 }}>
        <Img src={staticFile("brand/logo-mark.png")} style={{ width: 70, height: 70 }} />
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 52, color: BRAND.maroon }}>Ratakata</div>
        <div style={{ marginLeft: 10, padding: "8px 16px", borderRadius: 999, background: "#FFFDF8", border: "2px solid rgba(30,26,23,0.12)", boxShadow: "0 4px 12px rgba(60,30,10,0.12)", fontFamily: BRAND.body, fontWeight: 800, fontSize: 21, color: BRAND.ink, whiteSpace: "nowrap" }}>
          <span style={{ color: "#4285F4" }}>✦</span> Powered by Google Gemini
        </div>
      </div>
      <div style={{ position: "absolute", left: 50, top: 150, whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 76, lineHeight: 1.02, color: BRAND.ink }}>Sell your craft</div>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 76, lineHeight: 1.02, color: BRAND.ink }}>
          to the <span style={{ color: "#C88A0E" }}>world</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 50, top: 345, padding: "12px 24px", borderRadius: 14, background: BRAND.maroon, color: "#FFFAF0", fontFamily: BRAND.body, fontWeight: 800, fontSize: 32 }}>
        AI export partner for rural makers
      </div>
      {/* Four steps */}
      <div style={{ position: "absolute", left: 50, top: 450, display: "flex", gap: 10 }}>
        {steps.map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px 10px 10px", borderRadius: 999, background: "#FFFDF8", boxShadow: "0 6px 16px rgba(60,30,10,0.15)", fontFamily: BRAND.body, fontWeight: 800, fontSize: 26, color: BRAND.ink }}>
            <span style={{ width: 36, height: 36, borderRadius: 18, background: BRAND.amber, display: "grid", placeItems: "center", fontSize: 22 }}>{i + 1}</span>
            {s}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 54, top: 548, display: "flex", gap: 16, alignItems: "baseline", fontWeight: 700, fontSize: 32, color: "rgba(30,26,23,0.75)" }}>
        <span style={{ fontFamily: '"Noto Sans Sinhala"' }}>සිංහල</span>
        <span>·</span>
        <span style={{ fontFamily: '"Noto Sans Tamil"' }}>தமிழ்</span>
        <span>·</span>
        <span style={{ fontFamily: BRAND.body }}>English</span>
      </div>
      <div style={{ position: "absolute", left: 54, top: 620, fontFamily: BRAND.body, fontWeight: 700, fontSize: 24, color: "rgba(30,26,23,0.55)" }}>QR maker page · co-op dashboard · works offline</div>

      {/* Right: the product */}
      <Phone screen="screens/learn-answer.png" x={690} y={150} w={220} r={-9} z={1} />
      <Phone screen="screens/sell-scam.png" x={1040} y={150} w={220} r={9} z={1} />
      <Phone screen="screens/discover.png" x={850} y={70} w={262} r={0} z={2} />

      {/* Wali, the app's guide, peeking over the phones */}
      <Img src={staticFile("wali/wave.png")} style={{ position: "absolute", left: 1105, top: 4, width: 175, height: 175, objectFit: "contain", zIndex: 5, transform: "rotate(8deg)", filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.35))" }} />
      <Callout x={985} y={300} bg={GREEN} r={-3}>▲ +49.5% demand</Callout>
      <Callout x={668} y={570} bg={TEAL} r={-4}>✓ Official sources</Callout>
      <Callout x={1010} y={610} bg={RED} r={4}>⚠ Scam flagged</Callout>
    </AbsoluteFill>
  );
};

/**
 * Main YouTube thumbnail (1280×720): Kamala at her sewing machine, one bold promise, the four
 * steps, the real app on a phone with Wali on top, and the Gemini badge.
 */
export const Thumbnail: React.FC = () => {
  useFonts();
  const steps = ["Find", "Learn", "Market", "Sell"];
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.maroon, overflow: "hidden" }}>
      <Img src={staticFile("img/thumb-kamala.png")} style={{ position: "absolute", left: 400, top: -20, width: 1040, height: 760, objectFit: "cover", objectPosition: "30% 40%", filter: "saturate(1.12) contrast(1.06)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, #4E0F19 0%, #641723 40%, rgba(100,23,35,0.72) 52%, rgba(100,23,35,0) 64%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(20,8,6,0.5) 0%, rgba(20,8,6,0) 32%)" }} />
      {/* Warm glow behind the headline */}
      <div style={{ position: "absolute", left: -120, top: 120, width: 760, height: 420, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(227,162,26,0.22), rgba(227,162,26,0))" }} />

      {/* Brand + Gemini badge */}
      <div style={{ position: "absolute", left: 48, top: 36, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 74, height: 74, borderRadius: 37, background: "#FFF6E6", display: "grid", placeItems: "center", boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
          <Img src={staticFile("brand/logo-mark.png")} style={{ width: 62, height: 62 }} />
        </div>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 46, color: "#FFF6E6" }}>Ratakata</div>
        <div style={{ marginLeft: 8, padding: "8px 16px", borderRadius: 999, background: "#FFFFFF", boxShadow: "0 6px 16px rgba(0,0,0,0.3)", fontFamily: BRAND.body, fontWeight: 800, fontSize: 21, color: "#1F1F1F", whiteSpace: "nowrap" }}>
          <span style={{ color: "#4285F4" }}>✦</span> Powered by Google Gemini
        </div>
      </div>

      {/* Headline */}
      <div style={{ position: "absolute", left: 48, top: 150, whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 72, lineHeight: 1.0, color: "#FFF6E6", textShadow: "0 4px 20px rgba(0,0,0,0.45)" }}>From her village</div>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 112, lineHeight: 1.06, color: "#F2B533", textShadow: "0 4px 24px rgba(0,0,0,0.45)" }}>to the world</div>
      </div>

      <div style={{ position: "absolute", left: 48, top: 392, padding: "13px 26px", borderRadius: 999, background: BRAND.amber, color: BRAND.ink, fontFamily: BRAND.body, fontWeight: 800, fontSize: 34, boxShadow: "0 8px 24px rgba(0,0,0,0.35)" }}>
        Your AI export partner
      </div>

      {/* Four steps */}
      <div style={{ position: "absolute", left: 48, top: 486, display: "flex", gap: 10 }}>
        {steps.map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px 8px 8px", borderRadius: 999, background: "rgba(255,246,230,0.95)", boxShadow: "0 6px 16px rgba(0,0,0,0.3)", fontFamily: BRAND.body, fontWeight: 800, fontSize: 25, color: BRAND.ink }}>
            <span style={{ width: 34, height: 34, borderRadius: 17, background: BRAND.maroon, color: "#FFF6E6", display: "grid", placeItems: "center", fontSize: 20 }}>{i + 1}</span>
            {s}
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", left: 52, top: 580, fontWeight: 700, fontSize: 34, color: "#FFF6E6", display: "flex", gap: 18, alignItems: "baseline", textShadow: "0 2px 10px rgba(0,0,0,0.4)" }}>
        <span style={{ fontFamily: '"Noto Sans Sinhala"' }}>සිංහල</span>
        <span style={{ opacity: 0.6 }}>·</span>
        <span style={{ fontFamily: '"Noto Sans Tamil"' }}>தமிழ்</span>
        <span style={{ opacity: 0.6 }}>·</span>
        <span style={{ fontFamily: BRAND.body }}>English</span>
      </div>

      {/* Real app on a phone, Wali on top, one proof point */}
      <div style={{ position: "absolute", left: 1020, top: 190, width: 236, height: 500, borderRadius: 38, padding: 7, background: "linear-gradient(145deg,#3a332c,#1b1714 40%,#4a4038 70%,#1b1714)", transform: "rotate(7deg)", boxShadow: "0 24px 50px rgba(0,0,0,0.55)" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 32, overflow: "hidden", background: BRAND.paper }}>
          <Img src={staticFile("screens/discover.png")} style={{ width: "100%", display: "block" }} />
        </div>
      </div>
      <Img src={staticFile("wali/wave.png")} style={{ position: "absolute", left: 1105, top: 40, width: 165, height: 165, objectFit: "contain", transform: "rotate(9deg)", filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.4))" }} />
      <div style={{ position: "absolute", left: 905, top: 612, padding: "11px 20px", borderRadius: 999, background: "#2E7D32", color: "#FFF", border: "3px solid #FFF6E6", fontFamily: BRAND.body, fontWeight: 800, fontSize: 27, transform: "rotate(-4deg)", boxShadow: "0 10px 24px rgba(0,0,0,0.4)", whiteSpace: "nowrap" }}>
        ▲ +49.5% demand
      </div>
    </AbsoluteFill>
  );
};
