// Imports the Gemini voiceover and background music, then records clip lengths for the timeline.
//   voice/incoming/d02.wav … d12.wav   (also .mp3/.m4a/.ogg)  → public/voice/dXX.mp3
//   music/incoming/<any audio file>                          → public/music/bgm.mp3
// Loudness: voice −16 LUFS (clear speech), music −20 LUFS, ducked under the voice in Main.tsx.
// Usage: npm run voice   (npm run build = voice + render)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const N = JSON.parse(readFileSync(join(ROOT, "narration.json"), "utf8"));
const VIN = join(ROOT, "voice", "incoming");
const VOUT = join(ROOT, "public", "voice");
const MIN = join(ROOT, "music", "incoming");
const MOUT = join(ROOT, "public", "music");
[VIN, VOUT, MIN, MOUT].forEach((d) => mkdirSync(d, { recursive: true }));
const EXT = ["wav", "mp3", "m4a", "ogg", "flac"];
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());

const durations = {};
for (const s of N.scenes) {
  if (!s.text) continue;
  const src = EXT.map((e) => join(VIN, `${s.id}.${e}`)).find(existsSync);
  const out = join(VOUT, `${s.id}.mp3`);
  // Trim leading/trailing silence so the timeline is tight, then normalise loudness.
  if (src) ff(["-i", src, "-af", "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.15,areverse,loudnorm=I=-16:TP=-1.5:LRA=11", "-ac", "1", "-ar", "44100", "-b:a", "160k", out]);
  if (existsSync(out)) durations[s.id] = Math.round(dur(out) * 100) / 100;
  console.log(`${s.id}: ${src ? "imported" : existsSync(out) ? "kept" : "MISSING (estimated timing)"} ${durations[s.id] ?? ""}`);
}
writeFileSync(join(VOUT, "durations.json"), JSON.stringify(durations, null, 2));

const music = readdirSync(MIN).find((f) => EXT.some((e) => f.toLowerCase().endsWith(`.${e}`)));
if (music) {
  ff(["-i", join(MIN, music), "-af", "loudnorm=I=-20:TP=-3:LRA=11", "-ac", "2", "-ar", "44100", "-b:a", "192k", join(MOUT, "bgm.mp3")]);
  console.log(`music: ${music} → public/music/bgm.mp3 (${dur(join(MOUT, "bgm.mp3")).toFixed(1)} s)`);
} else console.log("music: none in music/incoming (video renders without music)");
const total = Object.values(durations).reduce((a, b) => a + b, 0);
console.log(`voice total ${total.toFixed(1)} s`);
