import { runJson } from "@/lib/ai/router";
import { CoachOut, type LocaleCode } from "@/lib/ai/schemas";
import { COACH_VERSION, coachSystem, coachUser, DONT_KNOW } from "@/lib/ai/prompts/coach";
import { retrieve, type Chunk } from "@/lib/data/knowledge";

export interface Citation {
  id: string;
  title: string;
  heading: string;
  source_url: string;
  source_name: string;
  verified: boolean;
  placeholder: boolean;
}

const MIN_SCORE = 0.3;

/** Demo / fallback coach: extractive answer from the best chunk, in the user's language. */
function extractive(locale: LocaleCode, chunks: (Chunk & { score: number })[], method: string): CoachOut {
  const best = chunks[0];
  const threshold = method === "embeddings" ? MIN_SCORE : 0.4;
  if (!best || best.placeholder || best.score < threshold) return { answer: DONT_KNOW[locale], citations: best?.placeholder ? [best.id] : [], unknown: true };
  const text = locale === "si" ? best.textSi ?? best.text : locale === "ta" ? best.textTa ?? best.text : best.text;
  const clean = text
    .replace(/^#+\s.*$/gm, "")
    .replace(/\*\*/g, "")
    .replace(/^Source:.*$/gm, "")
    .trim();
  return { answer: clean.slice(0, 700), citations: [best.id], unknown: false };
}

export async function askCoach(input: { locale: LocaleCode; question: string; product?: string; history?: { role: "user" | "assistant"; content: string }[] }) {
  const { chunks, method } = await retrieve(`${input.question}${input.product ? ` (${input.product})` : ""}`, 5);
  const ids = new Set(chunks.map((c) => c.id));
  const schema = CoachOut.refine((o) => o.citations.every((c) => ids.has(c)), { message: "citations must be ids from CONTEXT" });

  const { data, meta } = await runJson({
    task: "coach",
    promptVersion: COACH_VERSION,
    system: coachSystem(input.locale),
    messages: [...(input.history ?? []).slice(-4), { role: "user", content: coachUser(input.question, chunks, input.product) }],
    schema,
    maxTokens: 900,
    demo: () => extractive(input.locale, chunks, method),
  });

  const citations: Citation[] = data.citations
    .map((id) => chunks.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((c) => ({ id: c.id, title: c.title, heading: c.heading, source_url: c.source_url, source_name: c.source_name, verified: c.verified, placeholder: c.placeholder }));

  return { answer: data.answer, unknown: data.unknown, citations, retrieval: { method, top: chunks.map((c) => ({ id: c.id, score: Math.round(c.score * 100) / 100 })) }, meta };
}
