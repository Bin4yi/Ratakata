/**
 * Discover evaluation: for 15 maker profiles, save the AI top-3 and a GENERIC BASELINE (the 3
 * craft HS codes with the largest world imports, same for everyone). Exports a blind rating sheet
 * (docs/eval/discover_rating_sheet.csv): each row is one profile + one set of 3 ideas, with the
 * system hidden and rows shuffled with a fixed seed. 3–5 experts rate relevance 1–5.
 * The key (which row is which system) is in data/eval/results/discover_key.json.
 * Score the filled sheet with: npx tsx scripts/eval/score-discover.ts <filled.csv>
 */
import "dotenv/config";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { discoverIdeas } from "../../lib/services/discover";
import { genericBaseline } from "../../lib/data/trends";
import { csv, DOCS_EVAL, EVAL_DIR, pool, saveResult, shuffle } from "./common";

interface P {
  id: string;
  district: string;
  materials: string[];
  skills: string[];
  hoursPerWeek: number;
  budgetLkr: number;
  extra: string;
}

export async function runDiscoverEval() {
  const { profiles } = JSON.parse(readFileSync(join(EVAL_DIR, "discover_profiles.json"), "utf8")) as { profiles: P[] };
  const baseline = genericBaseline().map((p) => p.names.en);
  const outputs = await pool(profiles, 3, async (p) => {
    const r = await discoverIdeas({ locale: "en", ...p });
    return { profile: p, ai: r.ideas.map((i) => `${i.title} — ${i.why}`), aiKeys: r.ideas.map((i) => i.key), provider: r.meta.provider };
  });
  const rows = outputs.flatMap((o) => [
    { profile: o.profile, system: "ratakata", ideas: o.ai },
    { profile: o.profile, system: "baseline", ideas: baseline },
  ]);
  const blind = shuffle(rows, 7).map((r, i) => ({ ...r, row: `R${String(i + 1).padStart(2, "0")}` }));
  const describe = (p: P) => `District: ${p.district}. Materials: ${p.materials.join(", ")}. Skills: ${p.skills.join(", ")}. ${p.hoursPerWeek} h/week, budget LKR ${p.budgetLkr}. ${p.extra}`;
  writeFileSync(
    join(DOCS_EVAL, "discover_rating_sheet.csv"),
    csv([["row", "maker_profile", "idea_1", "idea_2", "idea_3", "rater_name", "relevance_1_to_5", "comment"], ...blind.map((r) => [r.row, describe(r.profile), r.ideas[0], r.ideas[1], r.ideas[2], "", "", ""])]),
  );
  writeFileSync(join(EVAL_DIR, "results", "discover_key.json"), JSON.stringify(Object.fromEntries(blind.map((r) => [r.row, { system: r.system, profile: r.profile.id }])), null, 2));
  // Automatic (non-human) proxy: share of AI ideas that use at least one material the maker listed.
  saveResult("discover", { baseline, outputs: outputs.map((o) => ({ profile: o.profile.id, aiKeys: o.aiKeys, provider: o.provider })), sheet: "docs/eval/discover_rating_sheet.csv", status: "waiting for human ratings" });
  console.log(`Discover: wrote blind sheet with ${blind.length} rows.`);
}

if (process.argv[1]?.includes("discover")) runDiscoverEval();
