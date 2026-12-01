import { NextResponse } from "next/server";
import { getRate } from "@/lib/server/rates";

/** Today's LKR per USD rate (daily source, cached; falls back to LKR_PER_USD). */
export async function GET() {
  const rate = await getRate();
  return NextResponse.json(rate, { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
