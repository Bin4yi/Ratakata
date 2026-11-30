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

/**
 * Backup provider: a second Meta model (default muse-spark-1.2) used when the primary model fails
 * or times out — keeps the app on the Meta API when the OpenAI account is unavailable.
 */
export const metaBackupProvider: AIProvider = {
  name: "meta-backup",
  available: () => Boolean(process.env.META_API_KEY) && process.env.META_FALLBACK_MODEL !== "none",
  model: () => process.env.META_FALLBACK_MODEL || "muse-spark-1.2",
  chat(input: ChatInput) {
    return chatCompletions({
      provider: "meta-backup",
      baseUrl: process.env.META_API_BASE_URL || process.env.META_BASE_URL || "https://api.meta.ai/v1",
      apiKey: process.env.META_API_KEY ?? "",
      model: metaBackupProvider.model(),
      input,
      minCompletionTokens: 4000,
      extraBody: { reasoning_effort: input.reasoning ?? "low" },
    });
  },
};
