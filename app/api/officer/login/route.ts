import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody } from "@/lib/api";
import { db } from "@/lib/db";
import { checkPin } from "@/lib/server/pin";

const In = z.object({ name: z.string().min(1).max(60), pin: z.string().regex(/^\d{4}$/) });

/** Demo sign-in for officers and makers: name + 4-digit PIN. */
export async function POST(req: Request) {
  const p = await parseBody(req, In);
  if (!p.ok) return p.res;
  const users = await db.user.findMany({ where: { name: p.data.name } });
  const u = users.find((x) => checkPin(p.data.pin, x.pinHash));
  if (!u) return NextResponse.json({ error: "wrong name or PIN" }, { status: 401 });
  return NextResponse.json({ user: { id: u.id, name: u.name, role: u.role, district: u.district ?? "", locale: u.locale, officerId: u.officerId ?? undefined } });
}
