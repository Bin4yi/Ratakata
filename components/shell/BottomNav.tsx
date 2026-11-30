"use client";

import { BookOpen, Compass, Home, ShieldCheck, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const TABS = [
  { href: "/", key: "home", Icon: Home },
  { href: "/discover", key: "discover", Icon: Compass },
  { href: "/learn", key: "learn", Icon: BookOpen },
  { href: "/market", key: "market", Icon: TrendingUp },
  { href: "/sell", key: "sell", Icon: ShieldCheck },
] as const;

/** Thumb-zone bottom navigation with 5 tabs (48 px+ targets, safe-area aware). */
export function BottomNav() {
  const t = useTranslations("nav");
  const path = usePathname();
  return (
    <nav aria-label={t("main")} className="glass pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border">
      <ul className="mx-auto grid max-w-2xl grid-cols-5">
        {TABS.map(({ href, key, Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 px-1 text-[0.72rem] font-semibold no-underline transition-colors ${
                  active ? "text-primary" : "text-muted"
                }`}
              >
                <span className={`grid h-8 w-12 place-items-center rounded-full transition-colors ${active ? "bg-primary/12" : ""}`}>
                  <Icon aria-hidden="true" size={22} strokeWidth={active ? 2.4 : 2} />
                </span>
                <span className="max-w-full truncate leading-tight">{t(key)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
