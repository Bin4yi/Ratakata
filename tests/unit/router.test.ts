import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { extractJson, isDemoMode, providerOrder, runJson } from "@/lib/ai/router";

const schema = z.object({ answer: z.string() });
const task = (demo = { answer: "from-demo" }) => ({ task: "t", promptVersion: "v1", system: "s", messages: [{ role: "user" as const, content: "q" }], schema, demo: () => demo });

function reply(content: string, status = 200) {
  return new Response(JSON.stringify({ model: "m", choices: [{ message: { content } }], usage: { prompt_tokens: 1, completion_tokens: 1 } }), { status });
}

describe("router", () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
    vi.restoreAllMocks();
  });

  it("uses only the demo provider in Demo Mode (no network)", async () => {
    const f = vi.spyOn(globalThis, "fetch");
    expect(isDemoMode()).toBe(true);
    const r = await runJson(task());
    expect(r.data.answer).toBe("from-demo");
    expect(r.meta.provider).toBe("demo");
    expect(f).not.toHaveBeenCalled();
  });

  describe("with (fake) keys and mocked fetch", () => {
    beforeEach(() => {
      process.env.DEMO_MODE = "false";
      process.env.META_API_KEY = "test-meta";
      process.env.OPENAI_API_KEY = "test-openai";
      process.env.AI_PROVIDER_ORDER = "meta,openai";
      process.env.META_FALLBACK_MODEL = "none";
    });

    it("orders providers meta → openai → demo", () => {
      expect(providerOrder().map((p) => p.name)).toEqual(["meta", "openai", "demo"]);
    });

    it("falls back to OpenAI when Meta returns 5xx twice", async () => {
      const f = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => (String(url).includes("meta.ai") ? reply("boom", 503) : reply('{"answer":"from-openai"}')));
      const r = await runJson(task());
      expect(r.data.answer).toBe("from-openai");
      expect(r.meta.provider).toBe("openai");
      expect(r.meta.fellBack).toBe(true);
      expect(f.mock.calls.filter(([u]) => String(u).includes("meta.ai")).length).toBe(2); // one retry
    }, 10000);

    it("AI_FORCE_FAIL=meta switches to OpenAI without calling Meta", async () => {
      process.env.AI_FORCE_FAIL = "meta";
      const f = vi.spyOn(globalThis, "fetch").mockImplementation(async () => reply('{"answer":"ok"}'));
      const r = await runJson(task());
      expect(r.meta.provider).toBe("openai");
      expect(f.mock.calls.every(([u]) => !String(u).includes("meta.ai"))).toBe(true);
    });

    it("asks the same provider to fix invalid JSON once", async () => {
      let n = 0;
      vi.spyOn(globalThis, "fetch").mockImplementation(async () => (n++ === 0 ? reply('{"wrong": 1}') : reply('{"answer":"fixed"}')));
      const r = await runJson(task());
      expect(r.data.answer).toBe("fixed");
      expect(r.meta.provider).toBe("meta");
    });

    it("ends with demo fixtures when every provider fails", async () => {
      vi.spyOn(globalThis, "fetch").mockImplementation(async () => reply("nope", 400));
      const r = await runJson(task({ answer: "safety-net" }));
      expect(r.meta.provider).toBe("demo");
      expect(r.data.answer).toBe("safety-net");
    });
  });

  it("default order puts the Meta backup model before OpenAI", () => {
    process.env.DEMO_MODE = "false";
    process.env.META_API_KEY = "k";
    process.env.OPENAI_API_KEY = "k";
    delete process.env.AI_PROVIDER_ORDER;
    delete process.env.META_FALLBACK_MODEL;
    expect(providerOrder().map((p) => p.name)).toEqual(["meta", "meta-backup", "openai", "demo"]);
  });

  it("extractJson handles code fences and stray text", () => {
    expect(extractJson('Sure!\n```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(extractJson('x {"b":2} y')).toEqual({ b: 2 });
    expect(() => extractJson("no json")).toThrow();
  });
});
