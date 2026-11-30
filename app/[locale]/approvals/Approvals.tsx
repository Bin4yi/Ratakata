"use client";

import { Check, Copy, Download, Pencil, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { getMedia } from "@/lib/client/media-store";
import { decideDraft, useHydrated, useStore } from "@/lib/client/store";
import type { Draft } from "@/lib/client/types";
import { Wali } from "@/components/mascot/Wali";
import { Card, celebrate, GoldenRule } from "@/components/ui";

export function Approvals() {
  const t = useTranslations("approvals");
  const drafts = useStore((s) => s.drafts);
  const hydrated = useHydrated();
  const [justApproved, setJustApproved] = useState<string | null>(null);
  const pending = drafts.filter((d) => d.status === "pending");
  const done = drafts.filter((d) => d.status !== "pending");

  return (
    <div className="space-y-4">
      <section className="mt-2 flex items-center gap-3">
        <Wali mood={justApproved ? "celebrate" : pending.length ? "base" : "sleep"} size="md" priority />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-primary">{t("title")}</h1>
          <p className="text-sm text-muted">{t("intro")}</p>
        </div>
      </section>
      <GoldenRule />
      {hydrated && !drafts.length && <p className="card p-6 text-center text-muted">{t("empty")}</p>}

      {pending.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-bold">
            {t("pending")} ({pending.length})
          </h2>
          <ul className="space-y-3">
            {pending.map((d) => (
              <li key={d.id}>
                <DraftCard
                  draft={d}
                  onApproved={() => {
                    setJustApproved(d.id);
                    setTimeout(() => setJustApproved(null), 3000);
                  }}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {done.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-bold">{t("history")}</h2>
          <ul className="space-y-3">
            {done.map((d) => (
              <li key={d.id}>
                <DraftCard draft={d} stamped={justApproved === d.id} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function useMediaUrl(ref?: string) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!ref) return;
    let u: string | null = null;
    getMedia(ref).then((b) => {
      if (b) {
        u = URL.createObjectURL(b);
        setUrl(u);
      }
    });
    return () => {
      if (u) URL.revokeObjectURL(u);
    };
  }, [ref]);
  return url;
}

function DraftCard({ draft, onApproved, stamped }: { draft: Draft; onApproved?: () => void; stamped?: boolean }) {
  const t = useTranslations("approvals");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(draft.text ?? "");
  const [copied, setCopied] = useState(false);
  const media = useMediaUrl(draft.media);
  const pending = draft.status === "pending";
  const ext = draft.mediaType === "image/gif" ? "gif" : draft.mediaType === "image/webp" ? "webp" : "png";

  function approve() {
    decideDraft(draft.id, "approved", draft.text !== undefined ? text : undefined);
    celebrate();
    onApproved?.();
  }

  return (
    <Card
      title={
        <span className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-bold uppercase text-saffron-ink">{t(`kinds.${draft.kind}`)}</span>
          <span className="text-base">{draft.title}</span>
        </span>
      }
    >
      <p className="-mt-2 mb-2 text-xs text-muted">
        {new Date(draft.decidedAt ?? draft.createdAt).toLocaleString(locale === "en" ? "en-GB" : locale)}
        {draft.edited && ` · ${t("editedNote")}`}
      </p>

      {media && (
        // eslint-disable-next-line @next/next/no-img-element -- local blob preview
        <img src={media} alt={draft.title} className="mx-auto max-h-80 rounded-xl border border-border object-contain" />
      )}

      {draft.text !== undefined &&
        (editing ? (
          <>
            <label htmlFor={`edit-${draft.id}`} className="label text-sm">
              {t("editing")}
            </label>
            <textarea id={`edit-${draft.id}`} lang="en" className="field min-h-48 text-sm" value={text} onChange={(e) => setText(e.target.value)} />
          </>
        ) : (
          <p lang="en" className="max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-surface-2 p-3 text-sm">
            {draft.text}
          </p>
        ))}

      {pending ? (
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button type="button" className="btn btn-primary anim-bell col-span-3" onClick={approve}>
            <Check aria-hidden="true" /> {tc("approve")}
          </button>
          {draft.text !== undefined && (
            <button type="button" className="btn btn-ghost col-span-2" onClick={() => setEditing((e) => !e)}>
              <Pencil aria-hidden="true" /> {tc("edit")}
            </button>
          )}
          <button type="button" className={`btn btn-ghost ${draft.text !== undefined ? "" : "col-span-3"}`} onClick={() => decideDraft(draft.id, "rejected")}>
            <X aria-hidden="true" /> {tc("reject")}
          </button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {draft.status === "approved" ? (
            <span className={`${stamped ? "anim-stamp anim-bell" : ""} inline-block -rotate-6 rounded-lg border-[3px] border-primary px-3 py-1 font-display font-bold uppercase text-primary`}>{t("approvedStamp")}</span>
          ) : (
            <span className="rounded-lg border-2 border-border px-3 py-1 font-semibold text-muted">{t("rejected")}</span>
          )}
          {draft.status === "approved" && media && (
            <a href={media} download={`ratakata-${draft.kind}-${draft.id.slice(0, 6)}.${ext}`} className="btn btn-accent ml-auto">
              <Download aria-hidden="true" /> {tc("download")}
            </a>
          )}
          {draft.status === "approved" && draft.text && (
            <button
              type="button"
              className="btn btn-ghost ml-auto"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(draft.text!);
                  setCopied(true);
                } catch {}
              }}
            >
              <Copy aria-hidden="true" /> {copied ? tc("copied") : tc("copy")}
            </button>
          )}
        </div>
      )}
    </Card>
  );
}
