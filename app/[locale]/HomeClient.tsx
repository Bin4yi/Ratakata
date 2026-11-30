"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { stepsDone, useHydrated, useStore } from "@/lib/client/store";
import { PetalProgress } from "@/components/patterns";
import { Wali } from "@/components/mascot/Wali";

export function HomeGreeting() {
  const t = useTranslations("home");
  const tOn = useTranslations("onboarding");
  const name = useStore((s) => s.user?.name);
  const hydrated = useHydrated();
  return (
    <div>
      <p className="font-semibold text-saffron-ink">{name ? t("hello", { name }) : t("helloGuest")}</p>
      {hydrated && !name && (
        <Link href="/onboarding" className="mt-1 inline-flex min-h-12 items-center text-sm font-semibold">
          {tOn("chooseLanguage")} →
        </Link>
      )}
    </div>
  );
}

export function HomeProjects() {
  const t = useTranslations("home");
  const projects = useStore((s) => s.projects);
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return (
    <section className="mt-6">
      <h2 className="mb-3 text-xl font-bold">{t("projects")}</h2>
      {!projects.length ? (
        <div className="card flex items-center gap-3 p-4">
          <Wali mood="sleep" size="sm" />
          <p className="text-muted">{t("noProjects")}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {projects.map((p) => {
            const done = stepsDone(p);
            return (
              <li key={p.id}>
                <Link href={`/projects/${p.id}`} className="card flex flex-col gap-2 p-4 text-text no-underline">
                  <span className="font-bold">{p.title}</span>
                  <span className="flex items-center justify-between gap-2 text-sm text-muted">
                    <PetalProgress total={4} done={done} label={t("progress", { done, total: 4 })} />
                    {t("progress", { done, total: 4 })}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
