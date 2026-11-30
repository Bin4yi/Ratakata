"use client";

import { Check, ExternalLink, Send } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { postJson } from "@/lib/client/api";
import { isOffline, offlineCoach } from "@/lib/client/offline-demo";
import { setState, updateProject, useStore } from "@/lib/client/store";
import { CHECKLIST_STEPS, type ChatMsg, type Locale } from "@/lib/client/types";
import { LotusRosette } from "@/components/patterns";
import { AiWait, Card, celebrate, ErrorNote, StepIntro } from "@/components/ui";
import { NoProject, ProjectPicker, useActiveProject } from "@/components/ui/ProjectPicker";

const QUICK = ["register", "pack", "paid"] as const;
const EMPTY: ChatMsg[] = [];

export function Learn() {
  const t = useTranslations("learn");
  const locale = useLocale() as Locale;
  const { project, hydrated } = useActiveProject();
  const chatKey = project?.id ?? "general";
  const chat = useStore((s) => s.chats[chatKey] ?? EMPTY);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Block body on purpose: newer browsers return a Promise from scrollIntoView(), and React would
  // treat a returned value as the effect's cleanup function.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [chat.length, busy]);

  const push = (m: ChatMsg) => setState((s) => ({ ...s, chats: { ...s.chats, [chatKey]: [...(s.chats[chatKey] ?? []), m] } }));

  async function ask(question: string) {
    if (!question.trim() || busy) return;
    setQ("");
    setFailed(null);
    push({ role: "user", content: question });
    setBusy(true);
    try {
      const offline = isOffline() ? offlineCoach(locale, question) : null;
      if (offline) {
        push({ role: "assistant", content: offline.answer, citations: offline.citations, unknown: offline.unknown });
        return;
      }
      if (isOffline()) throw new Error("offline");
      const history = chat.slice(-4).map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
      const res = await postJson<{ answer: string; unknown: boolean; citations: ChatMsg["citations"] }>("/api/ai/coach", { locale, question, product: project?.title, history });
      push({ role: "assistant", content: res.answer, citations: res.citations, unknown: res.unknown });
    } catch {
      setFailed(question);
    } finally {
      setBusy(false);
    }
  }

  function toggle(step: (typeof CHECKLIST_STEPS)[number]) {
    if (!project) return;
    const next = { ...project.checklist, [step]: !project.checklist[step] };
    updateProject(project.id, { checklist: next });
    if (!project.checklist[step] && CHECKLIST_STEPS.every((s) => next[s])) celebrate();
  }

  return (
    <div className="space-y-4">
      <StepIntro mood="learn" title={t("title")} intro={t("intro")} step={2} />
      {/* Reserve space until stored data has loaded, so nothing jumps (CLS). */}
      {!hydrated && <div className="skeleton h-80" aria-hidden="true" />}
      {hydrated && !project && <NoProject />}
      <ProjectPicker />

      {project && (
        <Card title={t("checklist")}>
          <p className="-mt-2 mb-3 text-sm text-muted">{t("checklistFor", { product: project.title })}</p>
          <ul className="space-y-2">
            {CHECKLIST_STEPS.map((s) => {
              const on = Boolean(project.checklist[s]);
              return (
                <li key={s}>
                  <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(s)} className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-3 text-left ${on ? "border-lotus bg-surface-2" : "border-border"}`}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center">
                      {on ? <LotusRosette size={30} className="anim-bloom" /> : <span className="h-6 w-6 rounded-full border-2 border-border" />}
                    </span>
                    <span className={on ? "font-semibold" : ""}>{t(`steps.${s}`)}</span>
                    {on && <Check size={18} className="ml-auto text-leaf-ink" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <Card title={t("coach")} edge={false}>
        <div className="space-y-3" aria-live="polite">
          {!chat.length && <p className="text-sm text-muted">{t("empty")}</p>}
          {chat.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[88%] rounded-2xl px-3 py-2 ${m.role === "user" ? "bg-peacock text-white" : "bg-surface-2"}`}>
                <p className="whitespace-pre-wrap">{m.content}</p>
                {m.citations?.length ? (
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {m.citations.map((c) => (
                      <li key={c.id}>
                        <a href={c.source_url} target="_blank" rel="noopener noreferrer" className="chip min-h-10 text-xs no-underline" title={c.verified ? c.source_name : `${c.source_name} — ${t("notVerified")}`}>
                          <ExternalLink size={14} aria-hidden="true" />
                          <span className="max-w-[14rem] truncate">{c.source_name}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {m.citations?.some((c) => !c.verified) && <p className="mt-1 text-xs text-muted">{t("notVerified")}</p>}
              </div>
            </div>
          ))}
          {busy && <AiWait />}
          {failed && <ErrorNote onRetry={() => ask(failed)} />}
          <div ref={endRef} />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK.map((k) => (
            <button key={k} type="button" className="chip text-left text-sm" onClick={() => ask(t(`quick.${k}`))} disabled={busy}>
              {t(`quick.${k}`)}
            </button>
          ))}
        </div>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(q);
          }}
        >
          <label htmlFor="ask" className="sr-only">
            {t("askPlaceholder")}
          </label>
          <input id="ask" className="field" placeholder={t("askPlaceholder")} value={q} onChange={(e) => setQ(e.target.value)} maxLength={500} />
          <button type="submit" className="btn btn-primary" disabled={busy || !q.trim()} aria-label={t("send")}>
            <Send aria-hidden="true" />
          </button>
        </form>
      </Card>
    </div>
  );
}
