import { describe, expect, it } from "vitest";
import { calculatePrice, LIST_UPLIFT, type PriceInput } from "@/lib/pricing";

const base: PriceInput = { materialsLkr: 150, hours: 3, hourlyRateLkr: 300, packagingLkr: 120, shippingLkr: 0, platformFeePct: 6.5, paymentFeePct: 4, marginPct: 30, lkrPerUsd: 300 };

describe("calculatePrice", () => {
  it("adds labour, materials, packaging and shipping into the full cost", () => {
    const r = calculatePrice(base);
    expect(r.labourLkr).toBe(900);
    expect(r.fullCostLkr).toBe(150 + 900 + 120);
  });

  it("grosses up for fees so the maker keeps cost + margin", () => {
    const r = calculatePrice(base);
    const keep = 1 - 0.105;
    const exact = (1170 * 1.3) / keep / 300; // 5.6648…
    expect(r.fairUsd).toBe(Math.round(exact * 2) / 2);
    // After fees the maker gets at least the cost.
    expect(r.takeHomeLkr).toBeGreaterThanOrEqual(1170);
  });

  it("list price is fair price + uplift, rounded to 0.5", () => {
    const r = calculatePrice(base);
    expect(r.listUsd).toBe(Math.round(r.fairUsd * (1 + LIST_UPLIFT) * 2) / 2);
    expect(r.listUsd).toBeGreaterThan(r.fairUsd);
  });

  it("break-even ignores margin", () => {
    const r = calculatePrice({ ...base, marginPct: 0 });
    expect(r.breakEvenUsd).toBeCloseTo(1170 / 0.895 / 300, 2);
  });

  it("a weaker rupee lowers the USD price", () => {
    expect(calculatePrice({ ...base, lkrPerUsd: 400 }).fairUsd).toBeLessThan(calculatePrice(base).fairUsd);
  });

  it("rejects bad input instead of returning nonsense", () => {
    expect(calculatePrice({ ...base, lkrPerUsd: 0 })).toMatchObject({ valid: false, error: "bad_rate" });
    expect(calculatePrice({ ...base, hours: -1 })).toMatchObject({ valid: false, error: "negative" });
    expect(calculatePrice({ ...base, platformFeePct: 60, paymentFeePct: 40 })).toMatchObject({ valid: false, error: "fees_too_high" });
    expect(calculatePrice({ ...base, materialsLkr: Number.NaN })).toMatchObject({ valid: false });
  });

  it("zero cost gives a zero price", () => {
    const r = calculatePrice({ ...base, materialsLkr: 0, hours: 0, packagingLkr: 0 });
    expect(r.fairUsd).toBe(0);
    expect(r.valid).toBe(true);
  });
});
