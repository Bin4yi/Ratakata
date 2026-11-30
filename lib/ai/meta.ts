import { chatCompletions } from "./openai-compatible";
import type { AIProvider, ChatInput } from "./types";

/**
 * Primary provider: Meta Model API (OpenAI-compatible Chat Completions).
 * Tested on first run: POST {base}/chat/completions works with JSON mode and base64 image
 * input. Remote image URLs are refused by the API, so we always send data URLs.
 * The model reasons before answering, so we reserve a larger completion budget.
 */
export const metaProvider: AIProvider = {
  name: "meta",
  available: () => Boolean(process.env.META_API_KEY),
  model: () => process.env.META_MODEL || "muse-spark-1.3",
  chat(input: ChatInput) {
    return chatCompletions({
      provider: "meta",
      baseUrl: process.env.META_API_BASE_URL || process.env.META_BASE_URL || "https://api.meta.ai/v1",
      apiKey: process.env.META_API_KEY ?? "",
      model: metaProvider.model(),
      input,
      minCompletionTokens: 4000,
      extraBody: { reasoning_effort: input.reasoning ?? process.env.META_REASONING_EFFORT ?? "low" },
    });
  },
};
