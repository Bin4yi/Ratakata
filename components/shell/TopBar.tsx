"use client";

import { Inbox, Settings } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useStore } from "@/lib/client/store";
import { LotusRosette } from "@/components/patterns";

/** Glassy top bar: brand, approvals badge, settings. */
export function TopBar() {
  const t = useTranslations();
  const pending = useStore((s) => s.drafts.filter((d) => d.status === "pending").length);
  const demo = useStore((s) => s.demoLoaded);
  return (
    <header className="glass pt-safe sticky top-0 z-40 border-b border-border">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-2 px-3">
        <Link href="/" className="flex min-h-12 items-center gap-2 no-underline" aria-label={t("nav.home")}>
          <LotusRosette size={30} />
          <span className="font-display text-lg font-bold text-primary">{t("common.appName")}</span>
        </Link>
        {demo && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-accent">{t("common.demoBadge")}</span>}
        <span className="flex-1" />
        <Link
          href="/approvals"
          className="relative grid h-12 w-12 place-items-center rounded-full text-text no-underline"
          aria-label={`${t("nav.approvals")}${pending ? ` (${pending})` : ""}`}
        >
          <Inbox size={24} aria-hidden="true" />
          {pending > 0 && (
            <span className="absolute right-1 top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[0.7rem] font-bold text-on-primary">
              {pending}
            </span>
          )}
        </Link>
        <Link href="/settings" className="grid h-12 w-12 place-items-center rounded-full text-text no-underline" aria-label={t("nav.settings")}>
          <Settings size={24} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
