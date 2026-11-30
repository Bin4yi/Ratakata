import { chatCompletions } from "./openai-compatible";
import type { AIProvider, ChatInput } from "./types";

/**
 * Fallback provider: OpenAI. The default model was chosen on first run from GET /v1/models as
 * the cheapest current model with image input and JSON output (see DECISIONS.md).
 */
const DEFAULT_MODEL = "gpt-5-nano";

export const openaiProvider: AIProvider = {
  name: "openai",
  available: () => Boolean(process.env.OPENAI_API_KEY),
  model: () => process.env.OPENAI_TEXT_MODEL || DEFAULT_MODEL,
  chat(input: ChatInput) {
    const model = openaiProvider.model();
    const isReasoning = /^(gpt-5|o\d)/.test(model);
    return chatCompletions({
      provider: "openai",
      baseUrl: "https://api.openai.com/v1",
      apiKey: process.env.OPENAI_API_KEY ?? "",
      model,
      input,
      minCompletionTokens: isReasoning ? 3000 : 0,
      extraBody: isReasoning ? { reasoning_effort: "minimal" } : undefined,
    });
  },
};
