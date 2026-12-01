import { ProviderError, type AIProvider, type ChatInput, type ChatResult, type ProviderName } from "./types";

/**
 * Primary provider: Google Gemini API (native REST, models/{model}:generateContent).
 * - System prompt → systemInstruction; chat turns → contents (assistant = "model").
 * - Images (data URLs) are sent inline with the last user turn, so photo analysis works.
 * - JSON tasks use responseMimeType "application/json"; the router still validates with zod.
 * - GEMINI_THINKING_LEVEL (optional) is passed as thinkingConfig.thinkingLevel; when unset the
 *   model's default thinking is used.
 * Model ids are configurable: GEMINI_MODEL (default gemini-3.8-flash) and GEMINI_FALLBACK_MODEL
 * (default gemini-3.5-flash, "none" to disable). Keys are only read on the server.
 */
export const GEMINI_BASE = () => (process.env.GEMINI_API_BASE_URL || "https://generativelanguage.googleapis.com/v1beta").replace(/\/$/, "");

function parseDataUrl(url: string) {
  const m = url.match(/^data:([^;,]+);base64,(.*)$/);
  if (!m) throw new ProviderError("gemini: images must be base64 data URLs", 400, false);
  return { mimeType: m[1], data: m[2] };
}

export function geminiBody(input: ChatInput) {
  const contents = input.messages.map((m, i) => {
    const parts: Record<string, unknown>[] = [{ text: m.content }];
    const isLastUser = i === input.messages.length - 1 && m.role === "user";
    if (isLastUser && input.images?.length) {
      for (const url of input.images) parts.push({ inlineData: parseDataUrl(url) });
    }
    return { role: m.role === "assistant" ? "model" : "user", parts };
  });
  const generationConfig: Record<string, unknown> = {
    // Thinking tokens share this budget, so keep a generous floor (same reason as the Meta provider).
    maxOutputTokens: Math.max(input.maxTokens ?? 1200, 8192),
  };
  if (input.json) generationConfig.responseMimeType = "application/json";
  if (input.temperature !== undefined) generationConfig.temperature = input.temperature;
  const level = process.env.GEMINI_THINKING_LEVEL;
  if (level) generationConfig.thinkingConfig = { thinkingLevel: level };
  return {
    systemInstruction: { parts: [{ text: input.system }] },
    contents,
    generationConfig,
  };
}

export async function geminiGenerate(provider: ProviderName, model: string, input: ChatInput): Promise<ChatResult> {
  const started = Date.now();
  let res: Response;
  try {
    res = await fetch(`${GEMINI_BASE()}/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": process.env.GEMINI_API_KEY ?? "", "Content-Type": "application/json" },
      body: JSON.stringify(geminiBody(input)),
      signal: input.signal,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new ProviderError(`${provider}: network error: ${msg}`, undefined, true);
  }
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    const retryable = res.status === 429 || res.status >= 500;
    throw new ProviderError(`${provider}: HTTP ${res.status} ${detail}`, res.status, retryable);
  }
  const data = (await res.json()) as {
    modelVersion?: string;
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
    promptFeedback?: { blockReason?: string };
    usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
  };
  const cand = data.candidates?.[0];
  const text = (cand?.content?.parts ?? [])
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text)
    .join("");
  if (!text) {
    const why = data.promptFeedback?.blockReason ? `blocked: ${data.promptFeedback.blockReason}` : `finishReason=${cand?.finishReason}`;
    throw new ProviderError(`${provider}: empty response (${why})`, 200, false);
  }
  return {
    text,
    provider,
    model: data.modelVersion ?? model,
    latencyMs: Date.now() - started,
    usage: {
      inputTokens: data.usageMetadata?.promptTokenCount,
      outputTokens: (data.usageMetadata?.candidatesTokenCount ?? 0) + (data.usageMetadata?.thoughtsTokenCount ?? 0) || undefined,
    },
  };
}

export const geminiProvider: AIProvider = {
  name: "gemini",
  available: () => Boolean(process.env.GEMINI_API_KEY),
  model: () => process.env.GEMINI_MODEL || "gemini-3.8-flash",
  chat: (input) => geminiGenerate("gemini", geminiProvider.model(), input),
};

/** Second Gemini model, used when the primary model fails or times out. */
export const geminiBackupProvider: AIProvider = {
  name: "gemini-backup",
  available: () => Boolean(process.env.GEMINI_API_KEY) && process.env.GEMINI_FALLBACK_MODEL !== "none",
  model: () => process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash",
  chat: (input) => geminiGenerate("gemini-backup", geminiBackupProvider.model(), input),
};
