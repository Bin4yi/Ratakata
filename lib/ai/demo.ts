import type { AIProvider, ChatInput } from "./types";

/**
 * Demo provider: returns realistic fixtures (data/demo + deterministic helpers) with a
 * 600–1200 ms fake delay so stage demos feel real. Used when DEMO_MODE=true, when no keys
 * are set, and as the last link in the fallback chain.
 */
export function demoDelay() {
  if (process.env.NODE_ENV === "test" || process.env.DEMO_NO_DELAY === "true") return Promise.resolve();
  const ms = 600 + Math.floor(Math.random() * 600);
  return new Promise((r) => setTimeout(r, ms));
}

export const demoProvider: AIProvider = {
  name: "demo",
  available: () => true,
  model: () => "fixtures-v1",
  async chat(input: ChatInput) {
    const started = Date.now();
    await demoDelay();
    const out = input.demo ? await input.demo() : { note: "demo" };
    return {
      text: typeof out === "string" ? out : JSON.stringify(out),
      provider: "demo",
      model: "fixtures-v1",
      latencyMs: Date.now() - started,
    };
  },
};
