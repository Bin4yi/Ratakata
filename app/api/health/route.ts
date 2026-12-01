import { NextResponse } from "next/server";
import { isDemoMode, providerOrder } from "@/lib/ai/router";
import { geminiBackupProvider, geminiProvider } from "@/lib/ai/gemini";
import { metaProvider } from "@/lib/ai/meta";
import { openaiProvider } from "@/lib/ai/openai";
import { providerStatus, recentCalls } from "@/lib/ai/log";
import { loadIndex } from "@/lib/data/knowledge";
import { trendForHs } from "@/lib/data/trends";

/** Provider status for judges and uptime checks. Never exposes keys. */
export async function GET() {
  const status = providerStatus();
  const calls = recentCalls();
  const idx = loadIndex();
  return NextResponse.json({
    ok: true,
    demoMode: isDemoMode(),
    order: providerOrder().map((p) => p.name),
    providers: {
      gemini: { keyPresent: geminiProvider.available(), model: geminiProvider.model(), backupModel: geminiBackupProvider.model(), last: status.gemini ?? null },
      meta: { keyPresent: metaProvider.available(), model: metaProvider.model(), last: status.meta ?? null },
      openai: { keyPresent: openaiProvider.available(), model: openaiProvider.model(), last: status.openai ?? null },
    },
    knowledge: { chunks: idx.chunks.length, embeddings: idx.model },
    trends: { sample: trendForHs("420222").sample },
    recent: calls.slice(-10).map((c) => ({ task: c.task, provider: c.provider, latencyMs: c.latencyMs, fellBack: c.fellBack, at: c.at })),
  });
}
