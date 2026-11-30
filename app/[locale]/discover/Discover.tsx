"use client";

import { Camera, ChevronLeft, ChevronRight, ImagePlus, Plus, Sparkles, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { SKILLS } from "@/lib/data/hs-codes";
import { DISTRICTS } from "@/lib/districts";
import { postJson } from "@/lib/client/api";
import { compressImage } from "@/lib/client/image";
import { isOffline, offlineVision } from "@/lib/client/offline-demo";
import { startProject, toSnapshot } from "@/lib/client/projects";
import { setState, useHydrated, useStore } from "@/lib/client/store";
import type { DiscoverAnswers, IdeaSnapshot, Locale } from "@/lib/client/types";
import type { Idea } from "@/lib/services/discover";
import { Wali } from "@/components/mascot/Wali";
import { PetalProgress } from "@/components/patterns";
import { AiWait, celebrate, ErrorNote, GoldenRule, StepIntro } from "@/components/ui";
import { IdeaCard } from "./IdeaCard";
import { Art } from "@/components/ui/Art";

const QUESTIONS = ["photos", "materials", "skills", "extra", "district", "time", "budget"] as const;

/** Remount once local storage is loaded so saved answers and results show up. */
export function Discover() {
  const hydrated = useHydrated();
  return <DiscoverFlow key={hydrated ? "ready" : "ssr"} />;
}

function DiscoverFlow() {
  const t = useTranslations("discover");
  const tc = useTranslations("common");
  const td = useTranslations("districts");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const saved = useStore((s) => s.discover);
  const dataSaver = useStore((s) => s.settings.dataSaver);
  const userDistrict = useStore((s) => s.user?.district);

  const [q, setQ] = useState(0);
  const [photos, setPhotos] = useState<string[]>([]);
  const [answers, setAnswers] = useState<DiscoverAnswers>(() => saved?.input ?? { materials: [], skills: [], extra: "", district: userDistrict || "Kalutara", hoursPerWeek: 10, budgetLkr: 5000 });
  const [newMat, setNewMat] = useState("");
  const [busy, setBusy] = useState<null | "vision" | "ideas">(null);
  const [error, setError] = useState<null | (() => void)>(null);
  const [showResults, setShowResults] = useState(Boolean(saved?.ideas.length));
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);

  const set = (patch: Partial<DiscoverAnswers>) => setAnswers((a) => ({ ...a, ...patch }));

  async function addFiles(files: FileList | null) {
    if (!files) return;
    const room = 4 - photos.length;
    const list = await Promise.all([...files].slice(0, room).map((f) => compressImage(f, { maxSide: dataSaver ? 960 : 1280 })));
    setPhotos((p) => [...p, ...list].slice(0, 4));
  }

  async function runVision() {
    if (!photos.length) return setQ(1);
    setBusy("vision");
    setError(null);
    try {
      const res = isOffline() ? offlineVision(locale) : await postJson<{ materials: { name_en: string; name_local: string }[] }>("/api/ai/vision", { locale, images: photos });
      const names = res.materials.map((m) => (locale === "en" ? m.name_en : `${m.name_local}`));
      set({ materials: Array.from(new Set([...answers.materials, ...names])) });
      setQ(1);
    } catch {
      setError(() => runVision);
    } finally {
      setBusy(null);
    }
  }

  async function findIdeas() {
    setBusy("ideas");
    setError(null);
    try {
      const res = await postJson<{ ideas: Idea[] }>("/api/ai/discover", { locale, ...answers });
      const ideas = res.ideas.map(toSnapshot);
      setState((s) => ({ ...s, discover: { input: answers, ideas } }));
      setShowResults(true);
      window.scrollTo({ top: 0 });
    } catch {
      setError(() => findIdeas);
    } finally {
      setBusy(null);
    }
  }

  function start(idea: IdeaSnapshot) {
    const p = startProject(idea, answers.materials);
    celebrate();
    router.push(`/projects/${p.id}`);
  }

  if (busy) return <AiWait label={busy === "vision" ? t("analysing") : t("matching")} />;
  if (error) return <ErrorNote onRetry={error} />;

  if (showResults && saved?.ideas.length) {
    return (
      <div>
        <section className="mb-4 mt-2 flex items-center gap-3">
          <Wali mood="idea" size="md" priority />
          <div>
            <h1 className="text-2xl font-bold text-primary">{t("resultsTitle")}</h1>
            <p className="text-sm text-muted">{tc("ideasNote")}</p>
          </div>
        </section>
        <ul className="space-y-4">
          {saved.ideas.map((idea, i) => (
            <li key={idea.key}>
              <IdeaCard idea={idea} rank={i + 1} onStart={() => start(idea)} />
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="btn btn-ghost mt-4 w-full"
          onClick={() => {
            setShowResults(false);
            setQ(0);
          }}
        >
          <ChevronLeft aria-hidden="true" /> {tc("back")}
        </button>
      </div>
    );
  }

  const key = QUESTIONS[q];
  const last = q === QUESTIONS.length - 1;

  return (
    <div>
      <StepIntro mood={key === "photos" ? "camera" : "explore"} title={t("title")} intro={t("intro")} step={1} />
      <div className="mb-3 flex items-center justify-between text-sm text-muted">
        <span>{t("stepOf", { n: q + 1, total: QUESTIONS.length })}</span>
        <PetalProgress total={QUESTIONS.length} done={q + 1} label={t("stepOf", { n: q + 1, total: QUESTIONS.length })} />
      </div>

      <div className="card anim-rise p-4" key={key}>
        {key === "photos" && (
          <fieldset>
            <Art name="hero-discover" priority className="mb-3 rounded-xl" alt={t("heroAlt")} />
            <legend className="text-lg font-bold">{t("photosQ")}</legend>
            <p className="mb-3 text-sm text-muted">{t("photosHint")}</p>
            <div className="grid grid-cols-2 gap-2">
              {photos.map((src, i) => (
                <div key={i} className="relative aspect-square overflow-hidden rounded-xl bg-surface-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <button type="button" className="absolute right-1 top-1 grid h-12 w-12 place-items-center rounded-full bg-black/55 text-white" aria-label={t("removePhoto", { n: i + 1 })} onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}>
                    <X aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
            {photos.length < 4 && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" className="btn btn-accent" onClick={() => camRef.current?.click()}>
                  <Camera aria-hidden="true" /> {t("takePhoto")}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => galRef.current?.click()}>
                  <ImagePlus aria-hidden="true" /> {t("addPhoto")}
                </button>
                <input ref={camRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => addFiles(e.target.files)} />
                <input ref={galRef} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => addFiles(e.target.files)} />
              </div>
            )}
          </fieldset>
        )}

        {key === "materials" && (
          <fieldset>
            <legend className="text-lg font-bold">{t("materialsQ")}</legend>
            <p className="mb-3 text-sm text-muted">{t("materialsHint")}</p>
            {!answers.materials.length && <p className="mb-2 text-sm">{t("noMaterials")}</p>}
            <ul className="flex flex-wrap gap-2">
              {answers.materials.map((m) => (
                <li key={m}>
                  <button type="button" className="chip" aria-label={`${m} ✕`} onClick={() => set({ materials: answers.materials.filter((x) => x !== m) })}>
                    {m} <X size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (newMat.trim()) set({ materials: [...answers.materials, newMat.trim()] });
                setNewMat("");
              }}
            >
              <label htmlFor="newmat" className="sr-only">
                {t("addMaterial")}
              </label>
              <input id="newmat" className="field" placeholder={t("addMaterial")} value={newMat} onChange={(e) => setNewMat(e.target.value)} maxLength={60} />
              <button type="submit" className="btn btn-ghost" aria-label={t("addMaterial")}>
                <Plus aria-hidden="true" />
              </button>
            </form>
          </fieldset>
        )}

        {key === "skills" && (
          <fieldset>
            <legend className="mb-3 text-lg font-bold">{t("skillsQ")}</legend>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((s) => {
                const on = answers.skills.includes(s);
                return (
                  <button key={s} type="button" className="chip" aria-pressed={on} onClick={() => set({ skills: on ? answers.skills.filter((x) => x !== s) : [...answers.skills, s] })}>
                    {t(`skills.${s}`)}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {key === "extra" && (
          <div>
            <label htmlFor="extra" className="text-lg font-bold">
              {t("extraQ")}
            </label>
            <textarea id="extra" className="field mt-3 min-h-28" placeholder={t("extraPlaceholder")} value={answers.extra} maxLength={500} onChange={(e) => set({ extra: e.target.value })} />
          </div>
        )}

        {key === "district" && (
          <div>
            <label htmlFor="district" className="text-lg font-bold">
              {t("districtQ")}
            </label>
            <select id="district" className="field mt-3" value={answers.district} onChange={(e) => set({ district: e.target.value })}>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {td(d)}
                </option>
              ))}
            </select>
          </div>
        )}

        {key === "time" && (
          <div>
            <label htmlFor="hours" className="text-lg font-bold">
              {t("timeQ")}
            </label>
            <p className="mt-3 text-2xl font-bold text-primary" aria-live="polite">
              {t("hoursPerWeek", { h: answers.hoursPerWeek })}
            </p>
            <input id="hours" type="range" min={1} max={40} value={answers.hoursPerWeek} onChange={(e) => set({ hoursPerWeek: Number(e.target.value) })} className="mt-2 h-12 w-full accent-[var(--primary)]" />
          </div>
        )}

        {key === "budget" && (
          <div>
            <label htmlFor="budget" className="text-lg font-bold">
              {t("budgetQ")}
            </label>
            <input id="budget" className="field mt-3 text-xl" inputMode="numeric" value={answers.budgetLkr} onChange={(e) => set({ budgetLkr: Number(e.target.value.replace(/\D/g, "")) || 0 })} />
            <div className="mt-3 flex flex-wrap gap-2">
              {[2000, 5000, 10000, 25000].map((v) => (
                <button key={v} type="button" className="chip" aria-pressed={answers.budgetLkr === v} onClick={() => set({ budgetLkr: v })}>
                  {tc("lkr")} {v.toLocaleString()}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-[auto_1fr] gap-2">
        <button type="button" className="btn btn-ghost" onClick={() => setQ((n) => Math.max(0, n - 1))} disabled={q === 0} aria-label={tc("back")}>
          <ChevronLeft aria-hidden="true" />
        </button>
        {last ? (
          <button type="button" className="btn btn-primary text-lg" onClick={findIdeas} disabled={!answers.materials.length && !answers.skills.length}>
            <Sparkles aria-hidden="true" /> {t("findIdeas")}
          </button>
        ) : (
          <button type="button" className="btn btn-primary text-lg" onClick={() => (key === "photos" ? runVision() : setQ((n) => n + 1))}>
            {tc("next")} <ChevronRight aria-hidden="true" />
          </button>
        )}
      </div>
      {saved?.ideas.length ? (
        <button type="button" className="btn btn-ghost mt-2 w-full" onClick={() => setShowResults(true)}>
          {t("resultsTitle")}
        </button>
      ) : null}
      <GoldenRule className="mt-4" />
    </div>
  );
}
