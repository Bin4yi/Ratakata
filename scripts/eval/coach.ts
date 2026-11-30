/**
 * Export coach evaluation (30 questions: 22 in scope, 8 out of scope).
 * - Accuracy: an LLM judge (OpenAI, a different model family from the Meta coach) compares the
 *   answer with the expected answer → correct / incorrect. A human spot-check sheet is exported.
 * - Citation: % of in-scope answers whose citations include the expected source file.
 * - Abstention: % of out-of-scope questions answered with "I don't know".
 */
import "dotenv/config";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { askCoach } from "../../lib/services/coach";
import { csv, DOCS_EVAL, EVAL_DIR, openaiJson, pool, saveResult } from "./common";

interface Q {
  id: string;
  in_scope: boolean;
  q: string;
  expected: string;
  source: string;
}

const JUDGE = process.env.EVAL_JUDGE_MODEL || "gpt-5-mini";

export async function runCoachEval() {
  const { questions } = JSON.parse(readFileSync(join(EVAL_DIR, "coach_questions.json"), "utf8")) as { questions: Q[] };
  const rows = await pool(questions, 3, async (q) => {
    const r = await askCoach({ locale: "en", question: q.q });
    const cited = r.citations.map((c) => c.id.split("#")[0] + ".md");
    let correct: boolean | null = null;
    let why = "";
    if (q.in_scope && !r.unknown && process.env.OPENAI_API_KEY && process.env.DEMO_MODE !== "true") {
      const j = await openaiJson<{ correct: boolean; reason: string }>(
        JUDGE,
        'You grade answers from an export help bot. Say "correct": true only if the ANSWER states the key facts of the EXPECTED answer without contradicting it (extra correct detail is fine). Return JSON {"correct": boolean, "reason": string}.',
        `QUESTION: ${q.q}\nEXPECTED: ${q.expected}\nANSWER: ${r.answer}`,
      );
      correct = j.correct;
      why = j.reason;
    } else if (q.in_scope) correct = false;
    return { id: q.id, in_scope: q.in_scope, question: q.q, answer: r.answer, unknown: r.unknown, cited, citationOk: q.in_scope ? cited.includes(q.source) : null, correct, judge: why, provider: r.meta.provider, retrieval: r.retrieval.method };
  });
  const inScope = rows.filter((r) => r.in_scope);
  const out = rows.filter((r) => !r.in_scope);
  const pct = (n: number, d: number) => Math.round((n / Math.max(d, 1)) * 1000) / 10;
  const summary = {
    judge: JUDGE,
    inScope: inScope.length,
    outOfScope: out.length,
    accuracyPct: pct(inScope.filter((r) => r.correct).length, inScope.length),
    citationCorrectPct: pct(inScope.filter((r) => r.citationOk).length, inScope.length),
    answeredInScopePct: pct(inScope.filter((r) => !r.unknown).length, inScope.length),
    idkOutOfScopePct: pct(out.filter((r) => r.unknown).length, out.length),
    providers: [...new Set(rows.map((r) => r.provider))],
  };
  writeFileSync(
    join(DOCS_EVAL, "coach_spotcheck_sheet.csv"),
    csv([["id", "in_scope", "question", "answer", "cited", "llm_judge_correct", "human_correct (yes/no)", "notes"], ...rows.map((r) => [r.id, String(r.in_scope), r.question, r.answer, r.cited.join(" "), String(r.correct), "", ""])]),
  );
  saveResult("coach", { summary, rows });
  console.log("Coach:", summary);
  return { summary, rows };
}

if (process.argv[1]?.includes("coach")) runCoachEval();
