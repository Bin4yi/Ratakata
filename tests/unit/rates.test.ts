import { describe, expect, it } from "vitest";
import { fallbackRate, parseRate } from "@/lib/server/rates";

describe("daily exchange rate", () => {
  it("parses the ExchangeRate-API response", () => {
    const r = parseRate({ result: "success", rates: { USD: 1, LKR: 332.881154 }, time_last_update_utc: "Tue, 01 Dec 2026 00:02:31 +0000" });
    expect(r).toMatchObject({ lkrPerUsd: 332.88, date: "2026-12-01", auto: true, source: "Rates By Exchange Rate API" });
  });
  it("rejects errors and impossible values", () => {
    expect(parseRate({ result: "error" })).toBeNull();
    expect(parseRate({ result: "success", rates: { LKR: 3 } })).toBeNull();
    expect(parseRate(null)).toBeNull();
  });
  it("falls back to the fixed rate", () => {
    expect(fallbackRate()).toMatchObject({ auto: false });
    expect(fallbackRate().lkrPerUsd).toBeGreaterThan(0);
  });
});
