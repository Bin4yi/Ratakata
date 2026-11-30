"use client";

import { ArrowRight, Clock, Gauge, Wallet, BadgeDollarSign, TrendingDown, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";
import type { IdeaSnapshot } from "@/lib/client/types";
import { Card, flag, SampleBadge } from "@/components/ui";

export function IdeaCard({ idea, rank, onStart }: { idea: IdeaSnapshot; rank: number; onStart?: () => void }) {
  const t = useTranslations("discover");
  const tc = useTranslations("common");
  const g = idea.growthPct;
  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-sm text-on-primary">{rank}</span>
          {idea.title}
        </span>
      }
      action={<SampleBadge sample={idea.sample} />}
    >
      <h3 className="text-sm font-semibold text-saffron-ink">{t("why")}</h3>
      <p className="mb-3">{idea.why}</p>
      <p className="mb-3 rounded-xl bg-surface-2 p-3 text-sm">→ {idea.firstStep}</p>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="flex items-center gap-1 text-muted">
            {g !== null && g < 0 ? <TrendingDown size={16} aria-hidden="true" /> : <TrendingUp size={16} aria-hidden="true" />} {t("demand")}
          </dt>
          <dd className={`font-bold ${g !== null && g < 0 ? "text-clay-ink" : "text-leaf-ink"}`}>{g === null ? "—" : t("growth", { pct: g > 0 ? `+${g}` : g })}</dd>
        </div>
        <div>
          <dt className="text-muted">{t("topBuyers")}</dt>
          <dd className="font-semibold">
            {idea.topBuyers.map((b) => (
              <span key={b.iso3} className="mr-1.5 whitespace-nowrap">
                <span aria-hidden="true">{flag(b.iso2)}</span> {b.iso3}
              </span>
            ))}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-muted">
            <Wallet size={16} aria-hidden="true" /> {t("materialCost")}
          </dt>
          <dd className="font-bold">
            {tc("lkr")} {idea.costLkr[0].toLocaleString()}–{idea.costLkr[1].toLocaleString()}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-muted">
            <BadgeDollarSign size={16} aria-hidden="true" /> {t("priceRange")}
          </dt>
          <dd className="font-bold">
            ${idea.priceUsd[0]}–${idea.priceUsd[1]} <span className="font-normal text-muted">{t("perItem")}</span>
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-muted">
            <Gauge size={16} aria-hidden="true" /> {t("difficulty")}
          </dt>
          <dd className="font-bold">
            <span aria-hidden="true" className="mr-1 tracking-widest text-primary">
              {"●".repeat(idea.difficulty)}
              {"○".repeat(3 - idea.difficulty)}
            </span>
            {t(`difficultyLevels.${idea.difficulty}`)}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-muted">
            <Clock size={16} aria-hidden="true" /> {t("timeToSale")}
          </dt>
          <dd className="font-bold">
            {t("weeks", { a: idea.weeksToFirstSale[0], b: idea.weeksToFirstSale[1] })}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted">
        {tc("source")}: {t("sourceNote")}
      </p>
      {onStart && (
        <button type="button" className="btn btn-primary mt-4 w-full" onClick={onStart}>
          {t("start")} <ArrowRight aria-hidden="true" />
        </button>
      )}
    </Card>
  );
}
