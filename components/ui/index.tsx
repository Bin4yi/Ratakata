"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Lock, ShieldCheck, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Liyawela, LotusRosette, PalapethiEdge, VineCircuit } from "@/components/patterns";
import { Wali, type WaliMood } from "@/components/mascot/Wali";
import { useReducedMotion } from "@/lib/client/hooks";

/** Page header for each journey step: Wali step animation + title + intro. */
export function StepIntro({ mood, title, intro, step }: { mood: WaliMood; title: string; intro: string; step?: number }) {
  return (
    <section className="relative mb-4 mt-2 flex items-center gap-3">
      <Wali mood={mood} size="md" priority />
      <div className="min-w-0 flex-1">
        {step && <p className="text-sm font-semibold text-saffron-ink">{`${step} / 4`}</p>}
        <h1 className="text-2xl font-bold leading-tight text-primary">{title}</h1>
        <p className="mt-1 text-[0.95rem] text-muted">{intro}</p>
      </div>
    </section>
  );
}

export function Card({ children, className = "", title, action, edge = true }: { children: React.ReactNode; className?: string; title?: React.ReactNode; action?: React.ReactNode; edge?: boolean }) {
  return (
    <section className={`card relative overflow-hidden ${className}`}>
      {edge && <PalapethiEdge className="absolute inset-x-0 top-0 h-2.5 w-full" />}
      <div className="p-4 pt-5">
        {(title || action) && (
          <div className="mb-3 flex items-start justify-between gap-2">
            {title && <h2 className="text-lg font-bold leading-snug">{title}</h2>}
            {action}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

export function Divider() {
  return <Liyawela className="my-4 h-4 w-full text-saffron opacity-70" />;
}

/** Spinner for short waits; Wali "thinking" (with the vine-to-circuit motif) after 1 s. */
export function AiWait({ label }: { label?: string }) {
  const t = useTranslations("common");
  const [long, setLong] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setLong(true), 1000);
    return () => clearTimeout(id);
  }, []);
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-2 py-6 text-center">
      {long ? <Wali mood="thinking" size="lg" /> : <LotusRosette size={56} spinning />}
      {long && <VineCircuit className="h-8 w-48" />}
      <p className="font-semibold">{label ?? t("aiThinking")}</p>
    </div>
  );
}

/** Falling lotus petals (max 24, 2 s). Skipped with reduced motion via CSS. */
export function celebrate() {
  if (typeof document === "undefined") return;
  if (document.documentElement.classList.contains("reduce-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 24; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    p.style.left = `${Math.random() * 100}vw`;
    p.style.animationDelay = `${Math.random() * 0.6}s`;
    p.style.setProperty("--dx", `${(Math.random() - 0.5) * 120}px`);
    p.style.background = i % 3 === 0 ? "var(--saffron)" : "var(--lotus)";
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 2800);
  }
}

/** "The AI prepares, you approve" note with a shield + lock icon. */
export function GoldenRule({ className = "" }: { className?: string }) {
  const t = useTranslations("common");
  return (
    <p className={`flex items-start gap-2 rounded-xl border border-border bg-surface-2 p-3 text-sm ${className}`}>
      <span className="relative mt-0.5 shrink-0 text-peacock dark:text-link">
        <ShieldCheck size={22} aria-hidden="true" />
        <Lock size={10} aria-hidden="true" className="absolute -bottom-0.5 -right-0.5" />
      </span>
      <span>{t("goldenRule")}</span>
    </p>
  );
}

export function SampleBadge({ sample }: { sample: boolean }) {
  const t = useTranslations("common");
  if (!sample) return null;
  return <span className="rounded-full bg-[#8b4520] px-2 py-0.5 text-xs font-bold text-white">{t("sampleData")}</span>;
}

/** Bottom sheet built on Radix Dialog (accessible focus trap, Esc to close). */
export function Sheet({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; children: React.ReactNode }) {
  const t = useTranslations("common");
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content className="glass anim-sheet pb-safe fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88dvh] max-w-2xl overflow-auto rounded-t-3xl border border-border p-4">
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-border" aria-hidden="true" />
          <div className="mb-3 flex items-center justify-between gap-2">
            <Dialog.Title className="text-lg font-bold">{title}</Dialog.Title>
            <Dialog.Close className="grid h-12 w-12 place-items-center rounded-full" aria-label={t("close")}>
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">{title}</Dialog.Description>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Count-up number (trend growth %, prices). Jumps straight to the value with reduced motion. */
export function CountUp({ value, decimals = 0, prefix = "", suffix = "" }: { value: number; decimals?: number; prefix?: string; suffix?: string }) {
  const [n, setN] = useState(0);
  const ref = useRef<number>(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const start = performance.now();
    const from = ref.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 900);
      const eased = 1 - Math.pow(1 - k, 3);
      setN(from + (value - from) * eased);
      if (k < 1) raf = requestAnimationFrame(tick);
      else ref.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);
  return (
    <span>
      {prefix}
      {(reduce ? value : n).toFixed(decimals)}
      {suffix}
    </span>
  );
}

export function flag(iso2: string) {
  if (!/^[A-Z]{2}$/.test(iso2)) return "🌐";
  return String.fromCodePoint(...[...iso2].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export function ErrorNote({ onRetry }: { onRetry?: () => void }) {
  const t = useTranslations("common");
  return (
    <div role="alert" className="flex flex-col items-center gap-2 py-4 text-center">
      <Wali mood="oops" size="md" />
      <p>{t("error")}</p>
      {onRetry && (
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          {t("retry")}
        </button>
      )}
    </div>
  );
}
