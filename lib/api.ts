import { NextResponse } from "next/server";
import type { ZodType } from "zod";

/** Validate a JSON body with zod. Returns the parsed data or a 400 response. */
export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<{ ok: true; data: T } | { ok: false; res: NextResponse }> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return { ok: false, res: NextResponse.json({ error: "Invalid JSON" }, { status: 400 }) };
  }
  const r = schema.safeParse(json);
  if (!r.success) {
    const msg = r.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    return { ok: false, res: NextResponse.json({ error: msg }, { status: 400 }) };
  }
  return { ok: true, data: r.data };
}

export function serverError(e: unknown) {
  console.error(e);
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
}
