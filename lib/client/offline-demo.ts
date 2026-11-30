"use client";

import coachPack from "@/data/demo/coach-offline.json";
import kamala from "@/data/demo/kamala.json";
import { checkRules } from "@/lib/scam-rules";
import type { Locale } from "./types";

/**
 * On-device fallbacks used only when the phone is offline (stage Wi-Fi failure). They return the
 * same Kamala demo fixtures the server's Demo provider uses, so the demo story never breaks.
 */
const offlineMeta = (task: string) => ({ task, provider: "demo" as const, model: "offline-fixtures", latencyMs: 0, fellBack: true, attempts: [], promptVersion: "offline" });

export function offlineVision(locale: Locale) {
  return { materials: kamala.vision[locale].map(([name_en, name_local]) => ({ name_en, name_local })), meta: offlineMeta("vision") };
}

export function offlineScam(locale: Locale, message: string) {
  const r = checkRules(message);
  return {
    risk: r.risk,
    reasons: r.matched.map((m) => m.reason[locale]),
    rules: { risk: r.risk, score: r.score, matched: r.matched.map((m) => m.id) },
    ai: { risk: r.risk, red_flags: [], reasons: [] },
    meta: offlineMeta("scam-check"),
  };
}

export function offlineReply(locale: Locale, message: string) {
  const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
  const f = norm(message) === norm(kamala.buyerMessages.scam) ? kamala.buyerReplies.scam : norm(message) === norm(kamala.buyerMessages.genuine) ? kamala.buyerReplies.genuine : null;
  if (!f) return null;
  return { translation: f.translation[locale], reply_en: f.reply_en, reply_local: f.reply_local[locale], meta: offlineMeta("buyer-reply") };
}

export function offlineListing(locale: Locale) {
  const l = kamala.listing;
  const local = locale === "en" ? { title: l.title, description: l.description, bullets: l.bullets, story: l.story, caption: l.caption } : l.local[locale];
  return { listing: { ...l, local }, meta: offlineMeta("listing") };
}

/** Offline coach: answers the quick questions from a small verbatim pack of the knowledge base. */
export function offlineCoach(locale: Locale, question: string) {
  const hit = coachPack.find((t) => new RegExp(t.match, "i").test(question));
  if (!hit) return null;
  const answer = (hit.answer as Record<Locale, string>)[locale];
  return { answer, unknown: hit.unknown, citations: hit.citation ? [hit.citation] : [], meta: offlineMeta("coach") };
}

export const isOffline = () => typeof navigator !== "undefined" && !navigator.onLine;
