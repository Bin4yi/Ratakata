import narration from "../narration.json";
import voiceInfo from "../public/voice/durations.json";

/**
 * One source of truth for timing. Each scene lasts: its voice clip (or an estimate of 2.5 words/s
 * until the Gemini recordings exist) + a short breathing pause, and never less than its minimum.
 */
export const FPS = 30;
const PAD = 0.55; // seconds of air after each line
const LEAD = 0.35; // voice starts a beat after the scene's first frame

type Scene = { id: string; title: string; text: string; minSeconds?: number };
const VOICE = voiceInfo as Record<string, number>;

export const SCENE_MIN: Record<string, number> = {
  d01: 9.5, d02: 7, d03: 8, d04: 16.5, d05: 10, d06: 9, d07: 5.5, d08: 11, d09: 10, d10: 9.6, d11: 4.5, d12: 5, e01: 8, e02: 8, e03: 9.5, e04: 8.5, e05: 8, e06: 7,
};

export interface TimedScene extends Scene {
  from: number; // frame
  dur: number; // frames
  voice: string | null; // public path
  voiceSec: number;
}

export const SCENES: TimedScene[] = (() => {
  let from = 0;
  return (narration.scenes as Scene[]).map((s) => {
    const words = s.text.split(/\s+/).filter(Boolean).length;
    const voiceSec = VOICE[s.id] ?? words / 2.75;
    const sec = Math.max(SCENE_MIN[s.id] ?? 3, s.minSeconds ?? 0, s.text ? voiceSec + LEAD + PAD : 0);
    const dur = Math.round(sec * FPS);
    const scene = { ...s, from, dur, voice: VOICE[s.id] ? `voice/${s.id}.mp3` : null, voiceSec };
    from += dur;
    return scene;
  });
})();

export const TOTAL = SCENES.reduce((n, s) => n + s.dur, 0);
export const LEAD_FRAMES = Math.round(LEAD * FPS);
export const sceneById = (id: string) => SCENES.find((s) => s.id === id)!;
