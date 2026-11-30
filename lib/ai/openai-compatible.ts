import { ProviderError, type ChatInput, type ChatResult, type ProviderName } from "./types";

/**
 * Minimal client for any OpenAI-compatible /chat/completions endpoint.
 * Used by both the Meta Model API and OpenAI providers.
 */
export async function chatCompletions(opts: {
  provider: ProviderName;
  baseUrl: string;
  apiKey: string;
  model: string;
  input: ChatInput;
  /** Reasoning models need a larger completion budget because hidden reasoning uses tokens too. */
  minCompletionTokens?: number;
  extraBody?: Record<string, unknown>;
}): Promise<ChatResult> {
  const { input } = opts;
  const started = Date.now();

  const messages: unknown[] = [{ role: "system", content: input.system }];
  input.messages.forEach((m, i) => {
    const isLastUser = i === input.messages.length - 1 && m.role === "user";
    if (isLastUser && input.images?.length) {
      messages.push({
        role: "user",
        content: [
          { type: "text", text: m.content },
          ...input.images.map((url) => ({ type: "image_url", image_url: { url } })),
        ],
      });
    } else {
      messages.push({ role: m.role, content: m.content });
    }
  });

  const body: Record<string, unknown> = {
    model: opts.model,
    messages,
    max_completion_tokens: Math.max(input.maxTokens ?? 1200, opts.minCompletionTokens ?? 0),
    ...opts.extraBody,
  };
  if (input.json) body.response_format = { type: "json_object" };
  if (input.temperature !== undefined && !opts.extraBody?.reasoning_effort) body.temperature = input.temperature;

  let res: Response;
  try {
    res = await fetch(`${opts.baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${opts.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: input.signal,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new ProviderError(`${opts.provider}: network error: ${msg}`, undefined, true);
  }

  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    const retryable = res.status === 429 || res.status >= 500;
    throw new ProviderError(`${opts.provider}: HTTP ${res.status} ${detail}`, res.status, retryable);
  }

  const data = (await res.json()) as {
    model?: string;
    choices?: { message?: { content?: string | null }; finish_reason?: string }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  const text = data.choices?.[0]?.message?.content ?? "";
  if (!text) {
    throw new ProviderError(`${opts.provider}: empty response (finish_reason=${data.choices?.[0]?.finish_reason})`, 200, false);
  }
  return {
    text,
    provider: opts.provider,
    model: data.model ?? opts.model,
    latencyMs: Date.now() - started,
    usage: { inputTokens: data.usage?.prompt_tokens, outputTokens: data.usage?.completion_tokens },
  };
}
