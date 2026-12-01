import React from "react";
import { AbsoluteFill, Audio, Sequence, getStaticFiles, interpolate, staticFile } from "remotion";
import { BRAND } from "./vendor/_fixtures/Brand";
import { FPS, LEAD_FRAMES, SCENES, TOTAL } from "./timeline";
import { Subtitles, useFonts } from "./common";
import { WhipIn } from "./fx";
import { IntroScene, KamalaScene, OutroScene, ProblemScene } from "./shots/Story";
import { DiscoverScene } from "./shots/Discover";
import { BuyerReplyScene, ChecklistScene, MakerPageScene, OfficerScene, OfflineScene, WaliScene } from "./shots/Extra";
import { ApproveScene, HubScene, LanguagesScene, LearnScene, MarketScene, SellScene, WhyAIScene } from "./shots/Steps";

export type MainProps = { bgm: boolean; subtitles: boolean };

const hasFile = (p: string) => getStaticFiles().some((f) => f.name === p);

const SCENE: Record<string, React.FC> = {
  d01: IntroScene,
  d02: ProblemScene,
  d03: KamalaScene,
  d04: DiscoverScene,
  d05: LearnScene,
  d06: MarketScene,
  d07: ApproveScene,
  d08: SellScene,
  d09: WhyAIScene,
  d10: HubScene,
  d11: LanguagesScene,
  d12: OutroScene,
  e01: WaliScene,
  e02: ChecklistScene,
  e03: MakerPageScene,
  e04: BuyerReplyScene,
  e05: OfficerScene,
  e06: OfflineScene,
};
// Scenes that arrive with a whip pan (the others cut hard or flash in).
const WHIP = new Set(["d02", "d05", "d07", "d09", "d10", "d11", "e01", "e02", "e04", "e05"]);

// Music ducks under the narration and comes up in the gaps.
const VOICE_WINDOWS = SCENES.filter((s) => s.voice).map((s) => [s.from + LEAD_FRAMES, s.from + LEAD_FRAMES + Math.round(s.voiceSec * FPS)]);
const musicVolume = (fr: number) => {
  const fade = interpolate(fr, [0, 20, TOTAL - 60, TOTAL - 4], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const near = VOICE_WINDOWS.some(([a, b]) => fr >= a - 6 && fr <= b + 6);
  return fade * (VOICE_WINDOWS.length > 0 && near ? 0.32 : 0.75);
};

export const Main: React.FC<MainProps> = ({ bgm, subtitles }) => {
  useFonts();
  const music = bgm && hasFile("music/bgm.mp3");
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.ink }}>
      {SCENES.map((s) => {
        const C = SCENE[s.id];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={`${s.id} ${s.title}`}>
            {WHIP.has(s.id) ? (
              <WhipIn>
                <C />
              </WhipIn>
            ) : (
              <C />
            )}
            {s.voice && hasFile(s.voice) && (
              <Sequence from={LEAD_FRAMES} layout="none">
                <Audio src={staticFile(s.voice)} />
              </Sequence>
            )}
            {subtitles && <Subtitles text={s.text} startFrame={LEAD_FRAMES} voiceSec={s.voiceSec} fps={FPS} />}
          </Sequence>
        );
      })}
      {music && <Audio src={staticFile("music/bgm.mp3")} volume={musicVolume} loop />}
    </AbsoluteFill>
  );
};
