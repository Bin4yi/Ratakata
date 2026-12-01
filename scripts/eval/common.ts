import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ROOT = process.cwd();
export const EVAL_DIR = join(ROOT, "data", "eval");
export const RESULTS = join(EVAL_DIR, "results");
export const DOCS_EVAL = join(ROOT, "docs", "eval");
[EVAL_DIR, RESULTS, DOCS_EVAL].forEach((d) => mkdirSync(d, { recursive: true }));

/** Fixed-seed RNG (mulberry32) so splits and blind orders are reproducible. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: T[], seed: number) {
  const r = rng(seed);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function readJsonl<T>(file: string): T[] {
  return readFileSync(file, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => JSON.parse(l) as T);
}

export function saveResult(name: string, data: unknown) {
  writeFileSync(join(RESULTS, `${name}.json`), JSON.stringify({ at: new Date().toISOString(), ...(data as object) }, null, 2));
}

export function loadResult<T>(name: string): (T & { at: string }) | null {
  const f = join(RESULTS, `${name}.json`);
  return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null;
}

export function csv(rows: (string | number)[][]) {
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n") + "\n";
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") {
      row.push(cur);
      cur = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cur);
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      cur = "";
    } else cur += ch;
  }
  if (cur || row.length) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

/** Run async jobs with a small concurrency limit. */
export async function pool<T, R>(items: T[], n: number, fn: (x: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

/** Direct OpenAI chat call for evaluation tooling (dataset writing and LLM judging). */
export async function openaiJson<T>(model: string, system: string, user: string): Promise<T> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, reasoning_effort: "low", response_format: { type: "json_object" }, messages: [{ role: "system", content: system }, { role: "user", content: user }] }),
  });
  if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = (await res.json()) as { choices: { message: { content: string } }[] };
  return JSON.parse(j.choices[0].message.content) as T;
}

export function percentile(xs: number[], p: number) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
}

/**
 * JSON from an LLM for evaluation tooling: OpenAI first (a different model family from the coach),
 * then the Meta backup model (muse-spark-1.2, a different version from the coach's 1.3) when
 * OpenAI is unavailable. Returns which judge answered.
 */
export async function judgeJson<T>(system: string, user: string): Promise<{ data: T; judge: string }> {
  const model = process.env.EVAL_JUDGE_MODEL || "gpt-5-mini";
  if (process.env.OPENAI_API_KEY) {
    try {
      return { data: await openaiJson<T>(model, system, user), judge: model };
    } catch {
      /* fall through to Meta */
    }
  }
  // Gemini judge: the fallback model, so the judge is not the exact model that answered.
  if (process.env.GEMINI_API_KEY) {
    try {
      const { geminiGenerate } = await import("../../lib/ai/gemini");
      const judge = process.env.GEMINI_FALLBACK_MODEL && process.env.GEMINI_FALLBACK_MODEL !== "none" ? process.env.GEMINI_FALLBACK_MODEL : "gemini-3.5-flash";
      const r = await geminiGenerate("gemini-backup", judge, { system, messages: [{ role: "user", content: user }], json: true, maxTokens: 3000 });
      return { data: JSON.parse(r.text.slice(r.text.indexOf("{"), r.text.lastIndexOf("}") + 1)) as T, judge };
    } catch {
      /* fall through to Meta */
    }
  }
  const metaModel = process.env.META_FALLBACK_MODEL && process.env.META_FALLBACK_MODEL !== "none" ? process.env.META_FALLBACK_MODEL : "muse-spark-1.2";
  const base = (process.env.META_API_BASE_URL || process.env.META_BASE_URL || "https://api.meta.ai/v1").replace(/\/$/, "");
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.META_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: metaModel, reasoning_effort: "low", max_completion_tokens: 3000, response_format: { type: "json_object" }, messages: [{ role: "system", content: system }, { role: "user", content: user }] }),
  });
  if (!res.ok) throw new Error(`Meta judge HTTP ${res.status}`);
  const j = (await res.json()) as { choices: { message: { content: string } }[] };
  const c = j.choices[0].message.content;
  return { data: JSON.parse(c.slice(c.indexOf("{"), c.lastIndexOf("}") + 1)) as T, judge: metaModel };
}
