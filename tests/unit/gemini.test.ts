import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { DEFAULT_ORDER, isDemoMode, providerOrder, runJson } from "@/lib/ai/router";
import { geminiBody } from "@/lib/ai/gemini";
import { canEmbedFor, embed, EMBED_MODEL } from "@/lib/ai/embeddings";

// All network calls are mocked: tests never call a paid API.
const schema = z.object({ answer: z.string() });
const task = () => ({ task: "t", promptVersion: "v1", system: "sys", messages: [{ role: "user" as const, content: "q" }], schema, demo: () => ({ answer: "from-demo" }) });

const geminiReply = (text: string, status = 200) =>
  new Response(JSON.stringify({ modelVersion: "gemini-x", candidates: [{ content: { parts: [{ text: "thinking…", thought: true }, { text }] }, finishReason: "STOP" }], usageMetadata: { promptTokenCount: 3, candidatesTokenCount: 2 } }), { status });
const openaiReply = (content: string) => new Response(JSON.stringify({ model: "m", choices: [{ message: { content } }] }), { status: 200 });

describe("Gemini provider", () => {
  const env = { ...process.env };
  beforeEach(() => {
    process.env.DEMO_MODE = "false";
    process.env.GEMINI_API_KEY = "test-gemini";
    delete process.env.AI_PROVIDER_ORDER;
  });
  afterEach(() => {
    process.env = { ...env };
    vi.restoreAllMocks();
  });

  it("is first in the default order, with its backup model second", () => {
    expect(DEFAULT_ORDER.startsWith("gemini,gemini-backup")).toBe(true);
    expect(isDemoMode()).toBe(false);
    expect(providerOrder().map((p) => p.name)).toEqual(["gemini", "gemini-backup", "demo"]);
  });

  it("calls generateContent with the key in a header and returns the answer (thoughts dropped)", async () => {
    const f = vi.spyOn(globalThis, "fetch").mockImplementation(async () => geminiReply('{"answer":"from-gemini"}'));
    const r = await runJson(task());
    expect(r.data.answer).toBe("from-gemini");
    expect(r.meta.provider).toBe("gemini");
    const [url, init] = f.mock.calls[0];
    expect(String(url)).toMatch(/generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-3\.8-flash:generateContent$/);
    expect(String(url)).not.toContain("key=");
    expect((init!.headers as Record<string, string>)["x-goog-api-key"]).toBe("test-gemini");
  });

  it("falls back to the backup Gemini model, then to other providers", async () => {
    process.env.OPENAI_API_KEY = "test-openai";
    process.env.AI_PROVIDER_ORDER = "gemini,gemini-backup,openai";
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const u = String(url);
      if (u.includes("gemini-3.8-flash")) return geminiReply("x", 503);
      if (u.includes("gemini-3.5-flash")) return geminiReply("x", 400);
      return openaiReply('{"answer":"from-openai"}');
    });
    const r = await runJson(task());
    expect(r.meta.provider).toBe("openai");
    expect(r.meta.attempts.map((a) => a.provider)).toEqual(["gemini", "gemini-backup", "openai"]);
  }, 10000);

  it("sends JSON mode, the system prompt and images inline", () => {
    const body = geminiBody({ system: "sys", messages: [{ role: "user", content: "look" }], images: ["data:image/jpeg;base64,QUJD"], json: true, maxTokens: 100 });
    expect(body.systemInstruction.parts[0].text).toBe("sys");
    expect(body.generationConfig.responseMimeType).toBe("application/json");
    expect(body.contents[0].role).toBe("user");
    expect(body.contents[0].parts[1]).toEqual({ inlineData: { mimeType: "image/jpeg", data: "QUJD" } });
  });

  it("maps assistant turns to the model role", () => {
    const body = geminiBody({ system: "s", messages: [{ role: "user", content: "a" }, { role: "assistant", content: "b" }, { role: "user", content: "c" }] });
    expect(body.contents.map((c) => c.role)).toEqual(["user", "model", "user"]);
  });
});

describe("Gemini embeddings (RAG)", () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
    vi.restoreAllMocks();
  });

  it("uses gemini-embedding-001 with a retrieval task type", async () => {
    process.env.GEMINI_API_KEY = "test-gemini";
    expect(EMBED_MODEL()).toBe("gemini:gemini-embedding-001");
    const f = vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response(JSON.stringify({ embeddings: [{ values: [1, 0] }, { values: [0, 1] }] })));
    const v = await embed(["a", "b"], "RETRIEVAL_QUERY");
    expect(v).toEqual([[1, 0], [0, 1]]);
    const [url, init] = f.mock.calls[0];
    expect(String(url)).toContain("gemini-embedding-001:batchEmbedContents");
    expect(JSON.parse(String(init!.body)).requests[0].taskType).toBe("RETRIEVAL_QUERY");
  });

  it("only embeds queries with the model that built the index", () => {
    process.env.GEMINI_API_KEY = "k";
    delete process.env.OPENAI_API_KEY;
    expect(canEmbedFor("gemini:gemini-embedding-001")).toBe(true);
    expect(canEmbedFor("text-embedding-3-small")).toBe(false);
    expect(canEmbedFor(null)).toBe(false);
  });
});
