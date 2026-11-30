/**
 * Scores a filled Discover rating sheet (one CSV per rater, or one combined CSV).
 * Usage: npx tsx scripts/eval/score-discover.ts docs/eval/filled/*.csv
 * Reports mean relevance per system and the win rate (profiles where Ratakata's mean > baseline's).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { EVAL_DIR, parseCsv, saveResult } from "./common";

const key = JSON.parse(readFileSync(join(EVAL_DIR, "results", "discover_key.json"), "utf8")) as Record<string, { system: string; profile: string }>;
const files = process.argv.slice(2);
if (!files.length) {
  console.error("Give one or more filled CSV files.");
  process.exit(1);
}
const scores: { row: string; system: string; profile: string; score: number }[] = [];
for (const f of files) {
  const [header, ...rows] = parseCsv(readFileSync(f, "utf8"));
  const ci = header.indexOf("relevance_1_to_5");
  for (const r of rows) {
    const s = Number(r[ci]);
    if (r[0] in key && s >= 1 && s <= 5) scores.push({ row: r[0], ...key[r[0]], score: s });
  }
}
const mean = (xs: number[]) => Math.round((xs.reduce((a, b) => a + b, 0) / Math.max(xs.length, 1)) * 100) / 100;
const bySys = (s: string) => scores.filter((x) => x.system === s).map((x) => x.score);
const profiles = [...new Set(scores.map((s) => s.profile))];
let wins = 0;
let ties = 0;
for (const p of profiles) {
  const a = mean(scores.filter((s) => s.profile === p && s.system === "ratakata").map((s) => s.score));
  const b = mean(scores.filter((s) => s.profile === p && s.system === "baseline").map((s) => s.score));
  if (a > b) wins++;
  else if (a === b) ties++;
}
const result = { raters: files.length, ratings: scores.length, meanRatakata: mean(bySys("ratakata")), meanBaseline: mean(bySys("baseline")), winRatePct: Math.round((wins / Math.max(profiles.length, 1)) * 1000) / 10, ties };
saveResult("discover_human", result);
console.log(result);
