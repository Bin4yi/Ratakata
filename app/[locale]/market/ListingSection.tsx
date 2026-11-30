"use client";

import { Camera, Lock, PenLine } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { ListingOut } from "@/lib/ai/schemas";
import { postJson } from "@/lib/client/api";
import { compressImage } from "@/lib/client/image";
import { listingToText } from "@/lib/client/listing-text";
import { isOffline, offlineListing } from "@/lib/client/offline-demo";
import { addDraft, updateProject, useStore } from "@/lib/client/store";
import type { Locale, Project } from "@/lib/client/types";
import { AiWait, Card, ErrorNote } from "@/components/ui";

export function ListingSection({ project }: { project: Project }) {
  const t = useTranslations("market");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const user = useStore((s) => s.user);
  const [details, setDetails] = useState(project.details ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function addPhoto(files: FileList | null) {
    if (!files?.[0]) return;
    const photo = await compressImage(files[0], { maxSide: 1280, maxBytes: 250_000 });
    updateProject(project.id, { photo });
  }

  async function generate() {
    setBusy(true);
    setErr(false);
    updateProject(project.id, { details });
    try {
      const body = { locale, productKey: project.productKey, productName: project.title, details, makerName: user?.name ?? "Maker", district: user?.district ?? "", materials: project.materials, images: project.photo ? [project.photo] : [] };
      const res = isOffline() && project.productKey === "sari_tote" ? offlineListing(locale) : await postJson<{ listing: ListingOut }>("/api/ai/listing", body);
      const l = res.listing;
      updateProject(project.id, { listing: l, listingStatus: "pending" });
      addDraft({ kind: "listing", projectId: project.id, title: l.title, text: listingToText(l), data: l, provider: res.meta?.provider });
    } catch {
      setErr(true);
    } finally {
      setBusy(false);
    }
  }

  const l = project.listing;
  return (
    <Card title={t("listing")}>
      <p className="-mt-2 mb-3 text-sm text-muted">{t("listingHint")}</p>

      <div className="mb-3 flex items-center gap-3">
        {project.photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- local data URL
          <img src={project.photo} alt="" className="h-20 w-20 rounded-xl object-cover" />
        ) : (
          <span className="grid h-20 w-20 place-items-center rounded-xl bg-surface-2 text-muted">
            <Camera aria-hidden="true" />
          </span>
        )}
        <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
          <Camera aria-hidden="true" /> {t("addProductPhoto")}
        </button>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => addPhoto(e.target.files)} />
      </div>

      <label htmlFor="details" className="label">
        {t("detailsL")}
      </label>
      <textarea id="details" className="field min-h-24" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={800} />

      {busy ? (
        <AiWait />
      ) : err ? (
        <ErrorNote onRetry={generate} />
      ) : (
        <button type="button" className="btn btn-primary mt-3 w-full" onClick={generate}>
          <PenLine aria-hidden="true" /> {t("makeListing")}
        </button>
      )}

      {l && !busy && (
        <div className="mt-4 space-y-3">
          <p className={`flex items-center gap-2 rounded-xl p-3 text-sm font-semibold ${project.listingStatus === "approved" ? "bg-surface-2 text-leaf-ink" : "bg-surface-2 text-clay-ink"}`}>
            <Lock size={16} aria-hidden="true" />
            {project.listingStatus === "approved" ? t("listing") + " ✓" : tc("needsApproval")}
            {project.listingStatus !== "approved" && (
              <Link href="/approvals" className="ml-auto underline">
                {tc("openApprovals")}
              </Link>
            )}
          </p>
          <div className={`grid gap-3 ${locale === "en" ? "" : "md:grid-cols-2"}`}>
            <ListingView heading={t("english")} lang="en" l={l} tags={l.tags} />
            {locale !== "en" && <ListingView heading={t("yours")} lang={locale} l={l.local} />}
          </div>
        </div>
      )}
    </Card>
  );
}

function ListingView({ heading, l, tags, lang }: { heading: string; lang: string; l: { title: string; description: string; bullets: string[]; story: string; caption: string }; tags?: string[] }) {
  const t = useTranslations("market");
  return (
    <article lang={lang} className="rounded-xl border border-border p-3">
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-saffron-ink">{heading}</h3>
      <p className="text-xs text-muted">{t("titleL")}</p>
      <p className="mb-2 font-bold">{l.title}</p>
      <p className="text-xs text-muted">{t("descriptionL")}</p>
      <p className="mb-2 whitespace-pre-wrap text-sm">{l.description}</p>
      <p className="text-xs text-muted">{t("featuresL")}</p>
      <ul className="mb-2 list-disc pl-5 text-sm">
        {l.bullets.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
      {tags && (
        <>
          <p className="text-xs text-muted">{t("tagsL")}</p>
          <ul className="mb-2 flex flex-wrap gap-1">
            {tags.map((tg) => (
              <li key={tg} className="rounded-full bg-surface-2 px-2 py-0.5 text-xs">
                {tg}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="text-xs text-muted">{t("storyL")}</p>
      <p className="mb-2 text-sm italic">{l.story}</p>
      <p className="text-xs text-muted">{t("captionL")}</p>
      <p className="text-sm font-semibold">{l.caption}</p>
    </article>
  );
}
