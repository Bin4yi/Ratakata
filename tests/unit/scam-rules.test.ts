import { describe, expect, it } from "vitest";
import kamala from "@/data/demo/kamala.json";
import { checkRules, maxRisk, riskFromScore } from "@/lib/scam-rules";

describe("scam rules", () => {
  it("flags the Kamala demo scam as high risk with several reasons", () => {
    const r = checkRules(kamala.buyerMessages.scam);
    expect(r.risk).toBe("high");
    expect(r.matched.map((m) => m.id)).toEqual(expect.arrayContaining(["overpayment", "shipping_agent", "off_platform", "cheque", "urgency"]));
  });

  it("keeps a normal buyer question low risk", () => {
    expect(checkRules(kamala.buyerMessages.genuine).risk).toBe("low");
  });

  it("detects gift cards and code requests", () => {
    expect(checkRules("Please pay with an Amazon gift card").risk).toBe("high");
    expect(checkRules("Send me the OTP you received so I can confirm").risk).toBe("high");
  });

  it("urgency alone is not enough for medium", () => {
    expect(checkRules("I need it urgently for my sister's birthday, can you ship this week?").risk).toBe("low");
  });

  it("every rule has reasons in all three languages", () => {
    const r = checkRules(kamala.buyerMessages.scam);
    for (const m of r.matched) for (const l of ["en", "si", "ta"] as const) expect(m.reason[l].length).toBeGreaterThan(10);
  });

  it("risk helpers", () => {
    expect(riskFromScore(0)).toBe("low");
    expect(riskFromScore(2)).toBe("medium");
    expect(riskFromScore(3)).toBe("high");
    expect(maxRisk("low", "high")).toBe("high");
    expect(maxRisk("medium", "low")).toBe("medium");
  });
});
