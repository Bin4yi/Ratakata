/**
 * OpenAI Images pricing (per 1M tokens, Standard processing), from
 * https://developers.openai.com/api/docs/pricing (read 2026-11-30).
 * GPT Image 2.6 and 2.5 have the same token prices. Cost is always computed from the `usage`
 * returned by the API; the per-image estimates below are only used before the first real call.
 */
export const PRICES: Record<string, { textIn: number; imageIn: number; imageOut: number }> = {
  "gpt-image-2.6-sunburst": { textIn: 5, imageIn: 8, imageOut: 30 },
  "gpt-image-2.6-flare": { textIn: 5, imageIn: 8, imageOut: 30 },
  "gpt-image-2.5-sunburst": { textIn: 5, imageIn: 8, imageOut: 30 },
};

export interface ImageUsage {
  input_tokens?: number;
  output_tokens?: number;
  input_tokens_details?: { image_tokens?: number; text_tokens?: number };
  output_tokens_details?: { image_tokens?: number; text_tokens?: number };
}

export function costFromUsage(model: string, u: ImageUsage): number {
  const p = PRICES[model] ?? PRICES["gpt-image-2.6-sunburst"];
  const imgIn = u.input_tokens_details?.image_tokens ?? 0;
  const txtIn = u.input_tokens_details?.text_tokens ?? Math.max(0, (u.input_tokens ?? 0) - imgIn);
  const out = u.output_tokens ?? 0;
  return (txtIn * p.textIn + imgIn * p.imageIn + out * p.imageOut) / 1e6;
}

/**
 * Conservative starting estimates of output tokens per image (before any real call).
 * 1024² ≈ $0.025–0.035 per the brief; low quality on 2.6 can use up to 4× the tokens of 2.5,
 * so "low" is NOT assumed to be cheap. Replaced by measured values after the first image.
 */
export const EST_OUTPUT_TOKENS: Record<string, number> = {
  "1024x1024:low": 1100,
  "1024x1024:medium": 2000,
  "1536x1024:low": 1650,
  "1536x1024:medium": 3000,
};
export const EST_TEXT_IN = 350;
export const EST_REF_IMAGE_IN = 1100; // reference image tokens for the edits endpoint

/** Fallback published per-image prices if a response has no usage (size:quality → USD). */
export const PER_IMAGE_FALLBACK: Record<string, number> = {
  "1024x1024:low": 0.035,
  "1024x1024:medium": 0.06,
  "1536x1024:low": 0.05,
  "1536x1024:medium": 0.09,
};
