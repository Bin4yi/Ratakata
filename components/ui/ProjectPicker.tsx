"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { activeProject, setState, useHydrated, useStore } from "@/lib/client/store";
import type { Project } from "@/lib/client/types";
import { Wali } from "@/components/mascot/Wali";

/** Shows which product the step is about, lets the maker switch, or sends them to Discover. */
export function useActiveProject(): { project: Project | null; hydrated: boolean } {
  const project = useStore(activeProject);
  const hydrated = useHydrated();
  return { project, hydrated };
}

export function ProjectPicker() {
  const t = useTranslations("common");
  const projects = useStore((s) => s.projects);
  const current = useStore(activeProject);
  if (projects.length < 2 || !current) return null;
  return (
    <div className="mb-3">
      <label htmlFor="project" className="label text-sm">
        {t("project")}
      </label>
      <select id="project" className="field" value={current.id} onChange={(e) => setState((s) => ({ ...s, activeProjectId: e.target.value }))}>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.title}
          </option>
        ))}
      </select>
    </div>
  );
}

export function NoProject() {
  const t = useTranslations("common");
  return (
    <div className="card flex flex-col items-center gap-3 p-6 text-center">
      <Wali mood="sleep" size="lg" priority />
      <p>{t("noProject")}</p>
      <Link href="/discover" className="btn btn-primary">
        {t("goDiscover")}
      </Link>
    </div>
  );
}
