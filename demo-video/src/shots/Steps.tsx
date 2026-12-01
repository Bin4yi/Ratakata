import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BRAND } from "../vendor/_fixtures/Brand";
import { EASE, Grain, Vignette, mix, ramp, softShadow } from "../vendor/_fixtures/Polish";
import { springAt } from "../vendor/_fixtures/Look";
import { Chip, Flash, ImpactRing, Kicker, PhoneShot, RED, Sfx, Slam, TEAL, shakeAll, wordAt } from "../fx";
import { sceneById } from "../timeline";
import { Clip } from "./Story";
import box from "../../public/brand/island-box.json";

const PAPER_BG = `radial-gradient(ellipse 70% 70% at 40% 40%, #FFFAF0 0%, ${BRAND.paper} 60%, #E7D8BC 100%)`;
const SI = '"Noto Sans Sinhala"';

/* ───────────── d05 · Learn ───────────── */
const QUESTION = "අපනයනකරුවෙකු ලෙස ලියාපදිංචි වන්නේ කොහොමද?";
export const LearnScene: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("d05", i);
  const ask = w(5);
  const pill = ramp(f, ask - 6, 12, EASE.snappy);
  const typed = Array.from(QUESTION).slice(0, Math.floor(Math.max(0, f - ask - 4) * 1.6)).join("");
  const listening = f >= ask && f < ask + 30;
  const phoneAt = w(9);
  const ph = springAt(f, phoneAt, { damping: 15, stiffness: 160 });
  const cited = w(26);
  const s = shakeAll(f, [cited], 10);
  return (
    <AbsoluteFill style={{ background: PAPER_BG, transform: `translate(${s.x}px, ${s.y}px)` }}>
      <Kicker step="STEP 2" title="Learn to export" />
      {/* Voice pill with a live waveform */}
      <div style={{ position: "absolute", left: 100, top: 220, width: 860, height: 130, borderRadius: 65, background: "rgba(255,253,248,0.85)", boxShadow: softShadow(4), display: "flex", alignItems: "center", gap: 26, padding: "0 34px", opacity: pill, transform: `scale(${mix(0.85, 1, pill)})` }}>
        <div style={{ width: 80, height: 80, borderRadius: 40, background: listening ? RED : BRAND.maroon, display: "grid", placeItems: "center", boxShadow: listening ? `0 0 0 ${8 + 6 * Math.sin(f / 3)}px rgba(200,50,43,0.25)` : undefined }}>
          <svg width={36} height={36} viewBox="0 0 24 24" fill="none" stroke="#FFFAF0" strokeWidth={2.4} strokeLinecap="round"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0M12 17v5" /></svg>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 7, height: 80 }}>
          {Array.from({ length: 34 }, (_, i) => {
            const amp = listening ? 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7 + f * 0.55) * Math.cos(i * 0.6 - f * 0.31)) : 0.12;
            return <div key={i} style={{ width: 8, height: 80 * amp, borderRadius: 4, background: listening ? BRAND.maroon : "rgba(122,31,43,0.3)" }} />;
          })}
        </div>
        <div style={{ fontFamily: BRAND.body, fontWeight: 800, fontSize: 26, letterSpacing: "0.1em", color: "rgba(30,26,23,0.55)" }}>{listening ? "LISTENING" : "සිංහල"}</div>
      </div>
      {/* The question in Sinhala */}
      {f >= ask + 4 && (
        <div style={{ position: "absolute", left: 100, top: 390, maxWidth: 860, padding: "28px 36px", borderRadius: "34px 34px 34px 8px", background: TEAL, color: "#FFFAF0", boxShadow: softShadow(3) }}>
          <div style={{ fontFamily: SI, fontWeight: 700, fontSize: 50, lineHeight: 1.35 }}>{typed}<span style={{ opacity: f % 10 < 5 ? 1 : 0 }}>▍</span></div>
          <div style={{ fontFamily: BRAND.body, fontWeight: 600, fontSize: 28, opacity: 0.75, marginTop: 8 }}>"How do I register as an exporter?"</div>
        </div>
      )}
      <Chip at={w(13)} tone="dark" style={{ left: 100, top: 730 }} size={34}>Gemini · official sources only</Chip>
      <Chip at={w(19)} tone="light" style={{ left: 100, top: 830 }} size={34}>Sri Lanka Customs</Chip>
      <Chip at={w(22)} tone="light" style={{ left: 480, top: 830 }} size={34}>Export Development Board</Chip>
      {/* Phone with the real answer */}
      <PhoneShot screen="screens/learn-answer.png" width={420} style={{ left: 1260, top: 50, transform: `translateX(${(1 - ph) * 900}px) rotate(${(1 - ph) * 12}deg)` }} glow={f >= cited ? 0.6 : 0} />
      <Slam at={cited} rotate={-8} style={{ position: "absolute", left: 1010, top: 800, padding: "16px 30px", border: `6px solid #2E7D32`, borderRadius: 18, color: "#2E7D32", fontFamily: BRAND.body, fontWeight: 900, fontSize: 48, letterSpacing: "0.06em", background: "rgba(255,253,248,0.92)", transform: "rotate(-8deg)" }}>
        ✓ EVERY ANSWER CITED
      </Slam>
      <ImpactRing at={cited} x={1240} y={850} color="#2E7D32" size={360} />
      <Sfx src="transition-soft" at={ask - 6} volume={0.3} />
      <Sfx src="whoosh-fast" at={phoneAt} volume={0.35} />
      <Sfx src="swoosh-quick" at={w(19)} volume={0.25} />
      <Sfx src="swoosh-quick" at={w(22)} volume={0.25} />
      <Sfx src="impact-cine" at={cited} volume={0.3} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};

/* ───────────── d06 · Market (quad split) ───────────── */
const BUYERS = [
  { n: "China", v: 2.11 },
  { n: "USA", v: 1.74 },
  { n: "France", v: 1.08 },
  { n: "Italy", v: 0.93 },
];
const WHEN = [
  ["China", "Chinese New Year", "Jan–Feb"],
  ["USA", "Black Friday", "Nov"],
  ["USA", "Valentine's Day", "Feb"],
  ["France", "Christmas", "Nov–Dec"],
];
const Quad: React.FC<{ at: number; x: number; y: number; label: string; children: React.ReactNode; dark?: boolean }> = ({ at, x, y, label, children, dark }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = springAt(f, at, { damping: 16, stiffness: 240 });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 946, height: 526, borderRadius: 26, overflow: "hidden", background: dark ? BRAND.ink : "#FFFDF8", boxShadow: softShadow(3), transform: `scale(${mix(1.12, 1, p)})`, opacity: Math.min(1, (f - at) / 3) }}>
      {children}
      <div style={{ position: "absolute", left: 28, top: 24, fontFamily: BRAND.body, fontWeight: 900, fontSize: 26, letterSpacing: "0.14em", color: BRAND.ink, background: BRAND.amber, padding: "8px 16px", borderRadius: 10 }}>{label}</div>
    </div>
  );
};
export const MarketScene: React.FC = () => {
  const f = useCurrentFrame();
  const dur = sceneById("d06").dur;
  const w = (i: number) => wordAt("d06", i);
  const cut = w(4) - 2;
  const q = [w(4), w(6), w(8), w(16)];
  return (
    <>
      <Sequence durationInFrames={cut + 2}>
        <Clip id="c05" fallback="img/sari-tote.png" dur={cut} push={[1.0, 1.1]} />
        <Kicker step="STEP 3" title="Market it" dark />
      </Sequence>
      <Sequence from={cut} durationInFrames={dur - cut}>
        <AbsoluteFill style={{ background: BRAND.ink }}>
          <MarketQuads q={q.map((v) => v - cut)} />
        </AbsoluteFill>
        <Flash at={0} dur={6} />
      </Sequence>
      {q.map((v, i) => <Sfx key={i} src="transition-snap" at={v} volume={0.3} />)}
    </>
  );
};
const MarketQuads: React.FC<{ q: number[] }> = ({ q }) => {
  const f = useCurrentFrame();
  const G = 10;
  return (
    <>
      <Quad at={q[0]} x={G} y={G} label="WHO BUYS">
        <div style={{ position: "absolute", left: 60, top: 120, right: 60 }}>
          {BUYERS.map((b, i) => {
            const t = ramp(f, q[0] + 4 + i * 4, 16, EASE.snappy);
            return (
              <div key={b.n} style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 26 }}>
                <div style={{ width: 150, fontFamily: BRAND.body, fontWeight: 700, fontSize: 36, color: BRAND.ink }}>{b.n}</div>
                <div style={{ flex: 1, height: 34, borderRadius: 17, background: "rgba(15,92,99,0.1)" }}>
                  <div style={{ height: 34, borderRadius: 17, width: `${(b.v / 2.11) * 100 * t}%`, background: TEAL }} />
                </div>
                <div style={{ width: 130, textAlign: "right", fontFamily: BRAND.body, fontWeight: 800, fontSize: 34, color: BRAND.ink }}>${(b.v * t).toFixed(1)}B</div>
              </div>
            );
          })}
          <div style={{ fontFamily: BRAND.body, fontSize: 22, color: "rgba(30,26,23,0.5)" }}>World imports 2024 · UN Comtrade</div>
        </div>
      </Quad>
      <Quad at={q[1]} x={946 + G * 2} y={G} label="WHEN TO SELL">
        <div style={{ position: "absolute", left: 60, top: 116, right: 60, display: "flex", flexDirection: "column", gap: 18 }}>
          {WHEN.map(([c, e, m], i) => {
            const t = springAt(f, q[1] + 4 + i * 5, { damping: 13, stiffness: 220 });
            return (
              <div key={e + c} style={{ display: "flex", alignItems: "center", gap: 18, transform: `translateX(${(1 - t) * 300}px)`, opacity: Math.min(1, t) }}>
                <div style={{ width: 130, fontFamily: BRAND.body, fontWeight: 800, fontSize: 30, color: "rgba(30,26,23,0.6)" }}>{c}</div>
                <div style={{ flex: 1, padding: "14px 22px", borderRadius: 999, border: "2px solid rgba(30,26,23,0.15)", fontFamily: BRAND.body, fontWeight: 700, fontSize: 32, color: BRAND.ink, display: "flex", justifyContent: "space-between" }}>
                  <span>{e}</span>
                  <span style={{ color: BRAND.maroon }}>{m}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Quad>
      <Quad at={q[2]} x={G} y={526 + G * 2} label="LISTING · ENGLISH + සිංහල">
        <div style={{ position: "absolute", left: 50, top: 110, right: 50, display: "flex", gap: 30 }}>
          <div style={{ flex: 1, fontFamily: BRAND.font, fontWeight: 700, fontSize: 40, color: BRAND.maroon, lineHeight: 1.2 }}>
            {"Upcycled Silk Sari Tote Bag, Handmade in Sri Lanka".slice(0, Math.floor(Math.max(0, f - q[2] - 4) * 2.2))}
          </div>
          <div style={{ width: 3, background: BRAND.amber, borderRadius: 2, opacity: ramp(f, q[2] + 14, 8) }} />
          <div style={{ flex: 1, fontFamily: SI, fontWeight: 700, fontSize: 34, color: BRAND.ink, lineHeight: 1.45, opacity: ramp(f, q[2] + 16, 12) }}>පරණ සිල්ක් සාරියකින් මැසූ ටෝට් බෑග්, ශ්‍රී ලංකාවේ අතින් සෑදූ</div>
        </div>
        <div style={{ position: "absolute", left: 50, top: 400, display: "flex", gap: 12 }}>
          {["sari bag", "upcycled tote", "handmade bag", "eco gift"].map((t, i) => (
            <span key={t} style={{ padding: "8px 18px", borderRadius: 999, background: "rgba(227,162,26,0.18)", fontFamily: BRAND.body, fontWeight: 700, fontSize: 24, color: BRAND.ink, opacity: ramp(f, q[2] + 24 + i * 3, 8) }}>{t}</span>
          ))}
        </div>
      </Quad>
      <Quad at={q[3]} x={946 + G * 2} y={526 + G * 2} label="POSTERS FROM HER PHOTO" dark>
        {[
          { src: "screens/poster-square.png", w: 380, h: 380, x: 90, y: 110, r: -6, d: 0 },
          { src: "screens/poster-story.png", w: 236, h: 420, x: 540, y: 80, r: 5, d: 5 },
        ].map((p) => {
          const t = springAt(f, q[3] + 4 + p.d, { damping: 12, stiffness: 200 });
          return <Img key={p.src} src={staticFile(p.src)} style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, objectFit: "cover", borderRadius: 14, boxShadow: "0 20px 50px rgba(0,0,0,0.5)", transform: `translateY(${(1 - t) * 500}px) rotate(${p.r * t}deg)` }} />;
        })}
      </Quad>
    </>
  );
};

/* ───────────── d07 · Approve ───────────── */
export const ApproveScene: React.FC = () => {
  const f = useCurrentFrame();
  const dur = sceneById("d07").dur;
  const w = (i: number) => wordAt("d07", i);
  const tap = w(9) - 4;
  const s = shakeAll(f, [tap + 2], 18);
  const tapT = ramp(f, tap, 14, EASE.out);
  // Approve button on the captured screen (1080-wide capture) → phone coordinates.
  const PW = 440, k = (PW - 40) / 1080;
  const PX = 1100, PY = 40;
  const bx = PX + 20 + 540 * k, by = PY + 20 + 1915 * k;
  return (
    <AbsoluteFill style={{ background: PAPER_BG, transform: `translate(${s.x}px, ${s.y}px)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 900, height: 1080, overflow: "hidden" }}>
        <Clip id="c07" fallback="img/kamala-sewing.png" start={2} dur={dur} push={[1.05, 1.12]} />
      </div>
      <Slam at={w(5)} style={{ position: "absolute", left: 60, top: 70, fontFamily: BRAND.font, fontWeight: 700, fontSize: 80, color: "#FFFAF0", textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}>
        The AI prepares.
      </Slam>
      <Slam at={w(8)} style={{ position: "absolute", left: 60, top: 180, fontFamily: BRAND.font, fontWeight: 700, fontSize: 80, color: BRAND.amber, textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}>
        Kamala approves.
      </Slam>
      <PhoneShot screen={f >= tap + 2 ? "screens/approvals-approved.png" : "screens/approvals.png"} width={PW} style={{ left: PX, top: PY }} scroll={f >= tap + 2 ? 0 : 0} glow={f >= tap ? 1 - ramp(f, tap + 10, 30) : 0} />
      {/* Finger tap */}
      {f >= tap - 10 && f < tap + 20 && (
        <>
          <div style={{ position: "absolute", left: bx - 40, top: by - 40, width: 80, height: 80, borderRadius: 40, background: "rgba(30,26,23,0.25)", border: "3px solid rgba(255,255,255,0.9)", transform: `scale(${f < tap ? mix(1.4, 1, ramp(f, tap - 10, 10)) : 0.85})` }} />
          <div style={{ position: "absolute", left: bx - 120 * tapT, top: by - 120 * tapT, width: 240 * tapT, height: 240 * tapT, borderRadius: "50%", border: `5px solid ${BRAND.amber}`, opacity: 1 - tapT }} />
        </>
      )}
      <Slam at={tap + 2} rotate={-10} from={3} style={{ position: "absolute", left: 1010, top: 380, padding: "18px 40px", border: `10px solid #2E7D32`, borderRadius: 24, color: "#2E7D32", fontFamily: BRAND.body, fontWeight: 900, fontSize: 96, letterSpacing: "0.08em", background: "rgba(255,253,248,0.9)", transform: "rotate(-10deg)" }}>
        ✓ APPROVED
      </Slam>
      <ImpactRing at={tap + 2} x={1320} y={470} color="#2E7D32" size={520} />
      <Slam at={w(10)} style={{ position: "absolute", left: 1040, top: 900, fontFamily: BRAND.font, fontWeight: 700, fontSize: 70, color: BRAND.maroon }}>One tap.</Slam>
      <Sfx src="click-camera" at={tap} volume={0.5} />
      <Sfx src="impact-cine" at={tap + 2} volume={0.45} />
      <Sfx src="swoosh-quick" at={w(5)} volume={0.25} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};

/* ───────────── d08 · Sell ───────────── */
const SCAM = "Hello dear, I am very interested in buying 50 of your sari bags for my shop in London. I will pay by ";
const SCAM_HOT = "cheque for $3,500 which is more than the price.";
const SCAM2 = " Please cash it and send back the extra $1,200 by Western Union to my shipping agent…";
export const SellScene: React.FC = () => {
  const f = useCurrentFrame();
  const dur = sceneById("d08").dur;
  const w = (i: number) => wordAt("d08", i);
  const a = w(4) - 2;
  const b = w(14) - 2;
  return (
    <>
      <Sequence durationInFrames={a + 2}>
        <Clip id="c06" fallback="img/parcel-abroad.png" start={1} dur={a} push={[1.02, 1.12]} />
        <Kicker step="STEP 4" title="Sell safely" dark />
      </Sequence>
      <Sequence from={a} durationInFrames={b - a + 2}>
        <PriceShot base={a} />
      </Sequence>
      <Sequence from={b} durationInFrames={dur - b}>
        <ScamShot base={b} dur={dur - b} />
      </Sequence>
      <Sfx src="whoosh-fast" at={a} volume={0.3} />
      <Sfx src="whoosh-fast" at={b} volume={0.3} />
      {f < 0 ? null : null}
    </>
  );
};
const PriceShot: React.FC<{ base: number }> = ({ base }) => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("d08", i) - base;
  const lo = 5.5 * ramp(f, 4, 26, EASE.out);
  const hi = 7.0 * ramp(f, 4, 26, EASE.out);
  const parts = [["Materials", "Rs 150"], ["Her time", "3 hours"], ["Packaging", "Rs 120"], ["Platform fee", "6.5%"]];
  return (
    <AbsoluteFill style={{ background: PAPER_BG }}>
      <Kicker step="STEP 4" title="Sell safely" at={-20} />
      <div style={{ position: "absolute", left: 120, top: 240, fontFamily: BRAND.body, fontWeight: 800, fontSize: 32, letterSpacing: "0.14em", color: "rgba(30,26,23,0.55)" }}>FAIR PRICE, PER BAG</div>
      <div style={{ position: "absolute", left: 110, top: 290, fontFamily: BRAND.font, fontWeight: 700, fontSize: 190, color: BRAND.maroon, letterSpacing: "-0.02em" }}>
        ${lo.toFixed(2)}–${hi.toFixed(2)}
      </div>
      {parts.map(([k, v], i) => (
        <Chip key={k} at={w(9) + i * 4} tone={i === 1 ? "amber" : "light"} style={{ left: 120 + i * 420, top: 610 }} size={34}>
          {k}: <b>{v}</b>
        </Chip>
      ))}
      <div style={{ position: "absolute", left: 120, top: 740, fontFamily: BRAND.body, fontSize: 30, color: "rgba(30,26,23,0.6)", opacity: ramp(f, w(9) + 20, 10) }}>Today's exchange rate, fetched daily · no AI guessing</div>
      <PhoneShot screen="screens/sell-price.png" width={360} style={{ left: 1500, top: 230, transform: `rotate(6deg) translateY(${(1 - ramp(f, 0, 16, EASE.snappy)) * 600}px)` }} />
    </AbsoluteFill>
  );
};
const ScamShot: React.FC<{ base: number; dur: number }> = ({ base, dur }) => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("d08", i) - base;
  const lock = w(21);
  const flag = w(24);
  const reply = w(29);
  const s = shakeAll(f, [flag], 22);
  const mark = ramp(f, lock, 14, EASE.snappy);
  const red = f >= flag ? 1 - ramp(f, flag + 4, 30) : 0;
  const ret = ramp(f, lock - 6, 14, EASE.snappy);
  return (
    <AbsoluteFill style={{ background: BRAND.ink, transform: `translate(${s.x}px, ${s.y}px)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 60% at 35% 50%, rgba(200,50,43,${0.35 * red}), rgba(0,0,0,0) 70%)` }} />
      <div style={{ position: "absolute", left: 100, top: 90, fontFamily: BRAND.body, fontWeight: 800, fontSize: 30, letterSpacing: "0.14em", color: "rgba(255,250,240,0.6)" }}>NEW BUYER MESSAGE</div>
      <div style={{ position: "absolute", left: 100, top: 150, width: 1000, padding: "36px 44px", borderRadius: "36px 36px 36px 8px", background: "#FFFAF0", fontFamily: BRAND.body, fontWeight: 500, fontSize: 40, lineHeight: 1.45, color: BRAND.ink, transform: `translateY(${(1 - ramp(f, 0, 14, EASE.snappy)) * 80}px)` }}>
        {SCAM}
        <span style={{ position: "relative", fontWeight: 800 }}>
          <span style={{ position: "absolute", left: -6, right: -6, top: 4, bottom: 2, background: `rgba(200,50,43,0.28)`, transformOrigin: "left", transform: `scaleX(${mark})`, borderRadius: 6 }} />
          <span style={{ position: "relative", color: mark > 0.5 ? RED : BRAND.ink }}>{SCAM_HOT}</span>
        </span>
        <span style={{ opacity: 0.7 }}>{SCAM2}</span>
      </div>
      {/* HUD reticle locking on */}
      {f >= lock - 6 && f < flag + 8 && (
        <div style={{ position: "absolute", left: mix(1500, 330, ret), top: mix(80, 520, ret), width: 220, height: 220, transform: `rotate(${(1 - ret) * 90}deg)` }}>
          <svg width={220} height={220} viewBox="0 0 220 220" fill="none" stroke={RED} strokeWidth={6}>
            <circle cx={110} cy={110} r={80} strokeDasharray="30 18" />
            <path d="M110 0v50M110 170v50M0 110h50M170 110h50" />
            <circle cx={110} cy={110} r={8} fill={RED} />
          </svg>
        </div>
      )}
      <Slam at={flag} rotate={-6} from={2.8} style={{ position: "absolute", left: 120, top: 760, padding: "16px 40px", borderRadius: 20, background: RED, color: "#FFFAF0", fontFamily: BRAND.body, fontWeight: 900, fontSize: 92, letterSpacing: "0.06em", transform: "rotate(-6deg)", boxShadow: "0 20px 60px rgba(200,50,43,0.5)" }}>
        ⚠ HIGH RISK · SCAM
      </Slam>
      <ImpactRing at={flag} x={560} y={830} color={RED} size={600} />
      <Chip at={flag + 10} tone="dark" style={{ left: 130, top: 930 }} size={30}>Flagged by Gemini</Chip>
      <PhoneShot screen="screens/sell-scam.png" width={420} style={{ left: 1300, top: 60, transform: `translateX(${(1 - springAt(f, flag + 6, { damping: 15, stiffness: 170 })) * 800}px)` }} />
      <Chip at={reply} tone="teal" style={{ left: 1140, top: 960 }} size={36}>✓ Safe reply drafted</Chip>
      <Flash at={flag} dur={6} color="#FF6A5E" peak={0.5} />
      <Sfx src="transition-soft" at={lock - 6} volume={0.3} />
      <Sfx src="impact-cine" at={flag} volume={0.5} />
      <Sfx src="swoosh-quick" at={reply} volume={0.3} />
      <Vignette strength={0.5} color="#000" />
      <Grain opacity={0.06} />
      {dur < 0 ? null : null}
    </AbsoluteFill>
  );
};

/* ───────────── d09 · Why AI ───────────── */
export const WhyAIScene: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("d09", i);
  const rules = w(2), ai = w(15), cite = w(22);
  const s = shakeAll(f, [ai + 8, cite], 16);
  const bar = (label: string, at: number, pct: number, colour: string, y: number, big = false) => {
    const t = ramp(f, at, big ? 22 : 30, big ? EASE.overshoot : EASE.out);
    const shown = Math.min(pct, pct * t);
    return (
      <div style={{ position: "absolute", left: 120, top: y, width: 1680, opacity: Math.min(1, ramp(f, at - 2, 6)) }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 56, color: "#FFFAF0" }}>{label}</div>
          <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: big ? 150 : 110, color: colour, lineHeight: 1 }}>{shown.toFixed(pct % 1 ? 1 : 0)}%</div>
        </div>
        <div style={{ height: 38, borderRadius: 19, background: "rgba(255,250,240,0.1)", marginTop: 16 }}>
          <div style={{ height: 38, borderRadius: 19, width: `${Math.min(100, pct * t)}%`, background: colour, boxShadow: big ? `0 0 40px ${colour}` : undefined }} />
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 40%, #2A221C 0%, ${BRAND.ink} 70%)`, transform: `translate(${s.x}px, ${s.y}px)` }}>
      <Slam at={2} style={{ position: "absolute", left: 120, top: 70, fontFamily: BRAND.font, fontWeight: 700, fontSize: 110, color: BRAND.amber }}>Why AI?</Slam>
      <div style={{ position: "absolute", left: 120, top: 230, fontFamily: BRAND.body, fontWeight: 800, fontSize: 30, letterSpacing: "0.14em", color: "rgba(255,250,240,0.55)", opacity: ramp(f, rules, 8) }}>SCAM MESSAGES CAUGHT</div>
      {bar("Simple rules", rules, 42.5, "#9C8F80", 290)}
      {bar("With AI", ai, 100, "#4CAF50", 500, true)}
      <ImpactRing at={ai + 8} x={1700} y={580} color="#4CAF50" size={480} />
      {f >= cite && (
        <Chip at={cite} tone="amber" style={{ left: 120, top: 800 }} size={46}>Coach cited the right official source: 100%</Chip>
      )}
      <div style={{ position: "absolute", left: 120, bottom: 120, fontFamily: BRAND.body, fontSize: 24, color: "rgba(255,250,240,0.45)", opacity: ramp(f, cite + 6, 10) }}>
        Test split: 80 synthetic buyer messages (rules alone: 42.5% recall; AI + rules: 100%) · 26 coach questions · docs/EVALUATION.md
      </div>
      <Sfx src="swoosh-quick" at={rules} volume={0.3} />
      <Sfx src="impact-cine" at={ai + 8} volume={0.45} />
      <Sfx src="transition-snap" at={cite} volume={0.35} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

/* ───────────── d10 · Built with (integration hub) ───────────── */
const NODES = [
  { t: "Google Gemini", s: "vision · coach · scam check", w: 2 },
  { t: "UN Comtrade", s: "real trade data", w: 6 },
  { t: "Next.js PWA", s: "React 19 · Sinhala first", w: 10 },
  { t: "Google Cloud Run", s: "serverless · Cloud Build", w: 13 },
  { t: "Low-end phones", s: "light, fast, big buttons", w: 19 },
  { t: "Works offline", s: "service worker + outbox", w: 24 },
];
export const HubScene: React.FC = () => {
  const f = useCurrentFrame();
  const CX = 960, CY = 545, R = 400;
  const hub = springAt(f, 2, { damping: 14, stiffness: 160 });
  const sy0 = box.stitchY0 / box.size, sy1 = box.stitchY1 / box.size;
  const cutTop = (sy0 + (1 - ramp(f, 6, 30, EASE.smooth)) * (sy1 - sy0)) * 100;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 60% at 50% 52%, #2E241D 0%, ${BRAND.ink} 75%)` }}>
      <Slam at={0} style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center", fontFamily: BRAND.font, fontWeight: 700, fontSize: 64, color: "#FFFAF0" }}>Built with</Slam>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {NODES.map((n, i) => {
          const a = -Math.PI / 2 + (i / NODES.length) * Math.PI * 2;
          const x = CX + Math.cos(a) * R * 1.4, y = CY + Math.sin(a) * R * 0.86;
          const at = wordAt("d10", n.w);
          const t = ramp(f, at, 12, EASE.snappy);
          const dot = ((f - at) % 30) / 30;
          return (
            <g key={n.t} opacity={t}>
              <line x1={CX} y1={CY} x2={mix(CX, x, t)} y2={mix(CY, y, t)} stroke="rgba(227,162,26,0.5)" strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" />
              {f > at + 12 && <circle cx={mix(x, CX, dot)} cy={mix(y, CY, dot)} r={7} fill="#FFD36B" style={{ filter: "drop-shadow(0 0 8px #FFD36B)" }} />}
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: CX - 170, top: CY - 170, width: 340, height: 340, transform: `scale(${hub})` }}>
        <div style={{ position: "absolute", inset: -30, borderRadius: "50%", background: "radial-gradient(circle, rgba(227,162,26,0.35), rgba(227,162,26,0) 70%)" }} />
        <Img src={staticFile("brand/island.png")} style={{ position: "absolute", inset: 0, width: 340, height: 340 }} />
        <Img src={staticFile("brand/stitch.png")} style={{ position: "absolute", inset: 0, width: 340, height: 340, clipPath: `inset(${cutTop}% 0 0 0)` }} />
      </div>
      {NODES.map((n, i) => {
        const a = -Math.PI / 2 + (i / NODES.length) * Math.PI * 2;
        const x = CX + Math.cos(a) * R * 1.4, y = CY + Math.sin(a) * R * 0.86;
        const at = wordAt("d10", n.w);
        if (f < at) return null;
        // Fast flip that slows at the end (integration-hub-map rhythm).
        const t = ramp(f, at, 16, (k) => 1 - Math.pow(1 - k, 3));
        return (
          <div key={n.t} style={{ position: "absolute", left: x - 215, top: y - 62, width: 430, height: 124, borderRadius: 24, background: "#FFFAF0", boxShadow: "0 18px 40px rgba(0,0,0,0.45)", transform: `perspective(900px) rotateY(${(1 - t) * 180}deg)`, backfaceVisibility: "hidden", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 28px" }}>
            <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 36, color: BRAND.maroon, whiteSpace: "nowrap" }}>{n.t}</div>
            <div style={{ fontFamily: BRAND.body, fontWeight: 600, fontSize: 24, color: "rgba(30,26,23,0.6)" }}>{n.s}</div>
          </div>
        );
      })}
      {NODES.map((n) => <Sfx key={n.t} src="swoosh-quick" at={wordAt("d10", n.w)} volume={0.22} />)}
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};

/* ───────────── d11 · Languages ───────────── */
export const LanguagesScene: React.FC = () => {
  const f = useCurrentFrame();
  const w = (i: number) => wordAt("d11", i);
  const L = [
    { word: "සිංහල", font: SI, screen: "screens/home.png", at: w(0) - 4 },
    { word: "தமிழ்", font: '"Noto Sans Tamil"', screen: "screens/home-ta.png", at: w(1) - 2 },
    { word: "English", font: BRAND.font, screen: "screens/home-en.png", at: w(2) - 2 },
  ];
  const every = w(3);
  return (
    <AbsoluteFill style={{ background: PAPER_BG }}>
      {L.map((l, i) => {
        if (f < l.at) return null;
        const p = springAt(f, l.at, { damping: 13, stiffness: 200 });
        const x = 190 + i * 560;
        return (
          <React.Fragment key={l.word}>
            <PhoneShot screen={l.screen} width={330} style={{ left: x + 40, top: 250, transform: `translateY(${(1 - p) * 700}px) rotate(${(i - 1) * 4 * p}deg)` }} />
            <div style={{ position: "absolute", left: x - 40, width: 490, top: 70, textAlign: "center", fontFamily: l.font, fontWeight: 700, fontSize: 96, color: BRAND.maroon, transform: `scale(${mix(2, 1, p)})`, opacity: Math.min(1, (f - l.at) / 3) }}>{l.word}</div>
          </React.Fragment>
        );
      })}
      <Slam at={every} style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "14px 44px", borderRadius: 999, background: BRAND.maroon, color: "#FFFAF0", fontFamily: BRAND.font, fontWeight: 700, fontSize: 72 }}>For every maker.</span>
      </Slam>
      {L.map((l) => <Sfx key={l.word} src="transition-snap" at={l.at} volume={0.3} />)}
      <Sfx src="impact-cine" at={every} volume={0.3} />
    </AbsoluteFill>
  );
};
