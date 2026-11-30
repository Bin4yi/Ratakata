import type { Chunk } from "../../data/knowledge";
import type { LocaleCode } from "../schemas";
import { baseRules, LANG_NAME } from "./common";

export const COACH_VERSION = "coach-v1";

export const DONT_KNOW: Record<LocaleCode, string> = {
  en: "I don't know. Please ask the Export Development Board (EDB): +94 11 2300705.",
  si: "මම දන්නේ නැහැ. කරුණාකර අපනයන සංවර්ධන මණ්ඩලයෙන් (EDB) අහන්න: +94 11 2300705.",
  ta: "எனக்குத் தெரியாது. ஏற்றுமதி அபிவிருத்திச் சபையிடம் (EDB) கேளுங்கள்: +94 11 2300705.",
};

export function coachSystem(locale: LocaleCode) {
  return `${baseRules(locale)}
You are an export coach. Answer ONLY from the CONTEXT passages. Each passage has an id.
- If the context does not contain the answer, or the only relevant passage is a "TODO" placeholder, set "unknown": true and answer exactly: "${DONT_KNOW[locale]}"
- Do not use outside knowledge, even if you think you know. Do not guess fees, dates or rules.
- Keep the answer short: 2–5 short sentences or a short numbered list. Answer in ${LANG_NAME[locale]}.
- Put the ids of the passages you used in "citations".
Return JSON {"answer": string, "citations": [ids], "unknown": boolean}.`;
}

export function coachUser(question: string, chunks: Chunk[], product?: string) {
  const ctx = chunks
    .map((c) => `[id: ${c.id}] (${c.source_name}${c.placeholder ? " — PLACEHOLDER, NOT VERIFIED" : ""})\n${c.text}`)
    .join("\n\n---\n\n");
  return `${product ? `The maker's product: ${product}\n` : ""}CONTEXT:\n${ctx}\n\nQUESTION: ${question}`;
}
