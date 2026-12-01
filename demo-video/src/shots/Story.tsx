import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, getStaticFiles, staticFile, useCurrentFrame } from "remotion";
import { BRAND } from "../vendor/_fixtures/Brand";
import { EASE, Grain, Vignette, mix, ramp } from "../vendor/_fixtures/Polish";
import { Chip, Flash, ImpactRing, Kicker, Sfx, Slam, WhipIn, shakeAll, wordAt } from "../fx";
import { sceneById } from "../timeline";
import { MapIntro } from "../MapIntro";
import box from "../../public/brand/island-box.json";
import { RadialRipplePhoneChips } from "../vendor/effects/radial-ripple-phone-chips/RadialRipplePhoneChips";

const has = (p: string) => getStaticFiles().some((f) => f.name === p);

/** Full-bleed video clip with a slow push-in; falls back to a still if the clip is missing. */
export const Clip: React.FC<{ id: string; fallback: string; start?: number; rate?: number; push?: [number, number]; dur?: number; dim?: number }> = ({ id, fallback, start = 0, rate = 1, push = [1.0, 1.08], dur = 150, dim = 0 }) => {
  const f = useCurrentFrame();
  const sc = mix(push[0], push[1], ramp(f, 0, dur, EASE.linear));
  const src = `clips/${id}.mp4`;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${sc})` }}>
        {has(src) ? (
          <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(start * 30)} playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Img src={staticFile(fallback)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
      </AbsoluteFill>
      {dim > 0 && <AbsoluteFill style={{ background: `rgba(20,14,10,${dim})` }} />}
    </AbsoluteFill>
  );
};

/** d01 — trailer bumper (three 9-frame speed cuts), flash, then the Sri Lanka map intro. */
export const IntroScene: React.FC = () => {
  const dur = sceneById("d01").dur;
  const CUT = 10;
  const cuts = [
    { id: "c03", fb: "img/kamala-sewing.png", start: 4 },
    { id: "c01", fb: "img/materials.png", start: 5 },
    { id: "c05", fb: "img/sari-tote.png", start: 3 },
  ];
  const B = CUT * cuts.length;
  return (
    <>
      {cuts.map((c, i) => (
        <Sequence key={c.id} from={i * CUT} durationInFrames={CUT}>
          <Clip id={c.id} fallback={c.fb} start={c.start} push={[1.05, 1.16]} dur={CUT} />
          <Sfx src="transition-snap" at={0} volume={0.3} />
        </Sequence>
      ))}
      <Sequence from={B} durationInFrames={dur - B}>
        <MapIntro dur={dur - B} />
        <Flash at={0} dur={10} />
        <Sfx src="whoosh-fast" at={0} volume={0.4} />
      </Sequence>
    </>
  );
};

/** d02 — the problem, over the roadside-stall clip, with slammed captions. */
export const ProblemScene: React.FC = () => {
  const f = useCurrentFrame();
  const dur = sceneById("d02").dur;
  const w = (i: number) => wordAt("d02", i);
  const hits = [w(6), w(9), w(15), w(22)];
  const s = shakeAll(f, hits.slice(0, 2), 12);
  return (
    <AbsoluteFill style={{ transform: `translate(${s.x}px, ${s.y}px)` }}>
      <Clip id="c02" fallback="img/middleman.png" dur={dur} dim={0.25} push={[1.04, 1.14]} />
      <Vignette strength={0.55} color="#000" inner={0.4} />
      <Slam at={hits[0]} style={{ position: "absolute", left: 110, top: 300, fontFamily: BRAND.font, fontWeight: 700, fontSize: 120, color: "#FFFAF0", textShadow: "0 6px 30px rgba(0,0,0,0.6)" }} rotate={-4}>
        Middlemen.
      </Slam>
      <Slam at={hits[1]} style={{ position: "absolute", left: 110, top: 440, fontFamily: BRAND.font, fontWeight: 700, fontSize: 120, color: BRAND.amber, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }} rotate={3}>
        Very little money.
      </Slam>
      <ImpactRing at={hits[0]} x={420} y={370} />
      <ImpactRing at={hits[1]} x={560} y={510} />
      <Chip at={hits[2]} tone="light" style={{ left: 120, top: 640 }} size={40}>What does the world want?</Chip>
      <Chip at={hits[3]} tone="red" style={{ left: 120, top: 750 }} size={40}>How do I export?</Chip>
      <Grain opacity={0.06} />
      <Sfx src="impact-cine" at={hits[0]} volume={0.3} />
      <Sfx src="transition-snap" at={hits[1]} volume={0.4} />
      <Sfx src="swoosh-quick" at={hits[2]} volume={0.3} />
      <Sfx src="swoosh-quick" at={hits[3]} volume={0.3} />
    </AbsoluteFill>
  );
};

/** d03 — Kamala sewing (clip), her materials called out, then the app on her phone. */
export const KamalaScene: React.FC = () => {
  const f = useCurrentFrame();
  const dur = sceneById("d03").dur;
  const w = (i: number) => wordAt("d03", i);
  const cut = w(12);
  return (
    <>
      <Sequence durationInFrames={cut + 2}>
        <Clip id="c03" fallback="img/kamala-sewing.png" dur={cut} push={[1.0, 1.1]} />
        <Vignette strength={0.4} color="#000" inner={0.5} />
        <div style={{ position: "absolute", left: 90, top: 80, fontFamily: BRAND.font, fontWeight: 700, fontSize: 84, color: "#FFFAF0", textShadow: "0 4px 24px rgba(0,0,0,0.6)", opacity: ramp(f, 4, 10), transform: `translateX(${(1 - ramp(f, 4, 12)) * -60}px)` }}>
          Meet Kamala
          <div style={{ fontFamily: BRAND.body, fontWeight: 700, fontSize: 36, color: BRAND.amber, letterSpacing: "0.1em" }}>KALUTARA, SRI LANKA</div>
        </div>
        <Chip at={w(5)} tone="amber" style={{ right: 110, top: 360 }} size={40}>Old saris</Chip>
        <Chip at={w(7)} tone="amber" style={{ right: 110, top: 470 }} size={40}>Coconut husks</Chip>
        <Chip at={w(9)} tone="amber" style={{ right: 110, top: 580 }} size={40}>A sewing machine</Chip>
        {[5, 7, 9].map((i) => <Sfx key={i} src="swoosh-quick" at={w(i)} volume={0.25} />)}
      </Sequence>
      <Sequence from={cut} durationInFrames={dur - cut}>
        <WhipIn>
          <RadialRipplePhoneChips duration={dur - cut} screen="screens/home-full.png" screenH={4836} left="සිංහල · தமிழ் · English" right="4 simple steps" tagline="Your AI export partner." showBrand={false} />
        </WhipIn>
        <Sfx src="whoosh-fast" at={0} volume={0.4} />
      </Sequence>
    </>
  );
};

/** d12 — outro over the aerial coast clip: the island mark sews itself next to the name. */
export const OutroScene: React.FC = () => {
  const f = useCurrentFrame();
  const dur = sceneById("d12").dur;
  const inT = ramp(f, 0, 18, EASE.out);
  const sew = ramp(f, 6, 34, EASE.smooth);
  const txt = ramp(f, 14, 20, EASE.snappy);
  const fade = ramp(f, dur - 14, 14, EASE.exit);
  const sy0 = box.stitchY0 / box.size, sy1 = box.stitchY1 / box.size;
  const cutTop = (sy0 + (1 - sew) * (sy1 - sy0)) * 100;
  const size = 640;
  return (
    <AbsoluteFill style={{ opacity: 1 - fade }}>
      <Clip id="c08" fallback="img/kamala-sewing.png" dur={dur} push={[1.0, 1.06]} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(245,235,215,0.92) 0%, rgba(245,235,215,0.85) 45%, rgba(245,235,215,0.2) 80%)" }} />
      <div style={{ position: "absolute", left: 90, top: 220, width: size, height: size, opacity: inT, transform: `scale(${mix(0.9, 1, inT)})` }}>
        <Img src={staticFile("brand/island.png")} style={{ position: "absolute", inset: 0, width: size, height: size, filter: "drop-shadow(0 24px 36px rgba(60,20,20,0.3))" }} />
        <Img src={staticFile("brand/stitch.png")} style={{ position: "absolute", inset: 0, width: size, height: size, clipPath: `inset(${cutTop}% 0 0 0)` }} />
      </div>
      <div style={{ position: "absolute", left: 720, top: 360, opacity: txt, transform: `translateY(${(1 - txt) * 26}px)` }}>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 150, color: BRAND.maroon, lineHeight: 1, letterSpacing: "-0.02em" }}>Ratakata</div>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 60, color: BRAND.ink, marginTop: 28 }}>From your village,</div>
        <div style={{ fontFamily: BRAND.font, fontWeight: 700, fontSize: 60, color: "#B07A0C" }}>to the world.</div>
      </div>
      <Flash at={0} dur={8} />
      <Sfx src="impact-cine" at={2} volume={0.3} />
    </AbsoluteFill>
  );
};

export { Kicker };
