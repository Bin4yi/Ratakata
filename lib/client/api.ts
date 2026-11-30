"use client";

import type { CallMeta } from "@/lib/ai/types";
import { getState, logAi, setState } from "./store";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

/** POST JSON to our API. Records the AI provider info for the debug drawer. */
export async function postJson<T>(url: string, body: unknown, opts: { signal?: AbortSignal } = {}): Promise<T & { meta?: CallMeta }> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: opts.signal,
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      msg = ((await res.json()) as { error?: string }).error ?? msg;
    } catch {}
    throw new ApiError(msg, res.status);
  }
  const data = (await res.json()) as T & { meta?: CallMeta };
  if (data.meta) logAi(data.meta);
  return data;
}

/** Push queued changes to the server. Safe to call often; does nothing offline. */
let flushing = false;
export async function flushOutbox() {
  if (flushing || typeof navigator === "undefined" || !navigator.onLine) return;
  const ops = getState().outbox;
  if (!ops.length) return;
  flushing = true;
  try {
    const res = await fetch("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ops }) });
    if (res.ok) {
      // Remove only what we sent; new ops may have arrived meanwhile.
      setState((s) => ({ ...s, outbox: s.outbox.filter((o) => !ops.includes(o)) }));
    }
  } catch {
    /* stay queued */
  } finally {
    flushing = false;
  }
}
