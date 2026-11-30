/** Quick manual check of coach retrieval in all 3 languages. Usage: npx tsx scripts/try-retrieval.ts */
import "dotenv/config";
import { retrieve } from "../lib/data/knowledge";

const QUESTIONS = [
  "How do I register as an exporter?",
  "අපනයනකරුවෙකු ලෙස ලියාපදිංචි වන්නේ කොහොමද?",
  "ஏற்றுமதியாளராக எப்படிப் பதிவு செய்வது?",
  "How much are customs charges?",
  "How do I get paid from abroad?",
];

async function main() {
  for (const q of QUESTIONS) {
    const r = await retrieve(q, 3);
    console.log(q.slice(0, 45).padEnd(46), r.method, r.chunks.map((c) => `${c.id}:${c.score.toFixed(2)}`).join(" | "));
  }
}
main();
