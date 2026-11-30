"use client";

import { useTranslations } from "next-intl";
import { StepIntro } from "@/components/ui";
import { NoProject, ProjectPicker, useActiveProject } from "@/components/ui/ProjectPicker";
import { BuyerHelper } from "./BuyerHelper";
import { PriceCalculator } from "./PriceCalculator";

export function Sell() {
  const t = useTranslations("sell");
  const { project, hydrated } = useActiveProject();
  return (
    <div className="space-y-4">
      <StepIntro mood="ship" title={t("title")} intro={t("intro")} step={4} />
      {/* Reserve space until stored data has loaded, so nothing jumps (CLS). */}
      {!hydrated && <div className="skeleton h-80" aria-hidden="true" />}
      {hydrated && !project && <NoProject />}
      <ProjectPicker />
      <PriceCalculator key={project?.id ?? "none"} project={project} />
      <BuyerHelper project={project} />
    </div>
  );
}
