import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, serverError } from "@/lib/api";
import { db } from "@/lib/db";
import { hashPin } from "@/lib/server/pin";

/** Co-op officer: list the makers they help, with each maker's progress through the 4 steps. */
export async function GET(req: Request) {
  const officerId = new URL(req.url).searchParams.get("officerId");
  if (!officerId) return NextResponse.json({ error: "officerId required" }, { status: 400 });
  try {
    const makers = await db.user.findMany({
      where: { officerId },
      include: { projects: { select: { id: true, title: true, stepsDone: true, updatedAt: true, slug: true } } },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({
      makers: makers.map((m) => ({
        id: m.id,
        name: m.name,
        district: m.district,
        updatedAt: [m.updatedAt, ...m.projects.map((p) => p.updatedAt)].sort((a, b) => +b - +a)[0],
        projects: m.projects,
      })),
    });
  } catch (e) {
    return serverError(e);
  }
}

const Add = z.object({ officerId: z.string(), id: z.string().min(8), name: z.string().min(1).max(60), district: z.string().max(40), pin: z.string().regex(/^\d{4}$/) });

export async function POST(req: Request) {
  const p = await parseBody(req, Add);
  if (!p.ok) return p.res;
  try {
    const { officerId, id, name, district, pin } = p.data;
    await db.user.upsert({ where: { id: officerId }, create: { id: officerId, name: "Officer", role: "officer" }, update: {} });
    await db.user.create({ data: { id, name, district, role: "maker", officerId, pinHash: hashPin(pin) } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
