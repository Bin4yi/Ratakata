/** Live check of the export coach (uses the real AI). Usage: npx tsx scripts/try-coach.ts */
import "dotenv/config";
import { askCoach } from "../lib/services/coach";

const QUESTIONS: [("si" | "ta" | "en"), string][] = process.argv[2] ? [[process.argv[2] as "si", process.argv[3]]] : [
  ["si", "අපනයනකරුවෙකු ලෙස ලියාපදිංචි වන්නේ කොහොමද?"],
  ["si", "මෙය ඇසුරුම් කරන්නේ කොහොමද?"],
  ["si", "විදේශයෙන් මුදල් ලැබෙන්නේ කොහොමද?"],
  ["ta", "வெளிநாட்டுக்கு பார்சல் எப்படி அனுப்புவது?"],
  ["en", "How do I register with the National Crafts Council?"],
  ["en", "What documents does my clearing agent need?"],
  ["en", "What is the US dollar exchange rate today?"],
];

async function main() {
  for (const [locale, question] of QUESTIONS) {
    const r = await askCoach({ locale, question, product: "Upcycled sari tote bags" });
    console.log(`\n[${locale}] ${question}\n  → ${r.unknown ? "(I don't know) " : ""}${r.answer.replace(/\n/g, " ").slice(0, 260)}\n  sources: ${r.citations.map((c) => c.id).join(", ")} · ${r.meta.provider} · ${r.retrieval.method}`);
  }
}
main();
