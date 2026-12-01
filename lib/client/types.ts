import type { CallMeta } from "@/lib/ai/types";
import type { ListingOut } from "@/lib/ai/schemas";
import type { PriceInput } from "@/lib/pricing";

export type Locale = "si" | "ta" | "en";
export type Role = "maker" | "officer";

export interface User {
  id: string;
  name: string;
  role: Role;
  district: string;
  locale: Locale;
  officerId?: string;
  pinHash?: string;
}

export interface Settings {
  theme: "system" | "light" | "dark";
  dataSaver: boolean;
  showMascot: boolean;
  reduceMotion: boolean;
  debug: boolean;
  lkrPerUsd: number;
  rateDate: string;
  /** Fetch the LKR/USD rate automatically once a day (default on). Manual edits turn it off. */
  rateAuto: boolean;
  rateSource?: string;
  rateCheckedAt?: string;
}

export const CHECKLIST_STEPS = ["quality", "packaging", "labelling", "registration", "pricing", "shipping", "payment"] as const;
export type ChecklistStep = (typeof CHECKLIST_STEPS)[number];

export interface IdeaSnapshot {
  key: string;
  hs: string;
  title: string;
  why: string;
  firstStep: string;
  difficulty: 1 | 2 | 3;
  costLkr: [number, number];
  priceUsd: [number, number];
  weeksToFirstSale: [number, number];
  growthPct: number | null;
  topBuyers: { iso3: string; iso2: string; name: string; value: number }[];
  sample: boolean;
}

export interface Project {
  id: string;
  userId: string;
  slug: string;
  title: string;
  productKey: string;
  hs: string;
  idea: IdeaSnapshot;
  checklist: Partial<Record<ChecklistStep, boolean>>;
  details?: string;
  materials: string[];
  photo?: string; // compressed product photo (data URL)
  listing?: ListingOut;
  listingStatus?: "pending" | "approved";
  price?: Omit<PriceInput, "lkrPerUsd">;
  priceSaved?: boolean;
  replyApproved?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DraftKind = "listing" | "reply" | "poster" | "animated" | "story";
export type DraftStatus = "pending" | "approved" | "rejected";

export interface Draft {
  id: string;
  userId: string;
  projectId?: string;
  kind: DraftKind;
  title: string;
  /** Text drafts: the editable text. Image drafts: a data URL / blob reference in `media`. */
  text?: string;
  media?: string;
  mediaType?: string;
  data?: unknown;
  status: DraftStatus;
  edited: boolean;
  provider?: string;
  createdAt: string;
  decidedAt?: string;
  history: { action: "created" | "edited" | "approved" | "rejected"; at: string }[];
}

export interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  citations?: { id: string; title: string; heading: string; source_url: string; source_name: string; verified: boolean; placeholder: boolean }[];
  unknown?: boolean;
}

export type SyncOp =
  | { type: "user"; user: User }
  | { type: "project"; project: Omit<Project, "photo"> }
  | { type: "draft"; draft: Omit<Draft, "media"> }
  | { type: "deleteAll"; userId: string };

export interface AppState {
  v: 1;
  user: User | null;
  settings: Settings;
  projects: Project[];
  activeProjectId: string | null;
  drafts: Draft[];
  chats: Record<string, ChatMsg[]>;
  aiLog: (CallMeta & { at: string })[];
  outbox: SyncOp[];
  demoLoaded: boolean;
  /** Last Discover answers and results, so the maker can come back to them. */
  discover?: { input: DiscoverAnswers; ideas: IdeaSnapshot[] };
}

export interface DiscoverAnswers {
  materials: string[];
  skills: string[];
  extra: string;
  district: string;
  hoursPerWeek: number;
  budgetLkr: number;
}
