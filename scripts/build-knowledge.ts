/**
 * Chunks the export coach knowledge base and embeds every chunk with the OpenAI embeddings model.
 * Writes data/knowledge-index.json (vectors stored as plain JSON — portable, no vector DB needed).
 *
 * Multilingual retrieval: English embeddings match Sinhala/Tamil questions poorly (tested: cosine
 * ≈0.15 vs 0.65 for English). So each chunk is translated once into Sinhala and Tamil at build time
 * (cached in data/knowledge-translations.json) and all three versions are embedded. A question in
 * any language is matched against same-language text. The English text stays the source of truth;
 * the coach always cites the original official page.
 *
 * Without OPENAI_API_KEY it writes the chunks without vectors; the coach then uses keyword search.
 * Usage: npm run knowledge:build
 */
import "dotenv/config";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chunkKnowledge, INDEX_FILE } from "../lib/data/knowledge";
import { embed, EMBED_MODEL } from "../lib/ai/embeddings";

const TR_FILE = join(process.cwd(), "data", "knowledge-translations.json");
const TR_MODEL = process.env.KNOWLEDGE_TRANSLATE_MODEL || "gpt-5-mini";

type Tr = Record<string, { si: string; ta: string }>;

/** Translate with the Meta API (primary); OpenAI only if Meta is not configured. */
async function translate(text: string): Promise<{ si: string; ta: string }> {
  const meta = Boolean(process.env.META_API_KEY);
  const url = meta ? `${(process.env.META_API_BASE_URL || process.env.META_BASE_URL || "https://api.meta.ai/v1").replace(/\/$/, "")}/chat/completions` : "https://api.openai.com/v1/chat/completions";
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${meta ? process.env.META_API_KEY : process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: meta ? process.env.META_MODEL || "muse-spark-1.3" : TR_MODEL,
      reasoning_effort: "low",
      max_completion_tokens: 6000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Translate the text into simple Sinhala (si) and simple Tamil (ta) for rural readers. Keep numbers, names, phone numbers, URLs and terms like CusDec, HS code, EDB, ASYCUDA unchanged. Return JSON {\"si\": string, \"ta\": string}." },
        { role: "user", content: text },
      ],
    }),
  });
  if (!res.ok) throw new Error(`translate HTTP ${res.status}`);
  const data = (await res.json()) as { choices: { message: { content: string } }[] };
  const c = data.choices[0].message.content;
  return JSON.parse(c.slice(c.indexOf("{"), c.lastIndexOf("}") + 1));
}

async function main() {
  const chunks = chunkKnowledge();
  if (!process.env.META_API_KEY && !process.env.OPENAI_API_KEY) {
    console.warn("No API keys: writing chunks without translations or vectors (keyword search only).");
    writeFileSync(INDEX_FILE, JSON.stringify({ model: null, builtAt: new Date().toISOString(), chunks }));
    return;
  }
  const tr: Tr = existsSync(TR_FILE) ? JSON.parse(readFileSync(TR_FILE, "utf8")) : {};
  for (const c of chunks) {
    const h = createHash("sha1").update(c.text).digest("hex").slice(0, 12);
    if (!tr[h]) {
      tr[h] = await translate(c.text);
      console.log(`translated ${c.id}`);
    }
    Object.assign(c, { textSi: tr[h].si, textTa: tr[h].ta });
  }
  writeFileSync(TR_FILE, JSON.stringify(tr, null, 1));

  const all = chunks.flatMap((c) => {
    const x = c as typeof c & { textSi: string; textTa: string };
    return [`${c.title}\n${c.heading}\n${c.text}`, x.textSi, x.textTa];
  });
  let vectors: number[][];
  try {
    vectors = await embed(all);
  } catch (e) {
    // The Meta API has no embeddings endpoint; without OpenAI the coach uses keyword search over
    // the en/si/ta text, which still finds the right passages for the knowledge base size we have.
    console.warn(`Embeddings unavailable (${(e as Error).message}); writing a keyword-search index with si/ta text.`);
    writeFileSync(INDEX_FILE, JSON.stringify({ model: null, builtAt: new Date().toISOString(), chunks }));
    return;
  }
  const r = (v: number[]) => v.map((n) => Math.round(n * 1e4) / 1e4);
  chunks.forEach((c, i) => {
    Object.assign(c, { vectors: [r(vectors[i * 3]), r(vectors[i * 3 + 1]), r(vectors[i * 3 + 2])] });
  });
  writeFileSync(INDEX_FILE, JSON.stringify({ model: EMBED_MODEL(), builtAt: new Date().toISOString(), chunks }));
  console.log(`Wrote ${chunks.length} chunks × 3 languages to ${INDEX_FILE} (model: ${EMBED_MODEL()})`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
