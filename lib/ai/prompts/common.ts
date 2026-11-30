import type { LocaleCode } from "../schemas";

export const LANG_NAME: Record<LocaleCode, string> = {
  si: "Sinhala (සිංහල, Sinhala script)",
  ta: "Tamil (தமிழ், Tamil script, Sri Lankan Tamil usage)",
  en: "English",
};

/** Rules shared by every prompt. */
export function baseRules(locale: LocaleCode) {
  return [
    `You help rural Sri Lankan craft makers who are first-time exporters. Many have little formal education.`,
    `Write any text meant for the maker in ${LANG_NAME[locale]}, with short sentences and simple everyday words.`,
    `Never invent laws, fees, registration rules, prices or statistics. Use only numbers and facts given to you in this prompt.`,
    `Return only a single JSON object that matches the schema described. No markdown, no extra text.`,
  ].join("\n");
}
