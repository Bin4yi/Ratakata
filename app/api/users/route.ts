import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, serverError } from "@/lib/api";
import { db } from "@/lib/db";
import { hashPin } from "@/lib/server/pin";

const In = z.object({
  id: z.string().min(8).max(64),
  name: z.string().min(1).max(60),
  role: z.enum(["maker", "officer"]),
  district: z.string().max(40),
  locale: z.enum(["si", "ta", "en"]),
  pin: z.string().regex(/^\d{4}$/),
  officerId: z.string().max(64).optional(),
});

/** Create a local demo account (name + 4-digit PIN). */
export async function POST(req: Request) {
  const p = await parseBody(req, In);
  if (!p.ok) return p.res;
  const { pin, ...u } = p.data;
  try {
    await db.user.upsert({ where: { id: u.id }, create: { ...u, pinHash: hashPin(pin) }, update: { ...u, pinHash: hashPin(pin) } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
