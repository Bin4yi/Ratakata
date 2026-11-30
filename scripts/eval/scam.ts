/**
 * Scam check evaluation: precision / recall / F1 for (a) the rule baseline, (b) AI only,
 * (c) combined (max of both, what the app ships). Positive class = scam; "medium" or "high" = flagged.
 * Reports dev and test separately. Nothing was tuned on the test split.
 */
import "dotenv/config";
import { join } from "node:path";
import { aiScamCheck } from "../../lib/services/buyer";
import { checkRules, maxRisk, type Risk } from "../../lib/scam-rules";
import { EVAL_DIR, pool, readJsonl, saveResult } from "./common";

interface Row {
  id: string;
  text: string;
  label: "scam" | "genuine";
  split: "dev" | "test";
  subtype: string;
}

const flagged = (r: Risk) => r !== "low";

function metrics(pairs: { y: boolean; p: boolean }[]) {
  const tp = pairs.filter((x) => x.y && x.p).length;
  const fp = pairs.filter((x) => !x.y && x.p).length;
  const fn = pairs.filter((x) => x.y && !x.p).length;
  const tn = pairs.filter((x) => !x.y && !x.p).length;
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  const r3 = (n: number) => Math.round(n * 1000) / 1000;
  return { n: pairs.length, tp, fp, fn, tn, precision: r3(precision), recall: r3(recall), f1: r3(f1), accuracy: r3((tp + tn) / pairs.length) };
}

export async function runScamEval() {
  const rows = readJsonl<Row>(join(EVAL_DIR, "scam_messages.jsonl"));
  const providers: Record<string, number> = {};
  const preds = await pool(rows, 4, async (r) => {
    const rule = checkRules(r.text).risk;
    const ai = await aiScamCheck("en", r.text);
    providers[ai.meta.provider] = (providers[ai.meta.provider] ?? 0) + 1;
    return { id: r.id, split: r.split, subtype: r.subtype, y: r.label === "scam", rule, ai: ai.data.risk, combined: maxRisk(rule, ai.data.risk) };
  });
  const out: Record<string, Record<string, ReturnType<typeof metrics>>> = {};
  for (const split of ["dev", "test"] as const) {
    const s = preds.filter((p) => p.split === split);
    out[split] = {
      rules: metrics(s.map((p) => ({ y: p.y, p: flagged(p.rule) }))),
      ai: metrics(s.map((p) => ({ y: p.y, p: flagged(p.ai) }))),
      combined: metrics(s.map((p) => ({ y: p.y, p: flagged(p.combined) }))),
    };
  }
  const misses = preds.filter((p) => p.split === "test" && p.y !== flagged(p.combined)).map((p) => ({ id: p.id, subtype: p.subtype, truth: p.y ? "scam" : "genuine", rule: p.rule, ai: p.ai }));
  const result = { dataset: "data/eval/scam_messages.jsonl (120 synthetic, 40 dev / 80 test)", positive: "risk medium or high", providers, metrics: out, testErrors: misses };
  saveResult("scam", result);
  console.log("Scam check (test):", out.test);
  return result;
}

if (process.argv[1]?.includes("scam")) runScamEval();
