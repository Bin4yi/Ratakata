import type { ZodType } from "zod";
import { demoProvider } from "./demo";
import { geminiBackupProvider, geminiProvider } from "./gemini";
import { metaBackupProvider, metaProvider } from "./meta";
import { openaiProvider } from "./openai";
import { recordCall } from "./log";
import { ProviderError, type AIProvider, type CallMeta, type ChatResult, type Msg, type ProviderName } from "./types";

/**
 * The only entry point app code uses for AI. Order: gemini → gemini-backup → meta → openai → demo (configurable with
 * AI_PROVIDER_ORDER). Per call: timeout, one retry on 429/5xx with backoff, one "fix your JSON"
 * retry when zod validation fails, then the next provider. Demo fixtures are always last, so
 * the app never crashes because a key is missing or a provider is down.
 */
const PROVIDERS: Record<ProviderName, AIProvider> = {
  meta: metaProvider,
  "meta-backup": metaBackupProvider,
  openai: openaiProvider,
  gemini: geminiProvider,
  "gemini-backup": geminiBackupProvider,
  demo: demoProvider,
};

export function isDemoMode() {
  if (process.env.DEMO_MODE === "true") return true;
  return !geminiProvider.available() && !metaProvider.available() && !openaiProvider.available();
}

/** Gemini first (Google AI), then the Meta and OpenAI fallbacks; providers without a key are skipped. */
export const DEFAULT_ORDER = "gemini,gemini-backup,meta,meta-backup,openai";

export function providerOrder(): AIProvider[] {
  if (isDemoMode()) return [demoProvider];
  const names = (process.env.AI_PROVIDER_ORDER || DEFAULT_ORDER)
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is ProviderName => s in PROVIDERS && s !== "demo");
  const list = names.map((n) => PROVIDERS[n]).filter((p) => p.available());
  return [...list, demoProvider];
}

// 30 s default: the reasoning models answer long Sinhala/Tamil JSON in 5–20 s (measured, see DECISIONS.md).
const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 30000);

async function withTimeout(p: AIProvider, input: Parameters<AIProvider["chat"]>[0]): Promise<ChatResult> {
  // Test hook used to prove fallback works: AI_FORCE_FAIL=meta makes Meta fail on purpose.
  const forced = (process.env.AI_FORCE_FAIL || "").split(",").map((s) => s.trim());
  if (forced.includes(p.name)) throw new ProviderError(`${p.name}: forced failure (AI_FORCE_FAIL)`, 503, false);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), p.name === "demo" ? 60000 : TIMEOUT_MS);
  try {
    return await p.chat({ ...input, signal: ctrl.signal });
  } catch (e) {
    if (ctrl.signal.aborted) throw new ProviderError(`${p.name}: timeout after ${TIMEOUT_MS} ms`, 504, false);
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

async function chatWithRetry(p: AIProvider, input: Parameters<AIProvider["chat"]>[0]) {
  try {
    return await withTimeout(p, input);
  } catch (e) {
    if (e instanceof ProviderError && e.retryable) {
      await new Promise((r) => setTimeout(r, 800));
      return withTimeout(p, input);
    }
    throw e;
  }
}

/** Pull a JSON object out of a model reply (handles code fences and stray text). */
export function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("no JSON object found");
  return JSON.parse(raw.slice(start, end + 1));
}

export interface JsonTask<T> {
  task: string;
  promptVersion: string;
  system: string;
  messages: Msg[];
  images?: string[];
  schema: ZodType<T>;
  /** Deterministic fixture used by the demo provider (and as the last fallback). */
  demo: () => T | Promise<T>;
  maxTokens?: number;
  temperature?: number;
  reasoning?: "minimal" | "low" | "medium";
}

export async function runJson<T>(t: JsonTask<T>): Promise<{ data: T; meta: CallMeta }> {
  const attempts: CallMeta["attempts"] = [];
  const providers = providerOrder();

  for (const p of providers) {
    const started = Date.now();
    try {
      const input = {
        system: t.system,
        messages: t.messages,
        images: t.images,
        json: true,
        maxTokens: t.maxTokens,
        temperature: t.temperature,
        reasoning: t.reasoning,
        demo: t.demo,
      };
      let res = await chatWithRetry(p, input);
      let parsed = safeParse(t.schema, res.text);
      if (!parsed.ok) {
        // One "fix your JSON" retry on the same provider.
        res = await chatWithRetry(p, {
          ...input,
          messages: [
            ...t.messages,
            { role: "assistant", content: res.text },
            {
              role: "user",
              content: `Your JSON did not match the required schema (${parsed.error}). Return only the corrected JSON object.`,
            },
          ],
        });
        parsed = safeParse(t.schema, res.text);
      }
      if (!parsed.ok) throw new Error(`invalid JSON from ${p.name}: ${parsed.error}`);

      attempts.push({ provider: p.name, ok: true, latencyMs: Date.now() - started });
      const meta: CallMeta = {
        task: t.task,
        provider: res.provider,
        model: res.model,
        latencyMs: Date.now() - started,
        fellBack: attempts.length > 1 || (p.name === "demo" && !isDemoMode()),
        attempts,
        promptVersion: t.promptVersion,
      };
      recordCall(meta, res.usage);
      return { data: parsed.data, meta };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      attempts.push({ provider: p.name, ok: false, error: msg.slice(0, 200), latencyMs: Date.now() - started });
      console.warn(`[ai] ${t.task}: ${p.name} failed → next provider. ${msg.slice(0, 200)}`);
    }
  }
  // Unreachable in practice: the demo provider is always last and always validates.
  throw new Error(`All AI providers failed for ${t.task}`);
}

function safeParse<T>(schema: ZodType<T>, text: string): { ok: true; data: T } | { ok: false; error: string } {
  try {
    const obj = extractJson(text);
    const r = schema.safeParse(obj);
    if (r.success) return { ok: true, data: r.data };
    return { ok: false, error: r.error.issues.slice(0, 4).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "parse error" };
  }
}
