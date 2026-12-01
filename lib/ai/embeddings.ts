import { GEMINI_BASE } from "./gemini";

/**
 * Embeddings for the export coach knowledge base (server-side only).
 * Gemini first (gemini-embedding-001 via batchEmbedContents), OpenAI if only that key is set.
 * The index records which model built it (e.g. "gemini:gemini-embedding-001"), and queries are
 * only embedded with that same model, so vectors are never compared across models.
 */
export type EmbedTask = "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";

const geminiModel = () => process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001";
const GEMINI_DIMS = 768;

export function embedProvider(): "gemini" | "openai" | null {
  if (process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.OPENAI_API_KEY) return "openai";
  return null;
}

/** Model id written into the index (prefixed for Gemini so the provider is unambiguous). */
export const EMBED_MODEL = () => (embedProvider() === "gemini" ? `gemini:${geminiModel()}` : process.env.OPENAI_EMBED_MODEL || "text-embedding-3-small");

/** True when a query can be embedded with the same model that built the index. */
export function canEmbedFor(indexModel: string | null | undefined): boolean {
  if (!indexModel) return false;
  if (indexModel.startsWith("gemini:")) return Boolean(process.env.GEMINI_API_KEY) && indexModel === `gemini:${geminiModel()}`;
  return Boolean(process.env.OPENAI_API_KEY) && indexModel === (process.env.OPENAI_EMBED_MODEL || "text-embedding-3-small");
}

export async function embed(texts: string[], task: EmbedTask = "RETRIEVAL_DOCUMENT", model?: string | null): Promise<number[][]> {
  const useGemini = model ? model.startsWith("gemini:") : embedProvider() === "gemini";
  return useGemini ? embedGemini(texts, task) : embedOpenAI(texts);
}

async function embedGemini(texts: string[], task: EmbedTask): Promise<number[][]> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");
  const m = geminiModel();
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += 100) {
    const batch = texts.slice(i, i + 100);
    const res = await fetch(`${GEMINI_BASE()}/models/${m}:batchEmbedContents`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        requests: batch.map((text) => ({ model: `models/${m}`, content: { parts: [{ text }] }, taskType: task, outputDimensionality: GEMINI_DIMS })),
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) throw new Error(`gemini embeddings HTTP ${res.status} ${(await res.text().catch(() => "")).slice(0, 200)}`);
    const data = (await res.json()) as { embeddings: { values: number[] }[] };
    out.push(...data.embeddings.map((e) => e.values));
  }
  return out;
}

async function embedOpenAI(texts: string[]): Promise<number[][]> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY missing");
  const res = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.OPENAI_EMBED_MODEL || "text-embedding-3-small", input: texts }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`embeddings HTTP ${res.status}`);
  const data = (await res.json()) as { data: { embedding: number[]; index: number }[] };
  return data.data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
}

export function cosine(a: number[], b: number[]) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}
