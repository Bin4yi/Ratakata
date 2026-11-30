"use client";

import { Clapperboard, Images, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { putMedia } from "@/lib/client/media-store";
import { addDraft, uid, useStore } from "@/lib/client/store";
import type { Project } from "@/lib/client/types";
import { AiWait, Card, ErrorNote } from "@/components/ui";

const STATIC = ["square", "story", "facebook"] as const;
const ANIM = ["reveal", "kenburns", "wali"] as const;

async function render(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.blob();
}

export function PosterSection({ project }: { project: Project }) {
  const t = useTranslations("market");
  const tc = useTranslations("common");
  const user = useStore((s) => s.user);
  // Select the stable array, then filter: a selector that returns a new array on every read
  // makes useSyncExternalStore loop forever.
  const allDrafts = useStore((s) => s.drafts);
  const drafts = useMemo(() => allDrafts.filter((d) => d.projectId === project.id && (d.kind === "poster" || d.kind === "animated")), [allDrafts, project.id]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<null | (() => void)>(null);
  const [anim, setAnim] = useState<(typeof ANIM)[number]>("reveal");
  const [size, setSize] = useState<"square" | "story">("square");
  const caption = project.listing?.caption;

  async function makeStatic() {
    if (!project.photo || !caption) return;
    setBusy(true);
    setErr(null);
    try {
      for (const template of STATIC) {
        const blob = await render("/api/poster", { template, photo: project.photo, caption, maker: user?.name ?? "", district: user?.district ?? "" });
        const id = uid();
        const media = await putMedia(id, blob);
        addDraft({ id, kind: "poster", projectId: project.id, title: `${t(`templates.${template}`)} — ${project.title}`, media, mediaType: "image/png", data: { template } });
      }
    } catch {
      setErr(() => makeStatic);
    } finally {
      setBusy(false);
    }
  }

  async function makeAnimated() {
    if (!project.photo || !caption) return;
    setBusy(true);
    setErr(null);
    try {
      for (const format of ["gif", "webp"] as const) {
        const blob = await render("/api/poster/animated", { template: anim, size, format, photo: project.photo, caption });
        const id = uid();
        const media = await putMedia(id, blob);
        addDraft({ id, kind: "animated", projectId: project.id, title: `${t(`templates.${anim}`)} (${format.toUpperCase()}, ${size}) — ${project.title}`, media, mediaType: blob.type, data: { template: anim, size, format } });
      }
    } catch {
      setErr(() => makeAnimated);
    } finally {
      setBusy(false);
    }
  }

  const ready = Boolean(project.photo && caption);
  return (
    <Card title={t("posters")}>
      <p className="-mt-2 mb-3 text-sm text-muted">{t("postersHint")}</p>
      {!ready && <p className="rounded-xl bg-surface-2 p-3 text-sm">{!caption ? t("needListing") : t("addProductPhoto")}</p>}
      {busy ? (
        <AiWait label={tc("loading")} />
      ) : err ? (
        <ErrorNote onRetry={err} />
      ) : (
        <>
          <button type="button" className="btn btn-primary w-full" disabled={!ready} onClick={makeStatic}>
            <Images aria-hidden="true" /> {t("makePosters")}
          </button>

          <h3 className="mb-1 mt-5 font-bold">{t("animated")}</h3>
          <p className="mb-2 text-sm text-muted">{t("animatedHint")}</p>
          <div className="mb-2 flex flex-wrap gap-2" role="radiogroup" aria-label={t("animated")}>
            {ANIM.map((a) => (
              <button key={a} type="button" role="radio" aria-checked={anim === a} className="chip" onClick={() => setAnim(a)}>
                {t(`templates.${a}`)}
              </button>
            ))}
          </div>
          <div className="mb-3 flex flex-wrap gap-2" role="radiogroup" aria-label="size">
            {(["square", "story"] as const).map((s) => (
              <button key={s} type="button" role="radio" aria-checked={size === s} className="chip" onClick={() => setSize(s)}>
                {t(`templates.${s}`)}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-accent w-full" disabled={!ready} onClick={makeAnimated}>
            <Clapperboard aria-hidden="true" /> {t("makeAnimated")}
          </button>
        </>
      )}
      {drafts.length > 0 && (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-surface-2 p-3 text-sm">
          <Lock size={16} aria-hidden="true" />
          {drafts.filter((d) => d.status === "pending").length} · {tc("sentToApprovals")}
          <Link href="/approvals" className="ml-auto whitespace-nowrap underline">
            {tc("openApprovals")}
          </Link>
        </p>
      )}
    </Card>
  );
}
