/**
 * Downloads world import values (all reporters, partner = World) for every curated HS code for
 * the last 5 complete years from UN Comtrade, and writes data/trends-snapshot.json.
 *
 * - No key: uses the public preview API (1 period per call, ≤500 rows per call).
 * - COMTRADE_API_KEY set: uses the full data API (same shape, higher limits).
 *
 * Usage: npm run trends:fetch
 */
import "dotenv/config";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { allHsCodes } from "../lib/data/hs-codes";

const YEARS = [2020, 2021, 2022, 2023, 2024];
const OUT = join(process.cwd(), "data", "trends-snapshot.json");
const KEY = process.env.COMTRADE_API_KEY;
const BASE = KEY ? "https://comtradeapi.un.org/data/v1/get/C/A/HS" : "https://comtradeapi.un.org/public/v1/preview/C/A/HS";

type Row = { reporterCode: number; cmdCode: string; primaryValue: number; refYear: number };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function getJson(url: string, tries = 6): Promise<{ data?: Row[]; error?: string; count?: number }> {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: KEY ? { "Ocp-Apim-Subscription-Key": KEY } : {} });
    if (res.status === 429) {
      await sleep(8000 * (i + 1));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.json();
  }
  throw new Error(`rate limited too many times: ${url}`);
}

async function main() {
  const reporters = (await (await fetch("https://comtradeapi.un.org/files/v1/app/reference/Reporters.json")).json()) as {
    results: { reporterCode: number; reporterDesc: string; reporterCodeIsoAlpha2: string; reporterCodeIsoAlpha3: string; isGroup: boolean }[];
  };
  const byCode = new Map(reporters.results.map((r) => [r.reporterCode, r]));

  // --only=442019,940380 fetches just these codes and merges them into the existing snapshot.
  const onlyArg = process.argv.find((a) => a.startsWith("--only="));
  const codes = onlyArg ? onlyArg.slice(7).split(",") : allHsCodes();
  // ~150 reporters per code, so 2 codes per call stays under the 500-row preview limit.
  const groups: string[][] = [];
  for (let i = 0; i < codes.length; i += 2) groups.push(codes.slice(i, i + 2));

  const world: Record<string, Record<number, number>> = {};
  const reportersCount: Record<string, Record<number, number>> = {};
  const byCountry: Record<string, Record<number, Record<string, number>>> = {};

  for (const year of YEARS) {
    for (const g of groups) {
      const url = `${BASE}?period=${year}&partnerCode=0&flowCode=M&cmdCode=${g.join(",")}`;
      const json = await getJson(url);
      if (json.error) throw new Error(json.error);
      const rows = json.data ?? [];
      if (rows.length >= 500) console.warn(`  ! ${year} ${g} hit the 500 row limit; totals may be incomplete`);
      for (const r of rows) {
        const rep = byCode.get(r.reporterCode);
        if (!rep || rep.isGroup) continue; // skip EU and other aggregates to avoid double counting
        world[r.cmdCode] ??= {};
        world[r.cmdCode][year] = (world[r.cmdCode][year] ?? 0) + r.primaryValue;
        reportersCount[r.cmdCode] ??= {};
        reportersCount[r.cmdCode][year] = (reportersCount[r.cmdCode][year] ?? 0) + 1;
        byCountry[r.cmdCode] ??= {};
        byCountry[r.cmdCode][year] ??= {};
        byCountry[r.cmdCode][year][rep.reporterCodeIsoAlpha3] = r.primaryValue;
      }
      console.log(`${year} ${g.join(",")}: ${rows.length} rows`);
      await sleep(KEY ? 400 : 2200);
    }
  }

  const iso = new Map(reporters.results.map((r) => [r.reporterCodeIsoAlpha3, r]));
  const out: Record<string, unknown> = {};
  for (const code of codes) {
    const latestYear = [...YEARS].reverse().find((y) => byCountry[code]?.[y]);
    const top = latestYear
      ? Object.entries(byCountry[code][latestYear])
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([iso3, value]) => ({ iso3, iso2: iso.get(iso3)?.reporterCodeIsoAlpha2 ?? "", name: iso.get(iso3)?.reporterDesc ?? iso3, value: Math.round(value) }))
      : [];
    // Countries that reported in every year: a fairer series for growth, because the latest year
    // is often missing late reporters.
    const yearsMaps = YEARS.map((y) => byCountry[code]?.[y] ?? {});
    const consistent = Object.keys(yearsMaps[0]).filter((c) => yearsMaps.every((m) => c in m));
    out[code] = {
      world: Object.fromEntries(YEARS.map((y) => [y, Math.round(world[code]?.[y] ?? 0)])),
      consistent: Object.fromEntries(YEARS.map((y, i) => [y, Math.round(consistent.reduce((s, c) => s + yearsMaps[i][c], 0))])),
      consistentReporters: consistent.length,
      reporters: reportersCount[code] ?? {},
      topBuyers: top,
      topBuyersYear: latestYear ?? null,
    };
  }

  const snapshot = {
    source: "UN Comtrade (comtradeapi.un.org), annual imports, partner = World, all reporting countries",
    endpoint: KEY ? "data/v1 (full API)" : "public/v1/preview",
    retrievedAt: new Date().toISOString(),
    sample: false,
    years: YEARS,
    note: "World value = sum of imports reported by individual countries (groups such as EU excluded). Reporter coverage can differ by year, especially the latest year.",
    codes: onlyArg && existsSync(OUT) ? { ...JSON.parse(readFileSync(OUT, "utf8")).codes, ...out } : out,
  };
  writeFileSync(OUT, JSON.stringify(snapshot, null, 1));
  console.log(`Wrote ${OUT} (${codes.length} HS codes)`);
}

main().catch((e) => {
  console.error("fetch-trends failed:", e.message);
  if (!existsSync(OUT)) console.error("No snapshot exists; the app will show sample data.");
  else console.error("Keeping the existing snapshot:", JSON.parse(readFileSync(OUT, "utf8")).retrievedAt);
  process.exit(1);
});
