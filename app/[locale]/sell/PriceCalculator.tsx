"use client";

import { Calculator, Save } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { calculatePrice, DEFAULT_PRICE_INPUT, type PriceInput } from "@/lib/pricing";
import { updateProject, useStore } from "@/lib/client/store";
import type { Project } from "@/lib/client/types";
import { Card, CountUp } from "@/components/ui";

type Inputs = Omit<PriceInput, "lkrPerUsd">;
const FIELDS: { key: keyof Inputs; label: string; step?: number }[] = [
  { key: "materialsLkr", label: "materials" },
  { key: "hours", label: "hours", step: 0.5 },
  { key: "hourlyRateLkr", label: "hourly" },
  { key: "packagingLkr", label: "packaging" },
  { key: "shippingLkr", label: "shipping" },
  { key: "platformFeePct", label: "platformFee", step: 0.5 },
  { key: "paymentFeePct", label: "paymentFee", step: 0.5 },
  { key: "marginPct", label: "margin" },
];

export function PriceCalculator({ project }: { project: Project | null }) {
  const t = useTranslations("sell");
  const tc = useTranslations("common");
  const { lkrPerUsd, rateDate, rateAuto, rateSource } = useStore((s) => s.settings);
  const [v, setV] = useState<Inputs>(project?.price ?? DEFAULT_PRICE_INPUT);
  const [saved, setSaved] = useState(false);
  const r = calculatePrice({ ...v, lkrPerUsd });

  return (
    <Card title={t("price")}>
      <p className="-mt-2 mb-3 flex items-center gap-2 text-sm text-muted">
        <Calculator size={16} aria-hidden="true" /> {t("priceHint")}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label htmlFor={f.key} className="label text-sm">
              {t(f.label)}
            </label>
            <input
              id={f.key}
              className="field"
              type="number"
              inputMode="decimal"
              min={0}
              step={f.step ?? 1}
              value={Number.isFinite(v[f.key]) ? v[f.key] : ""}
              onChange={(e) => {
                setSaved(false);
                setV((x) => ({ ...x, [f.key]: e.target.value === "" ? 0 : Number(e.target.value) }));
              }}
            />
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-2xl bg-surface-2 p-4" aria-live="polite">
        {r.valid ? (
          <>
            <p className="text-sm text-muted">{t("suggested")}</p>
            <p className="font-display text-3xl font-bold text-primary">
              <CountUp value={r.fairUsd} decimals={2} prefix="$" /> – <CountUp value={r.listUsd} decimals={2} prefix="$" />
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <dt className="text-muted">{t("costBreakdown")}</dt>
              <dd className="text-right font-semibold">
                {tc("lkr")} {r.fullCostLkr.toLocaleString()}
              </dd>
              <dt className="text-muted">{t("breakEven")}</dt>
              <dd className="text-right font-semibold">${r.breakEvenUsd.toFixed(2)}</dd>
            </dl>
          </>
        ) : (
          <p className="text-clay-ink">{tc("error")}</p>
        )}
        <p className="mt-2 text-xs text-muted">
          {t("rateNote", { rate: lkrPerUsd, date: rateDate })}
          {rateAuto && rateSource && (
            <>
              {" · "}
              <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">{rateSource}</a>
            </>
          )}
        </p>
      </div>

      {project && (
        <button
          type="button"
          className="btn btn-primary mt-3 w-full"
          disabled={!r.valid}
          onClick={() => {
            updateProject(project.id, { price: v, priceSaved: true });
            setSaved(true);
          }}
        >
          <Save aria-hidden="true" /> {saved ? `${tc("save")} ✓` : tc("save")}
        </button>
      )}
    </Card>
  );
}
