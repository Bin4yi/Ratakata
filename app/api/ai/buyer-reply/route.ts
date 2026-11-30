import { NextResponse } from "next/server";
import { parseBody, serverError } from "@/lib/api";
import { BuyerIn } from "@/lib/ai/schemas";
import { draftBuyerReply } from "@/lib/services/buyer";

/** Step 4: buyer message → translation + draft English reply (never sent automatically). */
export async function POST(req: Request) {
  const p = await parseBody(req, BuyerIn);
  if (!p.ok) return p.res;
  try {
    const { data, meta } = await draftBuyerReply(p.data);
    return NextResponse.json({ ...data, meta });
  } catch (e) {
    return serverError(e);
  }
}
