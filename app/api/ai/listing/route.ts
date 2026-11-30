import { NextResponse } from "next/server";
import { parseBody, serverError } from "@/lib/api";
import { ListingIn } from "@/lib/ai/schemas";
import { writeListing } from "@/lib/services/listing";

/** Step 3: product details (+ photo) → English listing with a translation for the maker. */
export async function POST(req: Request) {
  const p = await parseBody(req, ListingIn);
  if (!p.ok) return p.res;
  try {
    const { data, meta } = await writeListing(p.data);
    return NextResponse.json({ listing: data, meta });
  } catch (e) {
    return serverError(e);
  }
}
