import { NextResponse } from "next/server";
import { z } from "zod";
import { parseBody, serverError } from "@/lib/api";
import { db } from "@/lib/db";

/**
 * Offline outbox sync. The phone is the source of truth for the maker's own work; this mirrors it
 * to the server so co-op officers can see progress, the maker page works, and the approvals log
 * feeds the evaluation. Photos and poster images stay on the phone (data minimisation).
 */
const Op = z.discriminatedUnion("type", [
  z.object({ type: z.literal("user"), user: z.object({ id: z.string(), name: z.string().max(60), role: z.enum(["maker", "officer"]), district: z.string().max(40), locale: z.string().max(4), officerId: z.string().optional() }).passthrough() }),
  z.object({ type: z.literal("project"), project: z.object({ id: z.string(), userId: z.string(), slug: z.string().max(120), title: z.string().max(120), productKey: z.string(), hs: z.string() }).passthrough() }),
  z.object({
    type: z.literal("draft"),
    draft: z
      .object({
        id: z.string(),
        userId: z.string(),
        projectId: z.string().optional(),
        kind: z.string(),
        status: z.enum(["pending", "approved", "rejected"]),
        edited: z.boolean(),
        provider: z.string().optional(),
        createdAt: z.string(),
        decidedAt: z.string().optional(),
        history: z.array(z.object({ action: z.string(), at: z.string() })),
      })
      .passthrough(),
  }),
  z.object({ type: z.literal("deleteAll"), userId: z.string() }),
]);
const In = z.object({ ops: z.array(Op).max(200) });

async function ensureUser(id: string) {
  await db.user.upsert({ where: { id }, create: { id, name: "Guest", role: "maker" }, update: {} });
}

function computeSteps(p: Record<string, unknown>) {
  const checklist = (p.checklist ?? {}) as Record<string, boolean>;
  let n = 1;
  if (["quality", "packaging", "labelling", "registration", "pricing", "shipping", "payment"].every((s) => checklist[s])) n++;
  if (p.listingStatus === "approved") n++;
  if (p.priceSaved && p.replyApproved) n++;
  return n;
}

export async function POST(req: Request) {
  const p = await parseBody(req, In);
  if (!p.ok) return p.res;
  try {
    for (const op of p.data.ops) {
      if (op.type === "user") {
        const { id, name, role, district, locale, officerId } = op.user;
        await db.user.upsert({ where: { id }, create: { id, name, role, district, locale, officerId }, update: { name, role, district, locale, officerId } });
      } else if (op.type === "project") {
        const pr = op.project as Record<string, unknown> & { id: string; userId: string; slug: string; title: string; productKey: string; hs: string };
        await ensureUser(pr.userId);
        const data = JSON.stringify({ ...pr, photo: undefined });
        const steps = computeSteps(pr);
        await db.project.upsert({
          where: { id: pr.id },
          create: { id: pr.id, userId: pr.userId, slug: pr.slug, title: pr.title, productKey: pr.productKey, hsCode: pr.hs, data, stepsDone: steps },
          update: { slug: pr.slug, title: pr.title, data, stepsDone: steps },
        });
      } else if (op.type === "draft") {
        const d = op.draft as typeof op.draft & { text?: string; title?: string; data?: unknown };
        await ensureUser(d.userId);
        const projectId = d.projectId && (await db.project.findUnique({ where: { id: d.projectId }, select: { id: true } })) ? d.projectId : null;
        const content = JSON.stringify({ title: d.title, text: d.text, data: d.data });
        await db.draft.upsert({
          where: { id: d.id },
          create: {
            id: d.id,
            userId: d.userId,
            projectId,
            kind: d.kind,
            content,
            status: d.status,
            editedBeforeApproval: d.edited,
            provider: d.provider,
            createdAt: new Date(d.createdAt),
            decidedAt: d.decidedAt ? new Date(d.decidedAt) : null,
          },
          update: { content, status: d.status, editedBeforeApproval: d.edited, decidedAt: d.decidedAt ? new Date(d.decidedAt) : null },
        });
        const existing = await db.approvalEvent.count({ where: { draftId: d.id } });
        for (const h of d.history.slice(existing)) await db.approvalEvent.create({ data: { draftId: d.id, action: h.action, at: new Date(h.at) } });
      } else if (op.type === "deleteAll") {
        await db.user.deleteMany({ where: { id: op.userId } });
      }
    }
    return NextResponse.json({ ok: true, applied: p.data.ops.length });
  } catch (e) {
    return serverError(e);
  }
}
