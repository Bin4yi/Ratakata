"use client";

import { WifiOff } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { flushOutbox } from "@/lib/client/api";
import { useOnline } from "@/lib/client/hooks";
import { setState, updateSettings, useStore } from "@/lib/client/store";
import { DebugDrawer } from "./DebugDrawer";

/**
 * Client-only plumbing: service worker, theme/motion classes, offline banner, outbox sync,
 * and sending a returning user to their chosen language.
 */
export function ClientRoot() {
  const t = useTranslations("common");
  const settings = useStore((s) => s.settings);
  const userLocale = useStore((s) => s.user?.locale);
  const outboxSize = useStore((s) => s.outbox.length);
  const online = useOnline();
  const [justBack, setJustBack] = useState(false);
  const locale = useLocale();
  const path = usePathname();
  const router = useRouter();

  // Service worker (offline app shell + demo fixtures).
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register(`/sw.js?l=${locale}`).catch(() => {});
    }
  }, [locale]);

  // Theme, motion and data-saver classes.
  useEffect(() => {
    const c = document.documentElement.classList;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => c.toggle("dark", settings.theme === "dark" || (settings.theme === "system" && mq.matches));
    apply();
    c.toggle("reduce-motion", settings.reduceMotion);
    c.toggle("data-saver", settings.dataSaver);
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [settings.theme, settings.reduceMotion, settings.dataSaver]);

  // Online / offline + sync.
  useEffect(() => {
    const on = () => {
      setJustBack(true);
      setTimeout(() => setJustBack(false), 3000);
      void flushOutbox();
    };
    window.addEventListener("online", on);
    return () => window.removeEventListener("online", on);
  }, []);
  useEffect(() => {
    if (!outboxSize || settings.dataSaver === undefined) return;
    const id = setTimeout(() => void flushOutbox(), 1500);
    return () => clearTimeout(id);
  }, [outboxSize, settings.dataSaver]);

  // Daily exchange rate: refresh at most every 12 hours when online and "automatic" is on.
  useEffect(() => {
    if (!settings.rateAuto || !online) return;
    const last = settings.rateCheckedAt ? Date.parse(settings.rateCheckedAt) : 0;
    if (Date.now() - last < 12 * 60 * 60 * 1000) return;
    let alive = true;
    fetch("/api/rate")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((r: { lkrPerUsd: number; date: string; source: string; auto: boolean }) => {
        if (!alive || !r.auto) return;
        updateSettings({ lkrPerUsd: r.lkrPerUsd, rateDate: r.date, rateSource: r.source, rateCheckedAt: new Date().toISOString() });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [settings.rateAuto, settings.rateCheckedAt, online]);

  // A returning user who opens the app home (e.g. the installed app, which starts at "/" and is
  // sent to the default Sinhala) lands in their own language — once per session. Any later
  // language change inside the app becomes the new preference.
  useEffect(() => {
    if (!userLocale) return;
    const first = !sessionStorage.getItem("rk-session");
    sessionStorage.setItem("rk-session", "1");
    if (userLocale === locale) return;
    if (first && path === "/") router.replace("/", { locale: userLocale });
    else setState((s) => (s.user ? { ...s, user: { ...s.user, locale: locale as typeof userLocale } } : s));
  }, [userLocale, locale, path, router]);

  return (
    <>
      {!online && (
        <div role="status" className="pointer-events-none fixed inset-x-0 top-[calc(56px+env(safe-area-inset-top))] z-30 flex justify-center px-3">
          <p className="card mt-2 flex items-center gap-2 px-4 py-2 text-sm">
            <WifiOff size={18} aria-hidden="true" /> {t("offline")}
          </p>
        </div>
      )}
      {online && justBack && (
        <div role="status" className="pointer-events-none fixed inset-x-0 top-[calc(56px+env(safe-area-inset-top))] z-30 flex justify-center px-3">
          <p className="card mt-2 px-4 py-2 text-sm">{t("backOnline")}</p>
        </div>
      )}
      {settings.debug && <DebugDrawer />}
    </>
  );
}
