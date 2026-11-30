import type { AIProvider } from "./types";

/**
 * Gemini provider stub (same interface as meta.ts and openai.ts).
 * To add Gemini: implement chat() with the Gemini API, or reuse chatCompletions() from
 * ./openai-compatible.ts with baseUrl https://generativelanguage.googleapis.com/v1beta/openai,
 * set GEMINI_API_KEY, and add "gemini" to AI_PROVIDER_ORDER. The router already knows the name.
 */
export const geminiProvider: AIProvider = {
  name: "gemini",
  available: () => false,
  model: () => process.env.GEMINI_MODEL || "gemini",
  async chat() {
    throw new Error("Gemini provider is not implemented yet");
  },
};
