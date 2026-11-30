import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, serverError } from "@/lib/api";
import { LocaleSchema } from "@/lib/ai/schemas";
import { scamCheck } from "@/lib/services/buyer";

const In = z.object({ locale: LocaleSchema, message: z.string().min(3).max(3000) });

/** Step 4: scam risk = max(rule baseline, AI classifier). Both are returned for the debug drawer. */
export async function POST(req: Request) {
  const p = await parseBody(req, In);
  if (!p.ok) return p.res;
  try {
    return NextResponse.json(await scamCheck(p.data.locale, p.data.message));
  } catch (e) {
    return serverError(e);
  }
}
