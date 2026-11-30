"use client";

import { AlertTriangle, ClipboardCheck, ShieldAlert, ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import kamala from "@/data/demo/kamala.json";
import { postJson } from "@/lib/client/api";
import { isOffline, offlineReply, offlineScam } from "@/lib/client/offline-demo";
import { addDraft, decideDraft, useStore } from "@/lib/client/store";
import type { Locale, Project } from "@/lib/client/types";
import { calculatePrice, DEFAULT_PRICE_INPUT } from "@/lib/pricing";
import { Wali } from "@/components/mascot/Wali";
import { AiWait, Card, celebrate, ErrorNote, GoldenRule } from "@/components/ui";

type Risk = "low" | "medium" | "high";
interface ScamRes {
  risk: Risk;
  reasons: string[];
  rules: { risk: Risk; score: number; matched: string[] };
  ai: { risk: Risk; red_flags: string[] };
}
interface ReplyRes {
  translation: string;
  reply_en: string;
  reply_local: string;
}

const RISK_STYLE: Record<Risk, { Icon: typeof ShieldCheck; cls: string }> = {
  low: { Icon: ShieldCheck, cls: "border-leaf text-leaf-ink" },
  medium: { Icon: AlertTriangle, cls: "border-saffron text-saffron-ink" },
  high: { Icon: ShieldAlert, cls: "border-maroon text-primary" },
};

export function BuyerHelper({ project }: { project: Project | null }) {
  const t = useTranslations("sell");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const demo = useStore((s) => s.demoLoaded);
  const debug = useStore((s) => s.settings.debug);
  const user = useStore((s) => s.user);
  const lkrPerUsd = useStore((s) => s.settings.lkrPerUsd);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [scam, setScam] = useState<ScamRes | null>(null);
  const [reply, setReply] = useState<ReplyRes | null>(null);
  const [text, setText] = useState("");
  const [approved, setApproved] = useState(false);

  async function check() {
    if (msg.trim().length < 3) return;
    setBusy(true);
    setErr(false);
    setApproved(false);
    try {
      const price = calculatePrice({ ...(project?.price ?? DEFAULT_PRICE_INPUT), lkrPerUsd }).fairUsd;
      const offline = isOffline();
      const [s, r] = offline
        ? [offlineScam(locale, msg), offlineReply(locale, msg)]
        : await Promise.all([
            postJson<ScamRes>("/api/ai/scam-check", { locale, message: msg }),
            postJson<ReplyRes>("/api/ai/buyer-reply", { locale, message: msg, productName: project?.title, priceUsd: price || undefined, makerName: user?.name }),
          ]);
      if (!r) throw new Error("offline");
      setScam(s);
      setReply(r);
      setText(r.reply_en);
    } catch {
      setErr(true);
    } finally {
      setBusy(false);
    }
  }

  async function approveAndCopy() {
    if (!reply) return;
    const d = addDraft({ kind: "reply", projectId: project?.id, title: msg.slice(0, 60), text: reply.reply_en, data: { buyerMessage: msg, risk: scam?.risk } });
    decideDraft(d.id, "approved", text);
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    setApproved(true);
    celebrate();
  }

  const style = scam ? RISK_STYLE[scam.risk] : null;
  return (
    <Card title={t("buyer")}>
      <p className="-mt-2 mb-3 text-sm text-muted">{t("buyerHint")}</p>
      {demo && (
        <div className="mb-2 flex flex-wrap gap-2">
          <button type="button" className="chip text-sm" onClick={() => setMsg(kamala.buyerMessages.scam)}>
            Demo 1
          </button>
          <button type="button" className="chip text-sm" onClick={() => setMsg(kamala.buyerMessages.genuine)}>
            Demo 2
          </button>
        </div>
      )}
      <label htmlFor="buyer-msg" className="sr-only">
        {t("pastePlaceholder")}
      </label>
      <textarea id="buyer-msg" lang="en" className="field min-h-32" placeholder={t("pastePlaceholder")} value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={3000} />
      <button type="button" className="btn btn-primary mt-3 w-full" onClick={check} disabled={busy || msg.trim().length < 3}>
        {t("check")}
      </button>

      {busy && <AiWait />}
      {err && <ErrorNote onRetry={check} />}

      {scam && style && !busy && (
        <section className={`anim-rise mt-4 rounded-2xl border-2 p-4 ${style.cls}`} aria-live="assertive">
          <div className="flex items-center gap-3">
            {scam.risk === "high" ? <Wali mood="warning" size="md" /> : <style.Icon size={36} aria-hidden="true" />}
            <div>
              <p className="text-sm text-muted">{t("scam")}</p>
              <p className="text-xl font-bold">{t(`risk.${scam.risk}`)}</p>
            </div>
          </div>
          {scam.risk === "high" && <p className="mt-2 font-semibold">{t("highWarning")}</p>}
          {scam.reasons.length > 0 && (
            <>
              <h3 className="mt-3 text-sm font-bold text-text">{t("reasons")}</h3>
              <ul className="list-disc pl-5 text-sm text-text">
                {scam.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </>
          )}
          {debug && (
            <p className="mt-2 text-xs text-muted">
              {t("ruleCheck")}: {scam.rules.risk} ({scam.rules.matched.join(", ") || "—"}) · {t("aiCheck")}: {scam.ai.risk}
            </p>
          )}
        </section>
      )}

      {reply && !busy && (
        <div className="mt-4 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-saffron-ink">{t("translation")}</h3>
            <p className="rounded-xl bg-surface-2 p-3 text-sm">{reply.translation}</p>
          </div>
          <div>
            <label htmlFor="reply" className="text-sm font-bold text-saffron-ink">
              {t("draftReply")}
            </label>
            <textarea id="reply" lang="en" className="field mt-1 min-h-32" value={text} onChange={(e) => setText(e.target.value)} disabled={approved} />
          </div>
          {locale !== "en" && (
            <div>
              <h3 className="text-sm font-bold text-saffron-ink">{t("replyMeaning")}</h3>
              <p className="rounded-xl bg-surface-2 p-3 text-sm">{reply.reply_local}</p>
            </div>
          )}
          <GoldenRule />
          {approved ? (
            <p className="anim-stamp mx-auto flex w-fit items-center gap-2 rounded-xl border-4 border-primary px-4 py-2 text-lg font-bold text-primary">
              <ClipboardCheck aria-hidden="true" /> {tc("copied")}
            </p>
          ) : (
            <button type="button" className="btn btn-accent w-full text-lg" onClick={approveAndCopy}>
              <ClipboardCheck aria-hidden="true" /> {t("approveCopy")}
            </button>
          )}
        </div>
      )}
    </Card>
  );
}
