import type { CallMeta, ProviderName, Usage } from "./types";

/**
 * Records every AI call: an in-memory ring buffer (for /api/health) and the AiCallLog table
 * (for the system evaluation: latency p50/p95 and fallback rate). Logging never breaks a request.
 */
type Entry = CallMeta & { at: string; usage?: Usage };

const g = globalThis as unknown as { __aiLog?: Entry[]; __providerStatus?: Partial<Record<ProviderName, { ok: boolean; at: string; error?: string }>> };
g.__aiLog ??= [];
g.__providerStatus ??= {};

export function recordCall(meta: CallMeta, usage?: Usage) {
  const at = new Date().toISOString();
  g.__aiLog!.push({ ...meta, at, usage });
  if (g.__aiLog!.length > 200) g.__aiLog!.shift();
  for (const a of meta.attempts) g.__providerStatus![a.provider] = { ok: a.ok, at, error: a.error?.replace(/Bearer\s+\S+/g, "Bearer ***") };

  if (process.env.NODE_ENV === "test") return;
  import("../db")
    .then(({ db }) =>
      db.aiCallLog.create({
        data: {
          task: meta.task,
          provider: meta.provider,
          model: meta.model,
          latencyMs: meta.latencyMs,
          fellBack: meta.fellBack,
          attempts: JSON.stringify(meta.attempts),
          inputTokens: usage?.inputTokens ?? null,
          outputTokens: usage?.outputTokens ?? null,
          promptVersion: meta.promptVersion,
        },
      }),
    )
    .catch(() => {
      /* DB not ready (e.g. first boot) — the in-memory log still has it. */
    });
}

export function recentCalls() {
  return g.__aiLog!.slice(-50);
}

export function providerStatus() {
  return g.__providerStatus!;
}
