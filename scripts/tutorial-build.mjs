// npm run tutorial:build
// 1. Imports your narration files from docs/tutorial/video/assets/voice/incoming/ (s01…s12 as
//    .wav, .mp3 or .m4a — e.g. made with Gemini TTS), converts them to MP3 and measures them.
// 2. Regenerates the scenes so every drawing is timed to the new voice.
// 3. Renders docs/tutorial/ratakata-tutorial.mp4 with HyperFrames.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const VOICE = join(ROOT, "docs", "tutorial", "video", "assets", "voice");
const INCOMING = join(VOICE, "incoming");
const N = JSON.parse(readFileSync(join(ROOT, "docs", "tutorial", "narration.json"), "utf8"));
const run = (cmd, args, cwd = ROOT) => execFileSync(cmd, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });

const durations = {};
const missing = [];
for (const s of N.scenes) {
  const src = ["wav", "mp3", "m4a", "ogg"].map((e) => join(INCOMING, `${s.id}.${e}`)).find(existsSync);
  const mp3 = join(VOICE, `${s.id}.mp3`);
  if (src) {
    // Mono, 24 kHz, light loudness normalisation so all chapters sound the same.
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", src, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ac", "1", "-ar", "24000", "-b:a", "128k", mp3]);
  } else if (!existsSync(mp3)) missing.push(s.id);
  if (existsSync(mp3)) durations[s.id] = Math.round(Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]).toString().trim()) * 100) / 100;
  console.log(`${s.id}: ${src ? "imported" : "kept existing"} · ${durations[s.id] ?? "—"} s`);
}
if (missing.length) {
  console.error(`Missing audio for ${missing.join(", ")} — add them to ${INCOMING}`);
  process.exit(1);
}
writeFileSync(join(VOICE, "durations.json"), JSON.stringify(durations, null, 2));
if (existsSync(join(VOICE, "FALLBACK.txt")) && N.scenes.every((s) => ["wav", "mp3", "m4a", "ogg"].some((e) => existsSync(join(INCOMING, `${s.id}.${e}`))))) rmSync(join(VOICE, "FALLBACK.txt"));

run("node", ["scripts/tutorial-video.mjs"]);
run("npx", ["hyperframes", "render", "--output", "../ratakata-tutorial.mp4", "--quality", "looks"], join(ROOT, "docs", "tutorial", "video"));
console.log("\nVideo: docs/tutorial/ratakata-tutorial.mp4");
