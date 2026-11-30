"use client";

import { CalendarDays } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type { Season } from "@/lib/data/seasons";
import type { Trend } from "@/lib/data/trends";
import type { Locale } from "@/lib/client/types";
import { BuyerBars, LineChart } from "@/components/ui/charts";
import { Card, CountUp, ErrorNote, flag, SampleBadge } from "@/components/ui";

interface TrendResponse {
  product: { hs: string; hsDescription: string; hsConfidence: string };
  trend: Trend;
  seasons: { country: Trend["topBuyers"][number]; seasons: Season[] }[];
}

export function TrendSection({ productKey }: { productKey: string }) {
  const t = useTranslations("market");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const [data, setData] = useState<TrendResponse | null>(null);
  const [err, setErr] = useState(false);
  const [tick, setTick] = useState(0);
  const months = tc("months").split(",");

  useEffect(() => {
    let alive = true;
    fetch(`/api/trends?key=${encodeURIComponent(productKey)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: TrendResponse) => alive && setData(d))
      .catch(() => alive && setErr(true));
    return () => {
      alive = false;
    };
  }, [productKey, tick]);

  if (err) return <ErrorNote onRetry={() => {
    setErr(false);
    setTick((n) => n + 1);
  }} />;
  if (!data)
    return (
      <div className="space-y-3" aria-busy="true">
        <div className="skeleton h-64" />
        <div className="skeleton h-40" />
      </div>
    );

  const { trend } = data;
  const g = trend.growthPct ?? 0;
  const lastYear = trend.years.at(-1);
  return (
    <>
      <Card title={t("trend")} action={<SampleBadge sample={trend.sample} />}>
        <p className="-mt-2 mb-2 text-sm text-muted">
          {t("trendSub")} · HS {data.product.hs}
        </p>
        <p className="mb-2 text-sm">
          {t("growth")}:{" "}
          <b className={`text-2xl ${g >= 0 ? "text-leaf-ink" : "text-clay-ink"}`}>
            <CountUp value={g} decimals={1} prefix={g > 0 ? "+" : ""} suffix="%" />
          </b>{" "}
          <span className="text-muted">
            ({trend.years[0]}–{lastYear})
          </span>
        </p>
        <LineChart years={trend.years} values={trend.consistent} title={t("trend")} caption={`${tc("source")}: ${trend.source}${trend.sample ? ` · ${tc("sampleData")}` : ""}`} />
        <h3 className="mb-2 mt-4 font-bold">{t("topBuyers")}</h3>
        <BuyerBars buyers={trend.topBuyers.map((b) => ({ ...b, flag: flag(b.iso2) }))} />
        <p className="mt-2 text-xs text-muted">
          {tc("source")}: UN Comtrade, {trend.topBuyersYear}
        </p>
      </Card>

      <Card title={t("season")}>
        <p className="-mt-2 mb-3 text-sm text-muted">{t("seasonHint")}</p>
        <ul className="space-y-3">
          {data.seasons.map(({ country, seasons }) => (
            <li key={country.iso3}>
              <p className="font-semibold">
                <span aria-hidden="true">{flag(country.iso2)}</span> {country.name}
              </p>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {seasons.map((s) => (
                  <li key={s.key} className="chip min-h-10 text-sm">
                    <CalendarDays size={14} aria-hidden="true" />
                    {s.name[locale]} · {s.months.map((m) => months[m - 1]).join("–")}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">{tc("source")}: timeanddate.com</p>
      </Card>
    </>
  );
}
