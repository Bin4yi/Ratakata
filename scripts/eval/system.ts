/**
 * System metrics from the database logs: latency p50/p95 per AI task, provider share and fallback
 * rate (AiCallLog), and the share of drafts approved without edits (Draft table).
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { percentile, saveResult } from "./common";

export async function runSystemEval() {
  const db = new PrismaClient();
  try {
    const calls = await db.aiCallLog.findMany();
    const tasks = [...new Set(calls.map((c) => c.task))].sort();
    const latency = tasks.map((t) => {
      const xs = calls.filter((c) => c.task === t && c.provider !== "demo").map((c) => c.latencyMs);
      return { task: t, n: xs.length, p50ms: percentile(xs, 50), p95ms: percentile(xs, 95) };
    });
    const live = calls.filter((c) => c.provider !== "demo" || c.fellBack);
    const providerShare = Object.fromEntries([...new Set(calls.map((c) => c.provider))].map((p) => [p, calls.filter((c) => c.provider === p).length]));
    const fallbackRatePct = Math.round((live.filter((c) => c.fellBack).length / Math.max(live.length, 1)) * 1000) / 10;
    const drafts = await db.draft.findMany({ where: { status: "approved" } });
    const approvedWithoutEditsPct = Math.round((drafts.filter((d) => !d.editedBeforeApproval).length / Math.max(drafts.length, 1)) * 1000) / 10;
    const byKind = Object.fromEntries([...new Set(drafts.map((d) => d.kind))].map((k) => [k, drafts.filter((d) => d.kind === k).length]));
    const result = { totalCalls: calls.length, latency, providerShare, fallbackRatePct, approvedDrafts: drafts.length, approvedByKind: byKind, approvedWithoutEditsPct };
    saveResult("system", result);
    console.log("System:", result);
    return result;
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1]?.includes("system")) runSystemEval();
