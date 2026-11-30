import { NextResponse } from "next/server";
import { parseBody, serverError } from "@/lib/api";
import { DiscoverIn } from "@/lib/ai/schemas";
import { discoverIdeas } from "@/lib/services/discover";

/** Step 1b: maker profile → 3 product ideas ranked by AI from data-backed candidates. */
export async function POST(req: Request) {
  const p = await parseBody(req, DiscoverIn);
  if (!p.ok) return p.res;
  try {
    return NextResponse.json(await discoverIdeas(p.data));
  } catch (e) {
    return serverError(e);
  }
}
