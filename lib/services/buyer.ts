import kamala from "@/data/demo/kamala.json";
import { runJson } from "@/lib/ai/router";
import { BuyerReplyOut, ScamOut, type LocaleCode } from "@/lib/ai/schemas";
import { BUYER_VERSION, buyerSystem, SCAM_VERSION, scamSystem } from "@/lib/ai/prompts/buyer";
import { checkRules, maxRisk, type Risk } from "@/lib/scam-rules";

const DEMO_NOTE: Record<LocaleCode, string> = {
  en: "(Demo Mode: live translation is off. Load a demo message, or add API keys.)",
  si: "(ආදර්ශ ප්‍රකාරය: සජීවී පරිවර්තනය අක්‍රියයි. ආදර්ශ පණිවිඩයක් පූරණය කරන්න, නැත්නම් API යතුරු එක් කරන්න.)",
  ta: "(டெமோ பயன்முறை: நேரடி மொழிபெயர்ப்பு இல்லை. டெமோ செய்தியை ஏற்றவும் அல்லது API சாவிகளைச் சேர்க்கவும்.)",
};

const SAFE_REPLY = "Thank you for your message. I accept payment only through the marketplace checkout for the exact price, and I ship orders myself with tracking. Please place your order through the shop.";

function fixtureFor(message: string) {
  const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
  if (norm(message) === norm(kamala.buyerMessages.scam)) return kamala.buyerReplies.scam;
  if (norm(message) === norm(kamala.buyerMessages.genuine)) return kamala.buyerReplies.genuine;
  return null;
}

export async function draftBuyerReply(input: { locale: LocaleCode; message: string; productName?: string; priceUsd?: number; makerName?: string }) {
  const facts = { product: input.productName, price_usd: input.priceUsd, maker: input.makerName };
  return runJson({
    task: "buyer-reply",
    promptVersion: BUYER_VERSION,
    system: buyerSystem(input.locale),
    messages: [{ role: "user", content: `FACTS: ${JSON.stringify(facts)}\n\nBUYER MESSAGE:\n${input.message}` }],
    schema: BuyerReplyOut,
    maxTokens: 1200,
    reasoning: "minimal",
    demo: () => {
      const f = fixtureFor(input.message);
      if (f) return { translation: f.translation[input.locale], reply_en: f.reply_en, reply_local: f.reply_local[input.locale] };
      return { translation: DEMO_NOTE[input.locale], reply_en: SAFE_REPLY, reply_local: input.locale === "en" ? SAFE_REPLY : DEMO_NOTE[input.locale] };
    },
  });
}

/** AI scam classifier only (used by the combined check and by the evaluation). */
export async function aiScamCheck(locale: LocaleCode, message: string) {
  return runJson({
    task: "scam-check",
    promptVersion: SCAM_VERSION,
    system: scamSystem(locale),
    messages: [{ role: "user", content: `MESSAGE:\n${message}` }],
    schema: ScamOut,
    maxTokens: 600,
    temperature: 0,
    reasoning: "minimal",
    demo: () => {
      // Without a model, the demo classifier mirrors the rules.
      const r = checkRules(message);
      return { risk: r.risk, reasons: r.matched.map((m) => m.reason[locale]), red_flags: r.matched.map((m) => m.id) };
    },
  });
}

/** Final risk = the higher of the rule baseline and the AI classifier. */
export async function scamCheck(locale: LocaleCode, message: string) {
  const rules = checkRules(message);
  const ai = await aiScamCheck(locale, message);
  const risk: Risk = maxRisk(rules.risk, ai.data.risk);
  const reasons = [...rules.matched.map((m) => m.reason[locale]), ...ai.data.reasons].filter((r, i, a) => a.indexOf(r) === i).slice(0, 6);
  return {
    risk,
    reasons,
    rules: { risk: rules.risk, score: rules.score, matched: rules.matched.map((m) => m.id) },
    ai: { risk: ai.data.risk, red_flags: ai.data.red_flags, reasons: ai.data.reasons },
    meta: ai.meta,
  };
}
