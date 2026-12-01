import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BRAND } from "../vendor/_fixtures/Brand";
import { EASE, Grain, mix, ramp, softShadow } from "../vendor/_fixtures/Polish";
import { springAt } from "../vendor/_fixtures/Look";
import { Brackets, Chip, ImpactRing, Kicker, PhoneShot, RED, Sfx, Slam, TEAL, shakeAll, wordAt } from "../fx";

/** Extra feature scenes for the long cut: Wali, checklist, maker page, real buyers, officers, offline. */

const PAPER_BG = `radial-gradient(ellipse 70% 70% at 40% 40%, #FFFAF0 0%, ${BRAND.paper} 60%, #E7D8BC 100%)`;
const SI = '"Noto Sans Sinhala"';
const GREEN = "#2E7D32";

/** A rounded card showing a crop of a real app screen. */
const Crop: React.FC<{ src: string; w: number; h: number; style?: React.CSSProperties }> = ({ src, w, h, style }) => (
  <div style={{ position: "absolute", width: w, height: h, borderRadius: 26, overflow: "hidden", background: "#FFFDF8", boxShadow: softShadow(4), ...style }}>
    <Img src={staticFile(src)} style={{ width: w, display: "block" }} />
  </div>
);

/* ───────────── e01 · Meet Wali ───────────── */
export const WaliScene: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("e01", i);
  const hero = springAt(f, w(4), { damping: 10, stiffness: 180 });
  const bob = Math.sin(f / 7) * 8;
  const moods = [
    { src: "wali/explore.png", label: "Find", x: 120 },
    { src: "wali/learn.png", label: "Learn", x: 360 },
    { src: "wali/market.png", label: "Market", x: 600 },
    { src: "wali/ship.png", label: "Sell", x: 840 },
  ];
  const cheer = w(16);
  const s = shakeAll(f, [cheer], 10);
  return (
    <AbsoluteFill style={{ background: PAPER_BG, transform: `translate(${s.x}px, ${s.y}px)` }}>
      <Kicker title="Meet Wali, her guide" at={w(4) - 4} />
      {/* Hero Wali (switches to the celebrate pose on "cheers every win") */}
      <Img
        src={staticFile(f >= cheer ? "wali/celebrate.png" : "wali/wave.png")}
        style={{ position: "absolute", left: 300, top: 170, width: 420, height: 420, objectFit: "contain", transform: `translateY(${bob}px) scale(${hero * (f >= cheer ? 1 + 0.12 * Math.max(0, 1 - (f - cheer) / 10) : 1)})`, filter: "drop-shadow(0 24px 30px rgba(60,30,10,0.25))" }}
      />
      <Chip at={w(7)} tone="amber" style={{ left: 640, top: 250 }} size={32}>Sri Lankan junglefowl</Chip>
      {/* One Wali per step */}
      {moods.map((m, i) => {
        const at = w(10) + i * 5;
        if (f < at) return null;
        const p = springAt(f, at, { damping: 11, stiffness: 220 });
        return (
          <div key={m.label} style={{ position: "absolute", left: m.x, top: 640, width: 200, textAlign: "center", transform: `translateY(${(1 - p) * 200}px) scale(${p})` }}>
            <Img src={staticFile(m.src)} style={{ width: 170, height: 170, objectFit: "contain" }} />
            <div style={{ marginTop: 4, display: "inline-block", padding: "6px 18px", borderRadius: 999, background: BRAND.maroon, color: "#FFFAF0", fontFamily: BRAND.body, fontWeight: 800, fontSize: 26 }}>{i + 1} · {m.label}</div>
          </div>
        );
      })}
      <ImpactRing at={cheer} x={510} y={380} size={520} />
      {/* Confetti on "cheers every win" */}
      {f >= cheer &&
        Array.from({ length: 26 }, (_, i) => {
          const t = (f - cheer) / 30;
          const a = (i / 26) * Math.PI * 2;
          const r = 120 + 420 * Math.min(1, t);
          const col = [BRAND.amber, BRAND.maroon, TEAL, "#E86A92"][i % 4];
          return <div key={i} style={{ position: "absolute", left: 510 + Math.cos(a) * r, top: 380 + Math.sin(a) * r * 0.7 + 260 * t * t, width: 14, height: 22, borderRadius: 4, background: col, opacity: Math.max(0, 1 - t * 0.9), transform: `rotate(${i * 40 + f * 12}deg)` }} />;
        })}
      <PhoneShot screen="screens/onboarding.png" width={400} style={{ left: 1370, top: 70, transform: `translateX(${(1 - springAt(f, 0, { damping: 15, stiffness: 160 })) * 700}px) rotate(4deg)` }} />
      <Sfx src="transition-snap" at={w(4)} volume={0.35} />
      {moods.map((_, i) => <Sfx key={i} src="swoosh-quick" at={w(10) + i * 5} volume={0.2} />)}
      <Sfx src="impact-cine" at={cheer} volume={0.35} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};

/* ───────────── e02 · Export checklist ───────────── */
const CHECKS = [
  ["Quality", "ගුණාත්මකභාවය", 6],
  ["Packaging", "ඇසුරුම්කරණය", 7],
  ["Labels", "ලේබල් කිරීම", 8],
  ["Registration", "ලියාපදිංචිය", 9],
  ["Pricing", "මිල නියම කිරීම", 10],
  ["Shipping", "නැව්ගත කිරීම", 11],
  ["Payment", "ගෙවීම", 13],
] as const;
export const ChecklistScene: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("e02", i);
  const done = CHECKS.filter(([, , i]) => f >= w(i)).length;
  return (
    <AbsoluteFill style={{ background: PAPER_BG }}>
      <Kicker step="STEP 2" title="Export checklist" />
      <div style={{ position: "absolute", left: 100, top: 190, width: 900 }}>
        {CHECKS.map(([en, si, wi], i) => {
          const at = w(wi);
          const inT = ramp(f, i * 3, 12, EASE.snappy);
          const tick = f >= at ? springAt(f, at, { damping: 10, stiffness: 260 }) : 0;
          return (
            <div key={en} style={{ display: "flex", alignItems: "center", gap: 24, height: 104, marginBottom: 12, padding: "0 30px", borderRadius: 22, background: tick ? "rgba(227,162,26,0.16)" : "#FFFDF8", border: `3px solid ${tick ? BRAND.amber : "rgba(30,26,23,0.08)"}`, boxShadow: softShadow(2), opacity: inT, transform: `translateX(${(1 - inT) * -80}px)` }}>
              <div style={{ width: 60, height: 60, borderRadius: 30, border: `4px solid ${tick ? GREEN : "rgba(30,26,23,0.25)"}`, background: tick ? GREEN : "transparent", display: "grid", placeItems: "center", transform: `scale(${tick ? mix(1.5, 1, Math.min(1, tick)) : 1})` }}>
                {tick > 0 && <span style={{ color: "#FFF", fontSize: 38, fontWeight: 900, fontFamily: BRAND.body }}>✓</span>}
              </div>
              <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 48, color: BRAND.ink, width: 360 }}>{en}</div>
              <div style={{ fontFamily: SI, fontWeight: 700, fontSize: 32, color: "rgba(30,26,23,0.55)" }}>{si}</div>
            </div>
          );
        })}
      </div>
      {/* Progress ring */}
      <svg width={260} height={260} style={{ position: "absolute", left: 1020, top: 360 }}>
        <circle cx={130} cy={130} r={110} fill="none" stroke="rgba(30,26,23,0.1)" strokeWidth={20} />
        <circle cx={130} cy={130} r={110} fill="none" stroke={GREEN} strokeWidth={20} strokeLinecap="round" strokeDasharray={`${(done / CHECKS.length) * 691} 691`} transform="rotate(-90 130 130)" />
        <text x={130} y={148} textAnchor="middle" fontFamily="Fraunces" fontWeight={700} fontSize={64} fill={BRAND.ink}>{done}/7</text>
      </svg>
      <PhoneShot screen="screens/learn-checklist.png" width={400} style={{ left: 1400, top: 70 }} />
      {CHECKS.map(([en, , wi]) => <Sfx key={en} src="transition-snap" at={w(wi)} volume={0.22} />)}
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};

/* ───────────── e03 · Maker page + QR ───────────── */
export const MakerPageScene: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("e03", i);
  const qrAt = w(9), scanAt = w(12), storyAt = w(14), okAt = w(20);
  const qr = springAt(f, qrAt, { damping: 12, stiffness: 200 });
  const scroll = mix(0, 900, ramp(f, storyAt, 40, EASE.smooth));
  const scanY = mix(0, 420, ramp(f, scanAt, 22, EASE.linear));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 70% at 50% 40%, #2E241D 0%, ${BRAND.ink} 75%)` }}>
      <Kicker step="STEP 3" title="Her own page, with a QR code" dark />
      <PhoneShot screen="screens/maker-page-full.png" width={440} scroll={scroll} style={{ left: 1300, top: 40, transform: `translateX(${(1 - springAt(f, 0, { damping: 15, stiffness: 160 })) * 700}px)` }} />
      {/* QR pops out of the page */}
      {f >= qrAt && (
        <div style={{ position: "absolute", left: 200, top: 250, width: 460, height: 460, padding: 24, borderRadius: 34, background: "#FFFDF8", boxShadow: "0 40px 90px rgba(0,0,0,0.5)", transform: `translate(${(1 - qr) * 900}px, ${(1 - qr) * 200}px) rotate(${(1 - qr) * 20 - 3}deg) scale(${mix(0.4, 1, qr)})` }}>
          <Img src={staticFile("screens/crop-qr.png")} style={{ width: 412, height: 412 }} />
          {f >= scanAt && f < scanAt + 30 && <div style={{ position: "absolute", left: 10, right: 10, top: 24 + scanY, height: 6, background: "#FFD36B", boxShadow: "0 0 24px #FFD36B" }} />}
          {f >= scanAt && <Brackets at={scanAt + 4} x={0} y={0} w={460} h={460} label="SCANNED" color={BRAND.amber} labelSide="bottom" />}
        </div>
      )}
      <Chip at={w(11)} tone="amber" style={{ left: 760, top: 300 }} size={36}>Buyers scan it</Chip>
      <Chip at={w(14)} tone="light" style={{ left: 760, top: 400 }} size={36}>Meet Kamala</Chip>
      <Chip at={w(17)} tone="light" style={{ left: 760, top: 500 }} size={36}>Read her story</Chip>
      <Slam at={okAt} rotate={-6} style={{ position: "absolute", left: 200, top: 820, padding: "14px 30px", border: `6px solid #7BC47F`, borderRadius: 18, color: "#7BC47F", fontFamily: BRAND.body, fontWeight: 900, fontSize: 46, letterSpacing: "0.05em", transform: "rotate(-6deg)" }}>
        ✓ ONLY WORDS SHE APPROVED
      </Slam>
      <ImpactRing at={qrAt + 6} x={430} y={480} />
      <Sfx src="whoosh-fast" at={qrAt} volume={0.35} />
      <Sfx src="click-camera" at={scanAt + 4} volume={0.4} />
      <Sfx src="impact-cine" at={okAt} volume={0.3} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

/* ───────────── e04 · Real buyers: translate + reply ───────────── */
const GENUINE = "Hi Kamala! I love the sari tote I saw on your page. Do you have one in blue or green? And how long would shipping to Germany take? I'd like to buy two as gifts for my sisters.";
export const BuyerReplyScene: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("e04", i);
  const typed = GENUINE.slice(0, Math.floor(Math.max(0, f - 4) * 4));
  const trAt = w(9), replyAt = w(14), approveAt = w(20);
  const tr = springAt(f, trAt, { damping: 14, stiffness: 200 });
  const rp = springAt(f, replyAt, { damping: 14, stiffness: 200 });
  const flipT = ramp(f, trAt, 14, EASE.snappy);
  return (
    <AbsoluteFill style={{ background: PAPER_BG }}>
      <Kicker step="STEP 4" title="Real buyers, real replies" />
      {/* Buyer's message in English */}
      <div style={{ position: "absolute", left: 100, top: 190, width: 760, padding: "26px 34px", borderRadius: "34px 34px 34px 8px", background: "#FFFDF8", boxShadow: softShadow(3), fontFamily: BRAND.body, fontSize: 32, lineHeight: 1.45, color: BRAND.ink }}>
        <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: "0.12em", color: "rgba(30,26,23,0.5)", marginBottom: 8 }}>BUYER · ENGLISH</div>
        {typed}
      </div>
      {/* Translation into Sinhala (real app output) */}
      {f >= trAt && (
        <div style={{ position: "absolute", left: 100, top: 560, transform: `perspective(1000px) rotateX(${(1 - flipT) * 80}deg)`, transformOrigin: "top" }}>
          <div style={{ fontFamily: BRAND.body, fontWeight: 800, fontSize: 22, letterSpacing: "0.12em", color: TEAL, marginBottom: 10, opacity: tr }}>↓ IN SINHALA</div>
          <Crop src="screens/crop-translation.png" w={760} h={394} />
        </div>
      )}
      {/* Drafted reply (real app output) */}
      {f >= replyAt && (
        <div style={{ position: "absolute", left: 960, top: 190, transform: `translateX(${(1 - rp) * 800}px)` }}>
          <div style={{ fontFamily: BRAND.body, fontWeight: 800, fontSize: 22, letterSpacing: "0.12em", color: BRAND.maroon, marginBottom: 10 }}>DRAFTED REPLY · ENGLISH + ITS MEANING</div>
          <Crop src="screens/crop-reply.png" w={860} h={374} />
          <Crop src="screens/crop-meaning.png" w={860} h={398} style={{ top: 420 }} />
        </div>
      )}
      <Chip at={approveAt} tone="dark" style={{ left: 1180, top: 960 }} size={36}>✓ She approves before it's sent</Chip>
      <Sfx src="swoosh-quick" at={trAt} volume={0.3} />
      <Sfx src="whoosh-fast" at={replyAt} volume={0.3} />
      <Sfx src="transition-snap" at={approveAt} volume={0.3} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};

/* ───────────── e05 · Co-op officers ───────────── */
const MAKERS = [
  { n: "Kamala", d: "Kalutara", p: "Sari tote bags", s: 1 },
  { n: "Selvi", d: "Jaffna", p: "Batik scarves", s: 2 },
  { n: "Fathima", d: "Puttalam", p: "Palmyra leaf baskets", s: 1 },
];
export const OfficerScene: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("e05", i);
  const addAt = w(7), followAt = w(10), helpAt = w(15);
  return (
    <AbsoluteFill style={{ background: PAPER_BG }}>
      <Kicker title="Co-op officer dashboard" />
      {MAKERS.map((m, i) => {
        const at = followAt + i * 6;
        if (f < at) return null;
        const p = springAt(f, at, { damping: 13, stiffness: 200 });
        const fill = ramp(f, at + 6, 18, EASE.out);
        const help = f >= helpAt && m.s === 1 && i === 2;
        return (
          <div key={m.n} style={{ position: "absolute", left: 100, top: 200 + i * 230, width: 1020, height: 200, borderRadius: 28, background: "#FFFDF8", boxShadow: softShadow(3), padding: "28px 36px", boxSizing: "border-box", transform: `translateX(${(1 - p) * -600}px)`, border: help ? `4px solid ${RED}` : "4px solid transparent" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 52, color: BRAND.maroon }}>{m.n}</div>
                <div style={{ fontFamily: BRAND.body, fontWeight: 600, fontSize: 28, color: "rgba(30,26,23,0.6)" }}>{m.d} · {m.p}</div>
              </div>
              <div style={{ display: "flex", gap: 14 }}>
                {[1, 2, 3, 4].map((k) => (
                  <div key={k} style={{ width: 44, height: 70, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", border: `4px solid ${BRAND.amber}`, background: k <= m.s * Math.min(1, fill * 1.4) + 0.001 && k <= m.s ? "#E86A92" : "transparent" }} />
                ))}
              </div>
              <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 56, color: BRAND.ink }}>{m.s}/4</div>
            </div>
            {help && <div style={{ position: "absolute", right: 30, bottom: -26, padding: "8px 18px", borderRadius: 999, background: RED, color: "#FFF", fontFamily: BRAND.body, fontWeight: 800, fontSize: 26 }}>← step in here</div>}
          </div>
        );
      })}
      <Chip at={addAt} tone="amber" style={{ left: 840, top: 66 }} size={32}>+ Add a maker</Chip>
      <PhoneShot screen="screens/officer-full.png" width={400} scroll={mix(0, 1650, ramp(f, followAt, 30, EASE.smooth))} style={{ left: 1400, top: 70 }} />
      <Sfx src="transition-snap" at={addAt} volume={0.3} />
      {MAKERS.map((m, i) => <Sfx key={m.n} src="swoosh-quick" at={followAt + i * 6} volume={0.22} />)}
      <Sfx src="impact-cine" at={helpAt} volume={0.25} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};

/* ───────────── e06 · Works offline ───────────── */
export const OfflineScene: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("e06", i);
  const noSig = w(1), works = w(6), sync = w(10);
  const offline = f >= noSig && f < sync;
  const s = shakeAll(f, [noSig], 12);
  const bars = (on: boolean) => (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 90 }}>
      {[30, 50, 70, 90].map((h, i) => (
        <div key={i} style={{ width: 22, height: h, borderRadius: 6, background: on ? GREEN : "rgba(255,250,240,0.2)" }} />
      ))}
    </div>
  );
  const spin = f >= sync ? (f - sync) * 14 : 0;
  const synced = f >= sync + 20;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 70% at 50% 40%, #2E241D 0%, ${BRAND.ink} 75%)`, transform: `translate(${s.x}px, ${s.y}px)` }}>
      <div style={{ position: "absolute", left: 150, top: 200, display: "flex", alignItems: "center", gap: 40 }}>
        <div style={{ position: "relative" }}>
          {bars(!offline)}
          {offline && <div style={{ position: "absolute", left: -10, top: 40, width: 130, height: 8, background: RED, transform: "rotate(-35deg)", borderRadius: 4 }} />}
        </div>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 96, color: offline ? "#FF8A80" : "#FFFAF0" }}>{offline ? "No signal" : synced ? "Back online" : "Online"}</div>
      </div>
      <Slam at={works} style={{ position: "absolute", left: 150, top: 400, fontFamily: BRAND.font, fontWeight: 700, fontSize: 80, color: BRAND.amber }}>Still works.</Slam>
      <Chip at={works + 6} tone="light" style={{ left: 150, top: 540 }} size={34}>Saved work stays safe on the phone</Chip>
      {f >= sync && (
        <div style={{ position: "absolute", left: 150, top: 680, display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 90, height: 90, borderRadius: 45, border: `8px solid ${synced ? GREEN : "rgba(255,250,240,0.25)"}`, borderTopColor: synced ? GREEN : BRAND.amber, transform: `rotate(${synced ? 0 : spin}deg)`, display: "grid", placeItems: "center", color: GREEN, fontSize: 50, fontWeight: 900 }}>{synced ? "✓" : ""}</div>
          <div style={{ fontFamily: BRAND.body, fontWeight: 800, fontSize: 48, color: "#FFFAF0" }}>{synced ? "Synced" : "Syncing…"}</div>
        </div>
      )}
      <PhoneShot screen={offline || f < noSig ? "screens/offline.png" : "screens/learn-checklist.png"} width={420} style={{ left: 1300, top: 60 }} glow={synced ? 0.6 : 0} />
      <Sfx src="transition-soft" at={noSig} volume={0.35} />
      <Sfx src="transition-snap" at={works} volume={0.3} />
      <Sfx src="impact-cine" at={sync + 20} volume={0.25} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};
