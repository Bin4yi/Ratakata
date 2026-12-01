"use client";

import { Bird, ChevronRight, Database, Languages, Sparkles, Trash2, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { loadDemoStory } from "@/lib/client/demo-story";
import { clearMedia } from "@/lib/client/media-store";
import { resetAll, updateSettings, useHydrated, useStore } from "@/lib/client/store";
import type { Locale, Settings as S } from "@/lib/client/types";
import { AiWait, Card, celebrate } from "@/components/ui";

const LANGS = [
  { code: "si", label: "සිංහල" },
  { code: "ta", label: "தமிழ்" },
  { code: "en", label: "English" },
] as const;

function Toggle({ id, label, hint, checked, onChange }: { id: string; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-3 border-b border-border py-2 last:border-0">
      <label htmlFor={id} className="min-w-0">
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${checked ? "bg-peacock" : "bg-border"}`}
      >
        <span className={`absolute left-0 top-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-7" : "translate-x-1"}`} />
      </button>
    </div>
  );
}

export function Settings() {
  const t = useTranslations("settings");
  const locale = useLocale() as Locale;
  const path = usePathname();
  const s = useStore((st) => st.settings);
  const user = useStore((st) => st.user);
  const hydrated = useHydrated();
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [health, setHealth] = useState<null | { demoMode: boolean; providers: Record<string, { keyPresent: boolean; model: string; last: { ok: boolean } | null }> }>(null);
  const set = (p: Partial<S>) => updateSettings(p);

  useEffect(() => {
    if (!s.debug) return;
    fetch("/api/health")
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => {});
  }, [s.debug]);

  if (!hydrated) return null;
  return (
    <div className="space-y-4 pt-2">
      <h1 className="text-2xl font-bold text-primary">{t("title")}</h1>

      <Card title={t("demo")}>
        <p className="-mt-2 mb-3 text-sm text-muted">{t("demoHint")}</p>
        {loading ? (
          <AiWait />
        ) : (
          <button
            type="button"
            className="btn btn-accent w-full"
            onClick={async () => {
              setLoading(true);
              await loadDemoStory(locale);
              setLoading(false);
              setLoaded(true);
              celebrate();
            }}
          >
            <Sparkles aria-hidden="true" /> {t("loadDemo")}
          </button>
        )}
        {loaded && (
          <p role="status" className="mt-2 text-sm font-semibold text-leaf-ink">
            {t("demoLoaded")}{" "}
            <Link href="/" className="underline">
              →
            </Link>
          </p>
        )}
      </Card>

      <Card title={t("language")}>
        <div className="grid grid-cols-3 gap-2">
          {LANGS.map((l) => (
            <Link key={l.code} href={path} locale={l.code} lang={l.code} className={`btn ${locale === l.code ? "btn-primary" : "btn-ghost"} px-2 text-sm`} aria-current={locale === l.code ? "true" : undefined}>
              <Languages size={16} aria-hidden="true" /> {l.label}
            </Link>
          ))}
        </div>
      </Card>

      <Card title={t("theme")}>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t("theme")}>
          {(["system", "light", "dark"] as const).map((th) => (
            <button key={th} type="button" role="radio" aria-checked={s.theme === th} className={`btn ${s.theme === th ? "btn-primary" : "btn-ghost"} px-2 text-sm`} onClick={() => set({ theme: th })}>
              {t(`themes.${th}`)}
            </button>
          ))}
        </div>
        <div className="mt-3">
          <Toggle id="ds" label={t("dataSaver")} hint={t("dataSaverHint")} checked={s.dataSaver} onChange={(v) => set({ dataSaver: v })} />
          <Toggle id="mascot" label={t("showMascot")} checked={s.showMascot} onChange={(v) => set({ showMascot: v })} />
          <Toggle id="rm" label={t("reduceMotion")} checked={s.reduceMotion} onChange={(v) => set({ reduceMotion: v })} />
          <Toggle id="dbg" label={t("debug")} hint={t("debugHint")} checked={s.debug} onChange={(v) => set({ debug: v })} />
        </div>
      </Card>

      <Card title={t("rate")}>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="rate" className="label text-sm">
              {t("rate")}
            </label>
            <input id="rate" className="field" type="number" inputMode="decimal" min={1} step="0.01" value={s.lkrPerUsd} onChange={(e) => set({ lkrPerUsd: Number(e.target.value) || 0, rateAuto: false })} />
          </div>
          <div>
            <label htmlFor="rateDate" className="label text-sm">
              {t("rateDate")}
            </label>
            <input id="rateDate" className="field" type="date" value={s.rateDate} onChange={(e) => set({ rateDate: e.target.value, rateAuto: false })} />
          </div>
        </div>
        <div className="mt-3">
          <Toggle id="rateAuto" label={t("rateAuto")} hint={t("rateAutoHint")} checked={s.rateAuto} onChange={(v) => set({ rateAuto: v, rateCheckedAt: undefined })} />
        </div>
        {s.rateAuto && s.rateSource && (
          <p className="mt-1 text-xs text-muted">
            <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">{s.rateSource}</a>
          </p>
        )}
      </Card>

      {s.debug && health && (
        <Card title={t("providers")}>
          <ul className="space-y-1 text-sm">
            <li>Demo Mode: {String(health.demoMode)}</li>
            {Object.entries(health.providers).map(([k, p]) => (
              <li key={k}>
                <Database size={14} className="mr-1 inline" aria-hidden="true" />
                {k}: key {p.keyPresent ? "✓" : "✗"} · {p.model} · last {p.last ? (p.last.ok ? "OK" : "failed") : "—"}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <nav className="card divide-y divide-border">
        {user && (
          <p className="p-4 text-sm">
            {t("profile")}: <b>{user.name}</b> · {user.role} · {user.district}
          </p>
        )}
        <Link href="/officer" className="flex min-h-14 items-center gap-3 px-4 text-text no-underline">
          <Users aria-hidden="true" /> <span className="flex-1">{t("officer")}</span> <ChevronRight aria-hidden="true" />
        </Link>
        <Link href="/settings/wali" className="flex min-h-14 items-center gap-3 px-4 text-text no-underline">
          <Bird aria-hidden="true" /> <span className="flex-1">{t("wali")}</span> <ChevronRight aria-hidden="true" />
        </Link>
        <Link href="/onboarding" className="flex min-h-14 items-center gap-3 px-4 text-text no-underline">
          <Users aria-hidden="true" /> <span className="flex-1">{t("switchUser")}</span> <ChevronRight aria-hidden="true" />
        </Link>
      </nav>

      <button
        type="button"
        className="btn btn-ghost w-full text-primary"
        onClick={async () => {
          if (!confirm(t("resetConfirm"))) return;
          resetAll();
          await clearMedia().catch(() => {});
        }}
      >
        <Trash2 aria-hidden="true" /> {t("reset")}
      </button>
    </div>
  );
}
