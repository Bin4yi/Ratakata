"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import manifest from "@/public/assets/wali/manifest.json";
import { useReducedMotion } from "@/lib/client/hooks";
import { useStore } from "@/lib/client/store";
import { LotusRosette } from "@/components/patterns";

export type WaliMood =
  | "base" | "wave" | "thinking" | "celebrate" | "warning" | "idea"
  | "explore" | "learn" | "market" | "ship"
  | "camera" | "listen" | "handshake" | "oops" | "sleep" | "language";

const SIZES = { sm: 48, md: 96, lg: 160 } as const;

type Entry = { still: string; stillSm?: string; stillMd?: string; webp?: string; webpMd?: string; webpSm?: string; gif?: string; w: number; h: number; webpKb?: number };
const MOODS = (manifest as { moods: Record<string, Entry> }).moods;

/**
 * Wali the Sri Lanka junglefowl.
 * - Shows the still PNG first; swaps to the animated WebP only when on screen (IntersectionObserver).
 * - Still image when reduced motion or Data Saver is on, and while the tab is hidden.
 * - Hidden entirely when "Show mascot" is off.
 */
export function Wali({ mood, size = "md", label, className = "", priority = false }: { mood: WaliMood; size?: keyof typeof SIZES; label?: string; className?: string; priority?: boolean }) {
  const t = useTranslations("wali");
  const show = useStore((s) => s.settings.showMascot);
  const dataSaver = useStore((s) => s.settings.dataSaver);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  const entry = MOODS[mood];
  const px = SIZES[size];
  const alt = label ?? t(mood);
  const canAnimate = Boolean(entry?.webp) && !dataSaver && !reduced;

  useEffect(() => {
    if (!canAnimate || !ref.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(ref.current);
    const onVis = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [canAnimate]);

  if (!show) return null;

  const style = { width: px, height: px, maxWidth: "45vw", maxHeight: "45vw" };
  if (!entry) {
    // Art not generated yet: a lotus stands in so layouts never break.
    return (
      <span ref={ref} className={`inline-grid shrink-0 place-items-center ${className}`} style={style} role="img" aria-label={alt}>
        <LotusRosette size={Math.round(px * 0.8)} spinning={mood === "thinking"} />
      </span>
    );
  }
  const anim = size === "sm" ? entry.webpSm ?? entry.webp : size === "md" ? entry.webpMd ?? entry.webp : entry.webp;
  const still = size === "sm" ? entry.stillSm ?? entry.still : size === "md" ? entry.stillMd ?? entry.still : entry.still;
  const src = canAnimate && visible && pageVisible ? anim! : still;
  return (
    <span ref={ref} className={`inline-block shrink-0 ${className}`} style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny local art; next/image adds JS and no benefit here */}
      <img src={src} alt={alt} width={px} height={px} loading={priority ? "eager" : "lazy"} decoding="async" className="h-full w-full object-contain" draggable={false} />
    </span>
  );
}
