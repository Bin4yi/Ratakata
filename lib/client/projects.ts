"use client";

import type { Idea } from "@/lib/services/discover";
import { getState, now, setState, uid, upsertProject } from "./store";
import type { IdeaSnapshot, Project } from "./types";

export function toSnapshot(i: Idea): IdeaSnapshot {
  return {
    key: i.key,
    hs: i.hs,
    title: i.title,
    why: i.why,
    firstStep: i.firstStep,
    difficulty: i.difficulty,
    costLkr: i.costLkr,
    priceUsd: i.priceUsd,
    weeksToFirstSale: i.weeksToFirstSale,
    growthPct: i.trend.growthPct,
    topBuyers: i.trend.topBuyers.slice(0, 3),
    sample: i.trend.sample,
  };
}

function slugify(s: string) {
  const ascii = s
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
  return ascii || "maker";
}

/** "Start this journey": turns an idea into a Project saved on the phone (and synced later). */
export function startProject(idea: IdeaSnapshot, materials: string[], opts: { id?: string; slug?: string } = {}): Project {
  const s = getState();
  const userId = s.user?.id ?? "guest";
  const project: Project = {
    id: opts.id ?? uid(),
    userId,
    slug: opts.slug ?? `${slugify(s.user?.name ?? "maker")}-${idea.key.replace(/_/g, "-")}-${Math.random().toString(36).slice(2, 6)}`,
    title: idea.title,
    productKey: idea.key,
    hs: idea.hs,
    idea,
    checklist: {},
    materials,
    createdAt: now(),
    updatedAt: now(),
  };
  upsertProject(project);
  setState((st) => ({ ...st, activeProjectId: project.id }));
  return project;
}
