"use client";

import { Cpu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useStore } from "@/lib/client/store";

/** "Answered by Gemini / Meta / OpenAI / Demo" — hidden by default, toggled in Settings for judges. */
export function DebugDrawer() {
  const t = useTranslations("debug");
  const log = useStore((s) => s.aiLog);
  const [open, setOpen] = useState(false);
  const last = log.at(-1);
  return (
    <div className="fixed right-3 z-40" style={{ bottom: "calc(92px + env(safe-area-inset-bottom))" }}>
      {open && (
        <div className="card anim-rise mb-2 max-h-[50vh] w-[min(92vw,380px)] overflow-auto p-3 text-sm" role="region" aria-label={t("title")}>
          <h2 className="mb-2 text-base font-bold">{t("title")}</h2>
          {!log.length && <p>{t("none")}</p>}
          <ul className="space-y-2">
            {[...log].reverse().map((c, i) => (
              <li key={i} className="rounded-lg bg-surface-2 p-2">
                <div className="font-semibold">{c.task}</div>
                <div>
                  {t("provider")}: <b>{c.provider}</b> · {t("model")}: {c.model}
                </div>
                <div>
                  {t("latency")}: {(c.latencyMs / 1000).toFixed(1)} s {c.fellBack && <span className="text-clay-ink">· {t("fallback")}</span>}
                </div>
                {c.attempts.length > 1 && <div className="text-xs text-muted">{c.attempts.map((a) => `${a.provider}:${a.ok ? "ok" : "fail"}`).join(" → ")}</div>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <button type="button" onClick={() => setOpen((o) => !o)} className="btn btn-accent ml-auto shadow-lg" aria-expanded={open}>
        <Cpu size={18} aria-hidden="true" />
        {last ? last.provider : "AI"}
      </button>
    </div>
  );
}
