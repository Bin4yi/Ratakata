import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { canEmbedFor, cosine, embed } from "../ai/embeddings";

/**
 * Export coach knowledge base: markdown files in lib/data/knowledge, chunked by "## " section.
 * scripts/build-knowledge.ts embeds the chunks into data/knowledge-index.json.
 * Retrieval: top-k cosine similarity with Gemini (or OpenAI) embeddings; keyword overlap when offline or
 * in Demo Mode.
 */
export interface Chunk {
  id: string;
  file: string;
  title: string;
  heading: string;
  text: string;
  source_url: string;
  source_name: string;
  retrieved_date: string;
  verified: boolean;
  placeholder: boolean;
  topic: string;
  /** Same text in Sinhala and Tamil (machine-translated at build time, used for retrieval and display). */
  textSi?: string;
  textTa?: string;
  /** Embeddings of the en, si and ta versions. */
  vectors?: number[][];
}

export const KNOWLEDGE_DIR = join(process.cwd(), "lib", "data", "knowledge");
export const INDEX_FILE = join(process.cwd(), "data", "knowledge-index.json");

export function chunkKnowledge(): Chunk[] {
  const chunks: Chunk[] = [];
  for (const file of readdirSync(KNOWLEDGE_DIR).filter((f) => f.endsWith(".md")).sort()) {
    const { data, content } = matter(readFileSync(join(KNOWLEDGE_DIR, file), "utf8"));
    const sections = content.split(/\n(?=## )/);
    sections.forEach((sec, i) => {
      const heading = sec.match(/^##\s+(.+)/)?.[1] ?? String(data.title ?? "");
      const text = sec.replace(/^#{1,2}\s+.+\n?/gm, (m) => m).trim();
      if (text.replace(/^#.*$/gm, "").trim().length < 20) return;
      chunks.push({
        id: `${file.replace(/\.md$/, "")}#${i}`,
        file,
        title: String(data.title ?? file),
        heading,
        text,
        source_url: String(data.source_url ?? ""),
        source_name: String(data.source_name ?? ""),
        retrieved_date: String(data.retrieved_date ?? ""),
        verified: data.verified_by_team === true,
        placeholder: data.placeholder === true,
        topic: String(data.topic ?? ""),
      });
    });
  }
  return chunks;
}

interface Index {
  model: string | null;
  builtAt: string;
  chunks: Chunk[];
}

let cache: Index | undefined;
export function loadIndex(): Index {
  if (cache) return cache;
  cache = existsSync(INDEX_FILE) ? (JSON.parse(readFileSync(INDEX_FILE, "utf8")) as Index) : { model: null, builtAt: "", chunks: chunkKnowledge() };
  return cache;
}

const STOP = new Set("a an the of to in on for and or is are do does how what i my me can should be with this that it from as at by your you we".split(" "));
function tokens(s: string) {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP.has(t))
    .map((t) => t.replace(/(ing|ed|es|s)$/, ""));
}

/** Topic hints so keyword search also works for the quick questions in si/ta. */
const TOPIC_HINTS: [RegExp, string][] = [
  [/regist|ලියාපදිංචි|பதிவு/i, "registration"],
  [/pack|box|carton|ඇසුරුම්|පෙට්ටි|பொதி|பெட்டி/i, "packaging"],
  [/paid|payment|pay|money|bank|letter of credit|insurance|ගෙවීම|මුදල්|බැංකු|பணம்|கட்டண|வங்கி/i, "payment"],
  [/post|parcel|ems|තැපැල්|පාර්සල්|பார்சல்|தபால்/i, "post"],
  [/ship|courier|send|document|invoice|certificate|agent|නැව්|යවන්න|ලේඛන|சான்றிதழ்|அனுப்ப|ஆவண/i, "shipping"],
  [/label|ලේබල්|லேபிள்/i, "packaging"],
  [/price|pricing|cost|fee|levy|cess|charge|මිල|ගාස්තු|விலை|கட்டணம்/i, "pricing"],
  [/craft|council|ncc|artisan|training|ශිල්ප|කලා|කෞශල|கைவினை|பயிற்சி/i, "quality"],
  [/cinnamon|කුරුඳු|கறுவா/i, "labelling"],
  [/inspect|examin|check my (shipment|goods)|permit|hs code|tariff|පරීක්ෂා|பரிசோத/i, "registration"],
];

/** Everyday words → the official words used in the sources (helps keyword search). */
const SYNONYMS: Record<string, string[]> = {
  inspect: ["examination", "examin"],
  check: ["examination"],
  money: ["payment", "proceed"],
  paid: ["payment"],
  pay: ["payment"],
  box: ["carton"],
  parcel: ["ems", "post"],
  label: ["labell"],
  certificate: ["certificat"],
  fee: ["charg", "levi"],
  register: ["registration"],
};

export function keywordSearch(query: string, k = 4): (Chunk & { score: number })[] {
  const base = tokens(query);
  const q = [...new Set([...base, ...base.flatMap((t) => SYNONYMS[t] ?? []).flatMap((w) => tokens(w))])];
  let topics = TOPIC_HINTS.filter(([re]) => re.test(query)).map(([, t]) => t);
  // A parcel/post question is about Sri Lanka Post, not cargo clearance: the specific topic wins.
  if (topics.includes("post")) topics = topics.filter((t) => t !== "shipping");
  return loadIndex()
    .chunks.map((c) => {
      const ct = new Set(tokens(`${c.title} ${c.heading} ${c.text} ${c.textSi ?? ""} ${c.textTa ?? ""}`));
      const ht = new Set(tokens(c.heading));
      // Words in the section heading count double: headings name what the passage is about.
      let score = q.reduce((s, t) => s + (ct.has(t) ? 1 : 0) + (ht.has(t) ? 1 : 0), 0) / Math.max(base.length, 1);
      if (topics.includes(c.topic)) score += 0.5;
      return { ...c, vectors: undefined, score };
    })
    .filter((c) => c.score > 0.15)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

export async function retrieve(query: string, k = 4, opts: { allowEmbeddings?: boolean } = {}): Promise<{ chunks: (Chunk & { score: number })[]; method: "embeddings" | "keywords" }> {
  const idx = loadIndex();
  const canEmbed = opts.allowEmbeddings !== false && idx.model && idx.chunks[0]?.vectors && canEmbedFor(idx.model) && process.env.DEMO_MODE !== "true";
  if (canEmbed) {
    try {
      const [qv] = await embed([query], "RETRIEVAL_QUERY", idx.model);
      const scored = idx.chunks
        .map((c) => ({ ...c, score: Math.max(...c.vectors!.map((v) => cosine(qv, v))), vectors: undefined }))
        .sort((a, b) => b.score - a.score)
        .slice(0, k);
      return { chunks: scored, method: "embeddings" };
    } catch {
      /* fall through to keywords */
    }
  }
  return { chunks: keywordSearch(query, k), method: "keywords" };
}
