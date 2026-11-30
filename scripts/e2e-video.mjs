// Turns the recorded Playwright runs (E2E_VIDEO=1) into one presentation video:
// title card → every recorded test, labelled with test name, device, viewport and result →
// summary card. Needs ffmpeg on PATH. Usage: node scripts/e2e-video.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = process.cwd();
const RESULTS = join(ROOT, "test-results", "video", "results.json");
const OUT_DIR = join(ROOT, "docs", "e2e-video");
const TMP = join(ROOT, "test-results", "video", "_segments");
const FONT = existsSync("C:/Windows/Fonts/segoeui.ttf") ? "C\\:/Windows/Fonts/segoeui.ttf" : "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
const FONT_B = existsSync("C:/Windows/Fonts/segoeuib.ttf") ? "C\\:/Windows/Fonts/segoeuib.ttf" : FONT;
rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });
mkdirSync(OUT_DIR, { recursive: true });

const report = JSON.parse(readFileSync(RESULTS, "utf8"));
const tests = [];
function walk(suite, titles = []) {
  for (const s of suite.suites ?? []) walk(s, [...titles, s.title].filter(Boolean));
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests) {
      const r = t.results.at(-1);
      const video = r?.attachments?.find((a) => a.name === "video")?.path;
      tests.push({ title: spec.title, file: spec.file, project: t.projectName, status: r?.status, duration: r?.duration ?? 0, video });
    }
  }
}
report.suites.forEach((s) => walk(s));

const DEVICES = {
  "galaxy-360": "Galaxy-class Android · 360×800",
  "pixel-7": "Pixel 7 · 412×839",
  "iphone-se": "iPhone SE · 320×568",
  "iphone-15": "iPhone 15 · 393×659",
  tablet: "iPad (gen 7) · 810×1080",
  desktop: "Desktop Chrome · 1280×720",
};
const ORDER = ["galaxy-360", "iphone-se", "pixel-7", "iphone-15", "tablet", "desktop"];
const rank = (t) => (t.file.includes("kamala") ? (t.title.includes("offline") ? 1 : 0) : 2) * 10 + ORDER.indexOf(t.project);
const clips = tests.filter((t) => t.video && existsSync(t.video)).sort((a, b) => rank(a) - rank(b));

const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
const txt = (name, s) => {
  const f = join(TMP, `${name}.txt`);
  writeFileSync(f, s);
  return f.replace(/\\/g, "/").replace(/^([A-Za-z]):/, "$1\\:");
};
const draw = (file, x, y, size, color = "white", bold = false) => `drawtext=fontfile='${bold ? FONT_B : FONT}':textfile='${file}':x=${x}:y=${y}:fontsize=${size}:fontcolor=${color}:line_spacing=10`;
const ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p", "-r", "30", "-an"];

const passed = tests.filter((t) => t.status === "passed").length;
const segs = [];

// Title card
{
  const f1 = txt("t1", "Ratakata — end-to-end tests");
  const f2 = txt("t2", `${passed} of ${tests.length} tests passed · ${Object.keys(DEVICES).length} device profiles · Demo Mode`);
  const f3 = txt("t3", `Recorded ${new Date().toISOString().slice(0, 10)} · Playwright on the production Docker image`);
  const out = join(TMP, "000.mp4");
  ff(["-f", "lavfi", "-i", "color=c=0x14110F:s=1920x1080:d=5", "-vf", [draw(f1, "(w-text_w)/2", 380, 84, "0xF5EBD7", true), draw(f2, "(w-text_w)/2", 520, 44, "0xE3A21A"), draw(f3, "(w-text_w)/2", 600, 32, "0xC9B89A")].join(","), ...ENC, out]);
  segs.push(out);
}

clips.forEach((t, i) => {
  const src = resolve(t.video);
  const secs = t.duration / 1000;
  const cap = t.file.includes("kamala") && t.project === "galaxy-360" ? 120 : 45;
  // Real-time playback: nothing is sped up (earlier version was too fast to follow).
  const speed = 1;
  void cap;
  const pass = t.status === "passed";
  const fTitle = txt(`c${i}a`, t.title.replace(/(.{1,34})(\s|$)/g, "$1\n").trim());
  const fDev = txt(`c${i}b`, DEVICES[t.project] ?? t.project);
  const fRes = txt(`c${i}c`, pass ? "PASSED" : String(t.status).toUpperCase());
  const fMeta = txt(`c${i}d`, `${t.file.split(/[\\/]/).pop()}\n${secs.toFixed(1)} s${speed > 1.05 ? ` · shown at ${speed.toFixed(1)}×` : ""}`);
  const out = join(TMP, `${String(i + 1).padStart(3, "0")}.mp4`);
  const vf = [
    `setpts=PTS/${speed.toFixed(3)}`,
    "scale=w=1240:h=1000:force_original_aspect_ratio=decrease",
    "pad=1920:1080:620+(1240-iw)/2:(1080-ih)/2:color=0x14110F",
    "drawbox=x=40:y=40:w=540:h=1000:color=0x1F1A16:t=fill",
    "drawbox=x=40:y=40:w=540:h=10:color=0x7A1F1F:t=fill",
    draw(fDev, 80, 90, 30, "0xE3A21A", true),
    draw(fTitle, 80, 170, 40, "0xF5EBD7", true),
    `drawbox=x=80:y=760:w=260:h=80:color=${pass ? "0x2F6A2B" : "0x8B4520"}:t=fill`,
    draw(fRes, 110, 778, 40, "white", true),
    draw(fMeta, 80, 880, 26, "0xC9B89A"),
  ].join(",");
  ff(["-i", src, "-vf", vf, ...ENC, out]);
  segs.push(out);
  console.log(`✓ ${t.project} · ${t.title} (${secs.toFixed(0)} s → ${(secs / speed).toFixed(0)} s)`);
});

// Summary card
{
  const lines = ORDER.map((p) => {
    const ts = tests.filter((t) => t.project === p);
    return `${(DEVICES[p] ?? p).padEnd(34)}  ${ts.filter((t) => t.status === "passed").length}/${ts.length} passed`;
  });
  const f1 = txt("s1", "Summary");
  const f2 = txt("s2", lines.join("\n"));
  const f3 = txt("s3", "Unit tests: npm test · E2E: npm run test:e2e · Video: E2E_VIDEO=1 + node scripts/e2e-video.mjs");
  const out = join(TMP, "999.mp4");
  ff(["-f", "lavfi", "-i", "color=c=0x14110F:s=1920x1080:d=7", "-vf", [draw(f1, 160, 200, 70, "0xF5EBD7", true), draw(f2, 160, 340, 40, "0xF5EBD7"), draw(f3, 160, 900, 28, "0xC9B89A")].join(","), ...ENC, out]);
  segs.push(out);
}

const list = join(TMP, "list.txt");
writeFileSync(list, segs.map((s) => `file '${s.replace(/\\/g, "/")}'`).join("\n"));
const final = join(OUT_DIR, "ratakata-e2e-tests.mp4");
ff(["-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", final]);
console.log(`\nVideo: ${final}\n${passed}/${tests.length} passed`);
