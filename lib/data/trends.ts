import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { getProduct, HS_PRODUCTS, type HsProduct } from "./hs-codes";

/**
 * Reads the UN Comtrade snapshot (data/trends-snapshot.json). Fast and offline-safe.
 * If the snapshot is missing, returns clearly labelled sample values (sample: true) so the UI
 * can show a "Sample data" badge.
 */
export interface Buyer {
  iso3: string;
  iso2: string;
  name: string;
  value: number;
}
export interface Trend {
  hs: string;
  years: number[];
  /** Imports reported by all countries, USD. */
  world: number[];
  /** Imports from countries that reported every year (fairer for growth). */
  consistent: number[];
  growthPct: number | null;
  topBuyers: Buyer[];
  topBuyersYear: number | null;
  sample: boolean;
  source: string;
  retrievedAt: string | null;
}

interface SnapshotCode {
  world: Record<string, number>;
  consistent?: Record<string, number>;
  topBuyers: Buyer[];
  topBuyersYear: number | null;
}
interface Snapshot {
  source: string;
  retrievedAt: string;
  sample: boolean;
  years: number[];
  codes: Record<string, SnapshotCode>;
}

let cache: Snapshot | null | undefined;

function load(): Snapshot | null {
  if (cache !== undefined) return cache;
  const file = join(process.cwd(), "data", "trends-snapshot.json");
  cache = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Snapshot) : null;
  return cache;
}

export function growth(series: number[]): number | null {
  const first = series.find((v) => v > 0);
  const last = series[series.length - 1];
  if (!first || !last) return null;
  return Math.round(((last - first) / first) * 1000) / 10;
}

function sampleTrend(hs: string): Trend {
  // Deterministic fake numbers, clearly flagged as sample.
  const seed = [...hs].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) % 1000;
  const base = 20_000_000 + seed * 400_000;
  const years = [2020, 2021, 2022, 2023, 2024];
  const world = years.map((_, i) => Math.round(base * (1 + ((seed % 7) - 2) * 0.03 * i)));
  return {
    hs,
    years,
    world,
    consistent: world,
    growthPct: growth(world),
    topBuyers: [
      { iso3: "USA", iso2: "US", name: "USA", value: Math.round(world[4] * 0.22) },
      { iso3: "DEU", iso2: "DE", name: "Germany", value: Math.round(world[4] * 0.12) },
      { iso3: "GBR", iso2: "GB", name: "United Kingdom", value: Math.round(world[4] * 0.08) },
    ],
    topBuyersYear: 2024,
    sample: true,
    source: "Sample data — run npm run trends:fetch",
    retrievedAt: null,
  };
}

export function trendForHs(hs: string, altHs: string[] = []): Trend {
  const snap = load();
  if (!snap || snap.sample) return sampleTrend(hs);
  const codes = [hs, ...altHs].map((c) => snap.codes[c]).filter(Boolean);
  if (!codes.length) return sampleTrend(hs);
  const years = snap.years;
  // HS 2017 and HS 2022 codes for the same product are summed (only one is used per year).
  const sum = (key: "world" | "consistent") => years.map((y) => codes.reduce((s, c) => s + (c[key]?.[y] ?? c.world[y] ?? 0), 0));
  const world = sum("world");
  // When the HS code was split between HS editions, per-code "consistent" series break, so use
  // the summed world series for growth instead.
  const consistent = altHs.length ? world : sum("consistent");
  const main = snap.codes[hs] ?? codes[0];
  return {
    hs,
    years,
    world,
    consistent,
    growthPct: growth(consistent),
    topBuyers: main.topBuyers.slice(0, 5),
    topBuyersYear: main.topBuyersYear,
    sample: false,
    source: `UN Comtrade, ${years[0]}–${years[years.length - 1]}`,
    retrievedAt: snap.retrievedAt,
  };
}

export function trendForProduct(p: HsProduct): Trend {
  return trendForHs(p.hs, p.altHs);
}

export function trendForKey(key: string): Trend | null {
  const p = getProduct(key);
  return p ? trendForProduct(p) : null;
}

/** Generic baseline for evaluation: the 3 products whose HS codes have the largest world imports. */
export function genericBaseline(): HsProduct[] {
  const seen = new Set<string>();
  return HS_PRODUCTS.map((p) => ({ p, v: trendForProduct(p).world.at(-1) ?? 0 }))
    .sort((a, b) => b.v - a.v)
    .filter(({ p }) => (seen.has(p.hs) ? false : (seen.add(p.hs), true)))
    .slice(0, 3)
    .map(({ p }) => p);
}
