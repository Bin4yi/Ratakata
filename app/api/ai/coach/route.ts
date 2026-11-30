import { NextResponse } from "next/server";
import { parseBody, serverError } from "@/lib/api";
import { CoachIn } from "@/lib/ai/schemas";
import { askCoach } from "@/lib/services/coach";

/** Step 2: export coach. Retrieval over the cited knowledge base, then a grounded answer. */
export async function POST(req: Request) {
  const p = await parseBody(req, CoachIn);
  if (!p.ok) return p.res;
  try {
    return NextResponse.json(await askCoach(p.data));
  } catch (e) {
    return serverError(e);
  }
}
