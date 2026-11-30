/**
 * Builds data/demo/coach-offline.json: a tiny answer pack (si/ta/en) for the coach's quick
 * questions, taken verbatim from the knowledge index, so the Learn screen still answers when the
 * phone is offline. Usage: npx tsx scripts/make-offline-coach.ts
 */
import { writeFileSync } from "node:fs";
import { loadIndex } from "../lib/data/knowledge";
import { DONT_KNOW } from "../lib/ai/prompts/coach";

const TOPICS = [
  { key: "register", match: "regist|ලියාපදිංචි|பதிவு", chunk: "edb-registration#1" },
  { key: "charges", match: "charge|fee|levy|ගාස්තු|கட்டண", chunk: "customs-charges-levies#1" },
  { key: "cusdec", match: "cusdec|declar|ප්‍රකාශ|அறிவிப்பு", chunk: "customs-export-declaration#1" },
  { key: "pack", match: "pack|ඇසුරුම්|பொதி", chunk: "slpost-ems-parcels#3" },
  { key: "paid", match: "paid|payment|ගෙවීම|මුදල්|பணம்", chunk: "edb-payment-methods#1" },
];

const clean = (s: string) => s.replace(/^#+\s.*$/gm, "").replace(/\*\*/g, "").trim();
const idx = loadIndex();
const out = TOPICS.map((t) => {
  const c = t.chunk ? idx.chunks.find((x) => x.id === t.chunk) : null;
  if (!c) return { key: t.key, match: t.match, unknown: true, answer: DONT_KNOW, citation: null };
  return {
    key: t.key,
    match: t.match,
    unknown: false,
    answer: { en: clean(c.text), si: clean(c.textSi ?? c.text), ta: clean(c.textTa ?? c.text) },
    citation: { id: c.id, title: c.title, heading: c.heading, source_url: c.source_url, source_name: c.source_name, verified: c.verified, placeholder: c.placeholder },
  };
});
writeFileSync("data/demo/coach-offline.json", JSON.stringify(out, null, 1));
console.log(`wrote ${out.length} offline answers`);
