/**
 * Generates the tutorial narration with OpenAI text-to-speech (one MP3 per scene) and writes
 * docs/tutorial/video/assets/voice/durations.json for the HyperFrames timeline.
 * Usage: npx tsx scripts/tutorial-audio.ts   (skips scenes that already have audio)
 */
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const N = JSON.parse(readFileSync("docs/tutorial/narration.json", "utf8")) as { voice: string; model: string; instructions: string; scenes: { id: string; text: string }[] };
const OUT = join("docs", "tutorial", "video", "assets", "voice");
mkdirSync(OUT, { recursive: true });

async function main() {
  const durations: Record<string, number> = {};
  for (const s of N.scenes) {
    const file = join(OUT, `${s.id}.mp3`);
    if (!existsSync(file)) {
      const res = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: N.model, voice: N.voice, input: s.text, instructions: N.instructions, response_format: "mp3" }),
      });
      if (!res.ok) throw new Error(`TTS ${s.id}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    }
    const d = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim());
    durations[s.id] = Math.round(d * 100) / 100;
    console.log(`${s.id}: ${durations[s.id]} s`);
  }
  writeFileSync(join(OUT, "durations.json"), JSON.stringify(durations, null, 2));
  console.log(`total ${Object.values(durations).reduce((a, b) => a + b, 0).toFixed(1)} s`);
}
main();
