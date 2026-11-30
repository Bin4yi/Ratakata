"use client";

import { useTranslations } from "next-intl";
import { StepIntro } from "@/components/ui";
import { NoProject, ProjectPicker, useActiveProject } from "@/components/ui/ProjectPicker";
import { ListingSection } from "./ListingSection";
import { MakerPageSection } from "./MakerPageSection";
import { PosterSection } from "./PosterSection";
import { TrendSection } from "./TrendSection";

export function Market() {
  const t = useTranslations("market");
  const { project, hydrated } = useActiveProject();
  return (
    <div className="space-y-4">
      <StepIntro mood="market" title={t("title")} intro={t("intro")} step={3} />
      {/* Reserve space until stored data has loaded, so nothing jumps (CLS). */}
      {!hydrated && <div className="skeleton h-80" aria-hidden="true" />}
      {hydrated && !project && <NoProject />}
      <ProjectPicker />
      {project && (
        <>
          <TrendSection productKey={project.productKey} />
          <ListingSection project={project} />
          <PosterSection project={project} />
          <MakerPageSection project={project} />
        </>
      )}
    </div>
  );
}
