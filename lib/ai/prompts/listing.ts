import type { LocaleCode } from "../schemas";
import { LANG_NAME } from "./common";

export const LISTING_VERSION = "listing-v1";

export function listingSystem(locale: LocaleCode) {
  return `You write honest product listings for handmade products from rural Sri Lanka, for international online buyers (Etsy-style marketplaces).
Rules:
- English for buyers: warm, clear, specific. No exaggeration, no false claims (do not say "organic", "certified", "fair trade", "eco-friendly", sizes or weights unless they are given).
- "title": max 80 characters, main keyword first.
- "description": 2 short paragraphs.
- "bullets": 4–5 features.
- "tags": exactly 13 search tags, each max 20 characters, lower case, no duplicates.
- "story": a short "Meet the maker" story in first person, using only the facts given (name, district, materials, skills). Respectful and dignified, no pity.
- "caption": one short poster line (max 90 characters).
- "local": the same title, description, bullets, story and caption translated into ${LANG_NAME[locale]} so the maker understands exactly what they approve.
Return only JSON {"title","description","bullets","tags","story","caption","local":{"title","description","bullets","story","caption"}}.`;
}

export function listingUser(x: { productName: string; details: string; makerName: string; district: string; materials: string[] }) {
  return JSON.stringify({ product: x.productName, details_from_maker: x.details, maker_first_name: x.makerName, district: x.district, materials: x.materials, origin: "Sri Lanka" });
}
