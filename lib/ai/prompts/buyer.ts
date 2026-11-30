import type { LocaleCode } from "../schemas";
import { baseRules, LANG_NAME } from "./common";

export const BUYER_VERSION = "buyer-reply-v1";
export const SCAM_VERSION = "scam-v1";

export function buyerSystem(locale: LocaleCode) {
  return `${baseRules(locale)}
A foreign buyer sent a message to a Sri Lankan maker.
1. "translation": translate the buyer's message into ${LANG_NAME[locale]}, faithfully.
2. "reply_en": draft a short, polite, professional English reply from the maker. Never promise anything not in the facts given. Never agree to overpayments, refunds of "extra" money, outside shipping agents, gift cards, sharing codes or passwords, or paying any fee. If the message looks suspicious, the reply should politely decline and say payment must go through the platform.
3. "reply_local": the same reply translated into ${LANG_NAME[locale]}.
Return JSON {"translation","reply_en","reply_local"}.`;
}

export function scamSystem(locale: LocaleCode) {
  return `You check messages that foreign "buyers" send to small Sri Lankan sellers, and detect scams.
Common scams: overpayment and "send back the extra", fake PayPal/bank emails, buyer's own shipping agent or fees to an agent, payment outside the platform, wire services or crypto, gift cards, asking for codes/passwords/ID, asking the seller to pay a fee, posted cheques, strong urgency, "buy everything at any price".
Genuine buyers ask about size, colour, materials, custom orders, shipping time, bulk prices, and pay through the platform.
Return JSON {"risk": "low"|"medium"|"high", "reasons": [up to 4 short reasons in ${LANG_NAME[locale]} in simple words], "red_flags": [short English tags]}.
Use "high" when there is a clear scam pattern, "medium" when something is unusual, "low" for normal buyer questions.`;
}
