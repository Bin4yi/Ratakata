"use client";

import { CheckCircle2, Circle, CircleDot } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { setState, stepsDone, useHydrated, useStore } from "@/lib/client/store";
import { CHECKLIST_STEPS } from "@/lib/client/types";
import { PetalProgress, StepBadge } from "@/components/patterns";
import { Wali } from "@/components/mascot/Wali";
import { IdeaCard } from "../../discover/IdeaCard";

export function ProjectView({ id }: { id: string }) {
  const t = useTranslations();
  const project = useStore((s) => s.projects.find((p) => p.id === id));
  const hydrated = useHydrated();

  useEffect(() => {
    if (project) setState((s) => (s.activeProjectId === id ? s : { ...s, activeProjectId: id }));
  }, [id, project]);

  if (!hydrated) return null;
  if (!project) {
    return (
      <div className="card mt-6 flex flex-col items-center gap-3 p-6 text-center">
        <Wali mood="oops" size="lg" />
        <p>{t("projects.notFound")}</p>
        <Link href="/discover" className="btn btn-primary">
          {t("common.goDiscover")}
        </Link>
      </div>
    );
  }

  const done = stepsDone(project);
  const checked = CHECKLIST_STEPS.filter((s) => project.checklist[s]).length;
  const status = [
    "done",
    checked === CHECKLIST_STEPS.length ? "done" : checked ? "doing" : "todo",
    project.listingStatus === "approved" ? "done" : project.listing ? "doing" : "todo",
    project.priceSaved && project.replyApproved ? "done" : project.priceSaved || project.replyApproved ? "doing" : "todo",
  ] as const;
  const links = ["/discover", "/learn", "/market", "/sell"];

  return (
    <div className="space-y-4 pt-2">
      <div>
        <p className="text-sm font-semibold text-saffron-ink">{t("projects.title")}</p>
        <h1 className="text-2xl font-bold text-primary">{project.title}</h1>
        <div className="mt-2 flex items-center gap-3 text-sm text-muted">
          <PetalProgress total={4} done={done} label={t("home.progress", { done, total: 4 })} />
          {t("home.progress", { done, total: 4 })}
        </div>
      </div>
      <ol className="space-y-2">
        {status.map((st, i) => {
          const Icon = st === "done" ? CheckCircle2 : st === "doing" ? CircleDot : Circle;
          return (
            <li key={i}>
              <Link href={links[i]} className="card flex items-center gap-3 p-3 text-text no-underline">
                <StepBadge n={i + 1} done={st === "done"} />
                <span className="min-w-0 flex-1 font-semibold">{t(`home.steps.${i + 1}.title`)}</span>
                <span className={`flex items-center gap-1 text-sm ${st === "done" ? "text-leaf-ink" : "text-muted"}`}>
                  <Icon size={18} aria-hidden="true" />
                  {t(`projects.stepStatus.${st}`)}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <IdeaCard idea={project.idea} rank={1} />
    </div>
  );
}
