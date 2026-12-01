/**
 * Daily LKR per USD exchange rate.
 * Source: ExchangeRate-API open access endpoint (no key, updated once a day; attribution required:
 * "Rates By Exchange Rate API" linking to https://www.exchangerate-api.com). Cached in memory for
 * 6 hours; if the source is unreachable the last good value (or LKR_PER_USD from env) is used.
 */
export interface Rate {
  lkrPerUsd: number;
  date: string; // YYYY-MM-DD of the source update
  source: string;
  sourceUrl: string;
  auto: boolean;
}

const URL = "https://open.er-api.com/v6/latest/USD";
const TTL_MS = 6 * 60 * 60 * 1000;
const g = globalThis as unknown as { __rate?: { at: number; rate: Rate } };

export function fallbackRate(): Rate {
  return {
    lkrPerUsd: Number(process.env.LKR_PER_USD || 300),
    date: process.env.LKR_PER_USD_DATE || "",
    source: "Fixed rate from settings",
    sourceUrl: "",
    auto: false,
  };
}

/** Parse the open.er-api.com response into a Rate (exported for tests). */
export function parseRate(json: unknown): Rate | null {
  const j = json as { result?: string; rates?: Record<string, number>; time_last_update_utc?: string };
  const lkr = j?.rates?.LKR;
  if (j?.result !== "success" || typeof lkr !== "number" || !(lkr > 50 && lkr < 5000)) return null;
  const d = j.time_last_update_utc ? new Date(j.time_last_update_utc) : new Date();
  return {
    lkrPerUsd: Math.round(lkr * 100) / 100,
    date: isNaN(+d) ? "" : d.toISOString().slice(0, 10),
    source: "Rates By Exchange Rate API",
    sourceUrl: "https://www.exchangerate-api.com",
    auto: true,
  };
}

export async function getRate(): Promise<Rate> {
  const cached = g.__rate;
  if (cached && Date.now() - cached.at < TTL_MS) return cached.rate;
  if (process.env.RATE_AUTO === "false") return fallbackRate();
  try {
    const res = await fetch(URL, { signal: AbortSignal.timeout(8000) });
    const rate = res.ok ? parseRate(await res.json()) : null;
    if (rate) {
      g.__rate = { at: Date.now(), rate };
      return rate;
    }
  } catch {
    /* network problem: use the last good value or the fixed rate */
  }
  return cached?.rate ?? fallbackRate();
}
