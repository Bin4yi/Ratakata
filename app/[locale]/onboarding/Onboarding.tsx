"use client";

import { Hammer, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { DISTRICTS } from "@/lib/districts";
import { enqueue, setState, uid } from "@/lib/client/store";
import type { Locale, Role, User } from "@/lib/client/types";
import { Wali } from "@/components/mascot/Wali";
import { Divider } from "@/components/ui";
import { Art } from "@/components/ui/Art";

const LANGS: { code: Locale; label: string; sub: string }[] = [
  { code: "si", label: "සිංහල", sub: "Sinhala" },
  { code: "ta", label: "தமிழ்", sub: "Tamil" },
  { code: "en", label: "English", sub: "English" },
];

export function Onboarding() {
  const t = useTranslations("onboarding");
  const tc = useTranslations("common");
  const td = useTranslations("districts");
  const locale = useLocale() as Locale;
  const step = useSearchParams().get("step") ?? "language";
  const router = useRouter();
  const [role, setRole] = useState<Role>("maker");
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [district, setDistrict] = useState("Kalutara");
  const [busy, setBusy] = useState(false);

  async function finish(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^\d{4}$/.test(pin)) return;
    setBusy(true);
    const user: User = { id: uid(), name: name.trim(), role, district, locale };
    setState((s) => ({ ...s, user }));
    try {
      await fetch("/api/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...user, pin }) });
    } catch {
      enqueue({ type: "user", user });
    }
    router.replace(role === "officer" ? "/officer" : "/");
  }

  if (step === "language") {
    return (
      <div className="flex flex-col items-center pt-4 text-center">
        <Wali mood="language" size="lg" priority />
        <h1 className="mt-3 text-2xl font-bold text-primary">{t("chooseLanguage")}</h1>
        <p className="text-muted">Choose your language · භාෂාව තෝරන්න · மொழியைத் தேர்ந்தெடுக்கவும்</p>
        <ul className="mt-5 w-full space-y-3">
          {LANGS.map((l) => (
            <li key={l.code}>
              <Link
                href="/onboarding?step=role"
                locale={l.code}
                lang={l.code}
                className={`card flex min-h-16 items-center justify-between px-5 text-xl font-bold text-text no-underline ${locale === l.code ? "ring-2 ring-primary" : ""}`}
              >
                <span>{l.label}</span>
                <span className="text-sm font-normal text-muted">{l.sub}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (step === "role") {
    return (
      <div className="pt-2">
        <div className="flex items-center gap-3">
          <Wali mood="wave" size="md" priority />
          <div>
            <p className="font-semibold text-saffron-ink">{t("welcome")}</p>
            <h1 className="text-2xl font-bold text-primary">{t("whoAreYou")}</h1>
          </div>
        </div>
        <div className="card mt-4 overflow-hidden">
          <Art name="onboarding-maker" ratio="1 / 1" className="bg-surface-2" alt={t("artMakers")} />
        </div>
        <div className="mt-4 grid gap-3">
          {(
            [
              { r: "maker", Icon: Hammer, title: t("maker"), desc: t("makerDesc") },
              { r: "officer", Icon: Users, title: t("officer"), desc: t("officerDesc") },
            ] as const
          ).map(({ r, Icon, title, desc }) => (
            <Link
              key={r}
              href="/onboarding?step=details"
              onClick={() => setRole(r)}
              className={`card flex min-h-20 items-center gap-4 p-4 text-text no-underline ${role === r ? "ring-2 ring-primary" : ""}`}
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-surface-2 text-primary">
                <Icon aria-hidden="true" />
              </span>
              <span>
                <span className="block text-lg font-bold">{title}</span>
                <span className="block text-sm text-muted">{desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={finish} className="space-y-4 pt-2">
      <h1 className="text-2xl font-bold text-primary">{role === "officer" ? t("officer") : t("maker")}</h1>
      <div className="flex gap-2" role="radiogroup" aria-label={t("whoAreYou")}>
        {(["maker", "officer"] as const).map((r) => (
          <button key={r} type="button" role="radio" aria-checked={role === r} className="chip" onClick={() => setRole(r)}>
            {t(r)}
          </button>
        ))}
      </div>
      <div>
        <label className="label" htmlFor="name">
          {t("yourName")}
        </label>
        <input id="name" className="field" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} />
      </div>
      <div>
        <label className="label" htmlFor="pin">
          {t("pin")}
        </label>
        <input
          id="pin"
          className="field tracking-[0.5em]"
          inputMode="numeric"
          pattern="\d{4}"
          maxLength={4}
          autoComplete="off"
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          required
          aria-describedby="pin-hint"
        />
        <p id="pin-hint" className="mt-1 text-sm text-muted">
          {t("pinHint")}
        </p>
      </div>
      <div>
        <label className="label" htmlFor="district">
          {t("district")}
        </label>
        <select id="district" className="field" value={district} onChange={(e) => setDistrict(e.target.value)}>
          {DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {td(d)}
            </option>
          ))}
        </select>
      </div>
      <p className="text-sm text-muted">{t("consent")}</p>
      <Divider />
      <button type="submit" className="btn btn-primary w-full text-lg" disabled={busy || !name.trim() || pin.length !== 4}>
        {t("start")}
      </button>
      <Link href="/onboarding" className="btn btn-ghost w-full">
        {tc("back")}
      </Link>
    </form>
  );
}
