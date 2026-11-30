import { describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import si from "@/messages/si.json";
import ta from "@/messages/ta.json";
import { allHsCodes, HS_PRODUCTS, toMaterialTags } from "@/lib/data/hs-codes";
import { growth, trendForKey } from "@/lib/data/trends";
import { seasonsFor } from "@/lib/data/seasons";
import { checkAll } from "@/lib/contrast";

function keys(o: object, p = ""): string[] {
  return Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
}

describe("i18n", () => {
  it("si and ta have exactly the same keys as en", () => {
    const e = keys(en).sort();
    expect(keys(si).sort()).toEqual(e);
    expect(keys(ta).sort()).toEqual(e);
  });
  it("no empty strings", () => {
    for (const m of [en, si, ta]) for (const k of keys(m)) expect(k.split(".").reduce((o: Record<string, unknown>, x) => o[x] as Record<string, unknown>, m as Record<string, unknown>)).not.toBe("");
  });
});

describe("HS codes", () => {
  it("has 40–60 curated products with unique keys and 6-digit codes", () => {
    expect(HS_PRODUCTS.length).toBeGreaterThanOrEqual(40);
    expect(HS_PRODUCTS.length).toBeLessThanOrEqual(60);
    expect(new Set(HS_PRODUCTS.map((p) => p.key)).size).toBe(HS_PRODUCTS.length);
    for (const c of allHsCodes()) expect(c).toMatch(/^\d{6}$/);
  });
  it("every product has names in 3 languages and sane ranges", () => {
    for (const p of HS_PRODUCTS) {
      expect(p.names.si && p.names.ta && p.names.en).toBeTruthy();
      expect(p.costLkr[0]).toBeLessThanOrEqual(p.costLkr[1]);
      expect(p.priceUsd[0]).toBeLessThanOrEqual(p.priceUsd[1]);
    }
  });
  it("maps material words in any language to tags", () => {
    expect(toMaterialTags(["Coconut husks", "පරණ සාරි", "தேங்காய் ஓடுகள்"])).toEqual(expect.arrayContaining(["coconut_husk", "old_sari", "coconut_shell"]));
  });
});

describe("trends + seasons", () => {
  it("growth()", () => {
    expect(growth([100, 120, 150])).toBe(50);
    expect(growth([0, 100, 90])).toBe(-10);
    expect(growth([0, 0])).toBeNull();
  });
  it("reads the real Comtrade snapshot (not sample data)", () => {
    const t = trendForKey("sari_tote")!;
    expect(t.sample).toBe(false);
    expect(t.years).toEqual([2020, 2021, 2022, 2023, 2024]);
    expect(t.topBuyers.length).toBeGreaterThan(0);
  });
  it("seasons for a buyer country, filtered by product type", () => {
    expect(seasonsFor("USA", ["garden"]).map((s) => s.key)).toContain("spring_garden");
    expect(seasonsFor("ZZZ").length).toBeGreaterThan(0);
  });
});

describe("design tokens", () => {
  it("all text/background pairs pass WCAG AA", () => {
    expect(checkAll().filter((r) => !r.pass)).toEqual([]);
  });
});
