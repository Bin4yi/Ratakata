/**
 * Fair USD price calculator. Plain, deterministic code — no AI.
 *
 *   full cost  = materials + hours × hourly rate + packaging + shipping
 *   fair price = full cost × (1 + margin) / (1 − platform fee − payment fee)
 *
 * The fee step makes sure the maker still receives cost + margin after the platform and the
 * payment service take their percentage. The upper end of the range (+25%) gives room to
 * negotiate or to cover discounts.
 */
export interface PriceInput {
  materialsLkr: number;
  hours: number;
  hourlyRateLkr: number;
  packagingLkr: number;
  shippingLkr: number;
  platformFeePct: number;
  paymentFeePct: number;
  marginPct: number;
  lkrPerUsd: number;
}

export interface PriceResult {
  fullCostLkr: number;
  labourLkr: number;
  breakEvenUsd: number;
  fairUsd: number;
  listUsd: number;
  feesPct: number;
  takeHomeLkr: number;
  valid: boolean;
  error?: "fees_too_high" | "bad_rate" | "negative";
}

export const LIST_UPLIFT = 0.25;

const roundHalf = (n: number) => Math.round(n * 2) / 2;

export function calculatePrice(i: PriceInput): PriceResult {
  const nums = [i.materialsLkr, i.hours, i.hourlyRateLkr, i.packagingLkr, i.shippingLkr, i.platformFeePct, i.paymentFeePct, i.marginPct];
  const empty: PriceResult = { fullCostLkr: 0, labourLkr: 0, breakEvenUsd: 0, fairUsd: 0, listUsd: 0, feesPct: 0, takeHomeLkr: 0, valid: false };
  if (nums.some((n) => !Number.isFinite(n) || n < 0)) return { ...empty, error: "negative" };
  if (!Number.isFinite(i.lkrPerUsd) || i.lkrPerUsd <= 0) return { ...empty, error: "bad_rate" };

  const feesPct = i.platformFeePct + i.paymentFeePct;
  if (feesPct >= 90) return { ...empty, feesPct, error: "fees_too_high" };

  const labourLkr = i.hours * i.hourlyRateLkr;
  const fullCostLkr = i.materialsLkr + labourLkr + i.packagingLkr + i.shippingLkr;
  const keep = 1 - feesPct / 100;

  const breakEvenUsd = fullCostLkr / keep / i.lkrPerUsd;
  const fairExact = (fullCostLkr * (1 + i.marginPct / 100)) / keep / i.lkrPerUsd;
  const fairUsd = Math.max(roundHalf(fairExact), fairExact > 0 ? 0.5 : 0);
  const listUsd = roundHalf(fairUsd * (1 + LIST_UPLIFT));
  const takeHomeLkr = Math.round(fairUsd * i.lkrPerUsd * keep);

  return {
    fullCostLkr: Math.round(fullCostLkr),
    labourLkr: Math.round(labourLkr),
    breakEvenUsd: Math.round(breakEvenUsd * 100) / 100,
    fairUsd,
    listUsd,
    feesPct,
    takeHomeLkr,
    valid: true,
  };
}

export const DEFAULT_PRICE_INPUT: Omit<PriceInput, "lkrPerUsd"> = {
  materialsLkr: 400,
  hours: 3,
  hourlyRateLkr: 250,
  packagingLkr: 150,
  shippingLkr: 0,
  platformFeePct: 6.5,
  paymentFeePct: 4,
  marginPct: 30,
};
