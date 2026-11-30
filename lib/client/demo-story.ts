"use client";

import kamala from "@/data/demo/kamala.json";
import { listingToText } from "./listing-text";
import { addDraft, enqueue, getState, now, setState, upsertProject } from "./store";
import type { IdeaSnapshot, Locale, Project, User } from "./types";

/**
 * "Load demo story": fills every step with Kamala from Kalutara (fictional), so a stage demo
 * works in one tap and keeps working offline afterwards.
 * State after loading: Discover done (3 ideas), checklist 5/7 ticked, listing waiting for
 * approval, price saved, demo buyer messages ready in Sell.
 */
const IDS = { user: "demo-kamala-0001", project: "demo-kamala-sari-tote" };

const BASE: Record<string, Omit<IdeaSnapshot, "title" | "why" | "firstStep" | "key">> = {
  sari_tote: { hs: "420222", difficulty: 1, costLkr: [250, 600], priceUsd: [15, 35], weeksToFirstSale: [3, 8], growthPct: null, topBuyers: [], sample: false },
  coir_pots: { hs: "460219", difficulty: 1, costLkr: [80, 200], priceUsd: [4, 12], weeksToFirstSale: [4, 10], growthPct: null, topBuyers: [], sample: false },
  coconut_shell_bowl: { hs: "960200", difficulty: 1, costLkr: [100, 300], priceUsd: [6, 18], weeksToFirstSale: [4, 10], growthPct: null, topBuyers: [], sample: false },
};

async function photoDataUrl(): Promise<string | undefined> {
  try {
    const blob = await (await fetch("/demo/kamala-tote-demo.jpg")).blob();
    return await new Promise((r) => {
      const fr = new FileReader();
      fr.onload = () => r(fr.result as string);
      fr.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

export async function loadDemoStory(locale: Locale) {
  const ideas: IdeaSnapshot[] = await Promise.all(
    kamala.discover[locale].map(async (i) => {
      const base = BASE[i.key];
      try {
        const r = await fetch(`/api/trends?key=${i.key}`);
        const d = (await r.json()) as { trend: { growthPct: number | null; topBuyers: IdeaSnapshot["topBuyers"]; sample: boolean } };
        return { ...base, key: i.key, title: i.title, why: i.why, firstStep: i.first_step, growthPct: d.trend.growthPct, topBuyers: d.trend.topBuyers.slice(0, 3), sample: d.trend.sample };
      } catch {
        return { ...base, key: i.key, title: i.title, why: i.why, firstStep: i.first_step };
      }
    }),
  );

  const existing = getState().user;
  const user: User = existing ?? { id: IDS.user, name: kamala.profile.name, role: "maker", district: kamala.profile.district, locale };
  const listing = { ...kamala.listing, local: locale === "en" ? { title: kamala.listing.title, description: kamala.listing.description, bullets: kamala.listing.bullets, story: kamala.listing.story, caption: kamala.listing.caption } : kamala.listing.local[locale] };

  const project: Project = {
    id: IDS.project,
    userId: user.id,
    slug: "kamala-sari-tote",
    title: ideas[0].title,
    productKey: "sari_tote",
    hs: "420222",
    idea: ideas[0],
    checklist: { quality: true, packaging: true, labelling: true, registration: true, pricing: true },
    details: "Lined tote bag sewn from a pre-loved silk sari, double-stitched handles.",
    materials: kamala.vision[locale].map(([en, local]) => (locale === "en" ? en : local)),
    photo: await photoDataUrl(),
    listing,
    listingStatus: "pending",
    price: kamala.price,
    priceSaved: true,
    createdAt: now(),
    updatedAt: now(),
  };

  setState((s) => ({
    ...s,
    user,
    demoLoaded: true,
    activeProjectId: project.id,
    discover: {
      input: { materials: project.materials, skills: kamala.profile.skills, extra: kamala.profile.extra, district: kamala.profile.district, hoursPerWeek: kamala.profile.hoursPerWeek, budgetLkr: kamala.profile.budgetLkr },
      ideas,
    },
    drafts: s.drafts.filter((d) => d.projectId !== project.id),
  }));
  if (!existing) enqueue({ type: "user", user });
  upsertProject(project);
  addDraft({ id: "demo-kamala-listing", kind: "listing", projectId: project.id, title: listing.title, text: listingToText(listing), data: listing, provider: "demo" });
  return project;
}
