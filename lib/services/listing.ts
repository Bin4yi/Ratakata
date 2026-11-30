import kamala from "@/data/demo/kamala.json";
import { runJson } from "@/lib/ai/router";
import { ListingOut, type LocaleCode } from "@/lib/ai/schemas";
import { LISTING_VERSION, listingSystem, listingUser } from "@/lib/ai/prompts/listing";

export interface ListingInput {
  locale: LocaleCode;
  productKey: string;
  productName: string;
  details: string;
  makerName: string;
  district: string;
  materials: string[];
  images?: string[];
}

/** Demo / fallback listing. Kamala's sari tote uses the hand-written fixture; others use a template. */
function demoListing(x: ListingInput): ListingOut {
  if (x.productKey === "sari_tote") {
    const local = x.locale === "en" ? { title: kamala.listing.title, description: kamala.listing.description, bullets: kamala.listing.bullets, story: kamala.listing.story, caption: kamala.listing.caption } : kamala.listing.local[x.locale];
    return { ...kamala.listing, local };
  }
  const name = x.productName;
  const en = {
    title: `${name}, Handmade in Sri Lanka`.slice(0, 80),
    description: `${name} made by hand in ${x.district}, Sri Lanka, by ${x.makerName}. Each piece is a little different because it is made by hand from local materials.\n\nPlease message me with any questions about size, colour or custom orders.`,
    bullets: ["Handmade in Sri Lanka", `Made by ${x.makerName} in ${x.district}`, "Each piece is unique", "Message for custom orders"],
    story: `My name is ${x.makerName} and I live in ${x.district}, Sri Lanka. I make every ${name.toLowerCase()} by hand at home with materials from my village.`,
    caption: `${name}. Handmade in Sri Lanka.`.slice(0, 90),
  };
  const tags = ["handmade", "sri lanka", "artisan made", "gift idea", "home decor", "ethical gift", "made by hand", "unique gift", "craft", "village made", "natural", "one of a kind", "asian craft"];
  return { ...en, tags, local: en };
}

export async function writeListing(x: ListingInput) {
  return runJson({
    task: "listing",
    promptVersion: LISTING_VERSION,
    system: listingSystem(x.locale),
    messages: [{ role: "user", content: listingUser(x) }],
    images: x.images?.length ? x.images : undefined,
    schema: ListingOut,
    maxTokens: 2500,
    reasoning: "minimal",
    demo: () => demoListing(x),
  });
}
