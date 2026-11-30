"use client";

import { LogIn, UserPlus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { DISTRICTS } from "@/lib/districts";
import { setState, uid, useHydrated, useStore } from "@/lib/client/store";
import type { User } from "@/lib/client/types";
import { PetalProgress } from "@/components/patterns";
import { Wali } from "@/components/mascot/Wali";
import { Card, ErrorNote } from "@/components/ui";
import { Art } from "@/components/ui/Art";

interface Maker {
  id: string;
  name: string;
  district: string | null;
  updatedAt: string;
  projects: { id: string; title: string; stepsDone: number; slug: string }[];
}

/** Co-op officer mode: demo sign-in (name + PIN), list of makers and their 4-step progress. */
export function Officer() {
  const t = useTranslations("officer");
  const tOn = useTranslations("onboarding");
  const tc = useTranslations("common");
  const td = useTranslations("districts");
  const locale = useLocale();
  const user = useStore((s) => s.user);
  const hydrated = useHydrated();
  const [makers, setMakers] = useState<Maker[] | null>(null);
  const [err, setErr] = useState(false);
  const [login, setLogin] = useState({ name: "", pin: "" });
  const [loginErr, setLoginErr] = useState(false);
  const [add, setAdd] = useState({ name: "", district: "Kalutara", pin: "" });
  const isOfficer = user?.role === "officer";

  const load = useCallback(async () => {
    if (!user || !isOfficer) return;
    try {
      const r = await fetch(`/api/officer?officerId=${encodeURIComponent(user.id)}`);
      if (!r.ok) throw new Error();
      setMakers(((await r.json()) as { makers: Maker[] }).makers);
      setErr(false);
    } catch {
      setErr(true);
    }
  }, [user, isOfficer]);

  useEffect(() => {
    if (!user || !isOfficer) return;
    let alive = true;
    fetch(`/api/officer?officerId=${encodeURIComponent(user.id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { makers: Maker[] }) => alive && setMakers(d.makers))
      .catch(() => alive && setErr(true));
    return () => {
      alive = false;
    };
  }, [user, isOfficer]);

  if (!hydrated) return null;

  if (!isOfficer) {
    return (
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-3">
          <Wali mood="wave" size="md" />
          <h1 className="text-2xl font-bold text-primary">{t("login")}</h1>
        </div>
        <form
          className="card space-y-3 p-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setLoginErr(false);
            const r = await fetch("/api/officer/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(login) });
            if (!r.ok) return setLoginErr(true);
            const { user: u } = (await r.json()) as { user: User };
            setState((s) => ({ ...s, user: { ...u, locale: (locale as User["locale"]) ?? u.locale } }));
          }}
        >
          <div>
            <label htmlFor="oname" className="label">
              {tOn("yourName")}
            </label>
            <input id="oname" className="field" value={login.name} onChange={(e) => setLogin({ ...login, name: e.target.value })} required />
          </div>
          <div>
            <label htmlFor="opin" className="label">
              {tOn("pin")}
            </label>
            <input id="opin" className="field" type="password" inputMode="numeric" maxLength={4} value={login.pin} onChange={(e) => setLogin({ ...login, pin: e.target.value.replace(/\D/g, "") })} required />
            <p className="mt-1 text-sm text-muted">Demo: Nimal / 1234</p>
          </div>
          {loginErr && (
            <p role="alert" className="text-primary">
              {t("wrongPin")}
            </p>
          )}
          <button type="submit" className="btn btn-primary w-full">
            <LogIn aria-hidden="true" /> {tOn("start")}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center gap-3">
        <Wali mood="handshake" size="md" />
        <div>
          <h1 className="text-2xl font-bold text-primary">{t("title")}</h1>
          <p className="text-sm text-muted">{t("intro")}</p>
        </div>
      </div>
      <div className="card overflow-hidden">
        <Art name="onboarding-officer" ratio="1 / 1" className="bg-surface-2" alt={tOn("artOfficer")} />
      </div>
      {err && <ErrorNote onRetry={load} />}
      {makers && !makers.length && <p className="card p-4 text-muted">{t("noMakers")}</p>}
      <ul className="space-y-3">
        {makers?.map((m) => {
          const best = Math.max(0, ...m.projects.map((p) => p.stepsDone));
          return (
            <li key={m.id} className="card p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-lg font-bold">{m.name}</p>
                  <p className="text-sm text-muted">
                    {m.district ? td(m.district as (typeof DISTRICTS)[number]) : ""} · {t("lastActive", { date: new Date(m.updatedAt).toLocaleDateString(locale === "en" ? "en-GB" : locale) })}
                  </p>
                </div>
                <PetalProgress total={4} done={best} label={`${best}/4`} />
              </div>
              {m.projects.map((p) => (
                <p key={p.id} className="mt-1 text-sm">
                  • {p.title} — {p.stepsDone}/4
                </p>
              ))}
            </li>
          );
        })}
      </ul>

      <Card title={t("addMaker")}>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            await fetch("/api/officer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ officerId: user!.id, id: uid(), ...add }) });
            setAdd({ name: "", district: add.district, pin: "" });
            void load();
          }}
        >
          <div>
            <label htmlFor="mname" className="label">
              {t("makerName")}
            </label>
            <input id="mname" className="field" value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} required maxLength={60} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="mdist" className="label">
                {tOn("district")}
              </label>
              <select id="mdist" className="field" value={add.district} onChange={(e) => setAdd({ ...add, district: e.target.value })}>
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {td(d)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mpin" className="label">
                {tOn("pin")}
              </label>
              <input id="mpin" className="field" inputMode="numeric" maxLength={4} value={add.pin} onChange={(e) => setAdd({ ...add, pin: e.target.value.replace(/\D/g, "") })} required pattern="\d{4}" />
            </div>
          </div>
          <button type="submit" className="btn btn-primary w-full">
            <UserPlus aria-hidden="true" /> {t("addMaker")}
          </button>
        </form>
      </Card>
      <p className="text-center text-xs text-muted">{tc("goldenRule")}</p>
    </div>
  );
}
