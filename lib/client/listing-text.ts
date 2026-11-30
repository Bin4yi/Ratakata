import type { ListingOut } from "@/lib/ai/schemas";

/** Plain-text version of a listing, ready to paste into a marketplace. This is what gets approved. */
export function listingToText(l: Pick<ListingOut, "title" | "description" | "bullets" | "story"> & { tags?: string[] }) {
  return [l.title, "", l.description, "", ...l.bullets.map((b) => `• ${b}`), ...(l.tags?.length ? ["", `Tags: ${l.tags.join(", ")}`] : []), "", "Meet the maker", l.story].join("\n");
}
