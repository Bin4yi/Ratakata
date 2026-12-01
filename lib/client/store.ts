"use client";

import { useSyncExternalStore } from "react";
import type { CallMeta } from "@/lib/ai/types";
import { CHECKLIST_STEPS, type AppState, type Draft, type Project, type Settings, type SyncOp } from "./types";

/**
 * Offline-first client store. Everything the maker does is saved on the phone first
 * (localStorage), then queued in an outbox and synced to the server when online.
 */
const KEY = "ratakata:v1";

export const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  dataSaver: false,
  showMascot: true,
  reduceMotion: false,
  debug: false,
  lkrPerUsd: Number(process.env.NEXT_PUBLIC_LKR_PER_USD || 300),
  rateDate: process.env.NEXT_PUBLIC_LKR_PER_USD_DATE || "2026-11-30",
  rateAuto: true,
};

const initial: AppState = {
  v: 1,
  user: null,
  settings: DEFAULT_SETTINGS,
  projects: [],
  activeProjectId: null,
  drafts: [],
  chats: {},
  aiLog: [],
  outbox: [],
  demoLoaded: false,
};

let state: AppState = initial;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as AppState;
      state = { ...initial, ...s, settings: { ...DEFAULT_SETTINGS, ...s.settings } };
    }
  } catch {
    /* corrupted storage: start fresh */
  }
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full (usually photos). Drop media from old drafts and try again.
    state = { ...state, drafts: state.drafts.map((d, i) => (i < state.drafts.length - 5 ? { ...d, media: undefined } : d)) };
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* give up silently; in-memory state still works */
    }
  }
}

export function getState() {
  load();
  return state;
}

export function setState(fn: (s: AppState) => AppState) {
  load();
  state = fn(state);
  persist();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

const serverSnapshot = () => initial;

/** React hook: select a slice of the store. Server render uses the empty initial state. */
export function useStore<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(getState()), () => selector(serverSnapshot()));
}

export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

// ---------- helpers ----------
export const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
export const now = () => new Date().toISOString();

export function enqueue(op: SyncOp) {
  setState((s) => ({ ...s, outbox: [...s.outbox.filter((o) => !sameTarget(o, op)), op] }));
}
function sameTarget(a: SyncOp, b: SyncOp) {
  if (a.type !== b.type) return false;
  if (a.type === "project" && b.type === "project") return a.project.id === b.project.id;
  if (a.type === "draft" && b.type === "draft") return a.draft.id === b.draft.id;
  if (a.type === "user" && b.type === "user") return a.user.id === b.user.id;
  return false;
}

export function stepsDone(p: Project): number {
  let n = 1; // Discover is done when the project exists.
  if (CHECKLIST_STEPS.every((s) => p.checklist[s])) n++;
  if (p.listingStatus === "approved") n++;
  if (p.priceSaved && p.replyApproved) n++;
  return n;
}

export function upsertProject(p: Project) {
  const project = { ...p, updatedAt: now() };
  setState((s) => ({ ...s, projects: s.projects.some((x) => x.id === p.id) ? s.projects.map((x) => (x.id === p.id ? project : x)) : [project, ...s.projects] }));
  const { photo: _photo, ...rest } = project;
  void _photo;
  enqueue({ type: "project", project: rest });
}

export function updateProject(id: string, patch: Partial<Project>) {
  const p = getState().projects.find((x) => x.id === id);
  if (p) upsertProject({ ...p, ...patch });
}

export function activeProject(s: AppState): Project | null {
  return s.projects.find((p) => p.id === s.activeProjectId) ?? s.projects[0] ?? null;
}

export function addDraft(d: Omit<Draft, "id" | "createdAt" | "history" | "status" | "edited" | "userId"> & { id?: string }): Draft {
  const draft: Draft = { id: d.id ?? uid(), userId: getState().user?.id ?? "guest", status: "pending", edited: false, createdAt: now(), history: [{ action: "created", at: now() }], ...d };
  setState((s) => ({ ...s, drafts: [draft, ...s.drafts.filter((x) => x.id !== draft.id)] }));
  const { media: _m, ...rest } = draft;
  void _m;
  enqueue({ type: "draft", draft: rest });
  return draft;
}

export function decideDraft(id: string, action: "approved" | "rejected", text?: string) {
  const d = getState().drafts.find((x) => x.id === id);
  if (!d) return;
  const edited = text !== undefined && text !== d.text;
  const history = [...d.history, ...(edited ? [{ action: "edited" as const, at: now() }] : []), { action, at: now() }];
  const next: Draft = { ...d, text: text ?? d.text, status: action, edited: d.edited || edited, decidedAt: now(), history };
  setState((s) => ({ ...s, drafts: s.drafts.map((x) => (x.id === id ? next : x)) }));
  const { media: _m, ...rest } = next;
  void _m;
  enqueue({ type: "draft", draft: rest });

  // Side effects on the project journey.
  if (action === "approved" && d.projectId) {
    if (d.kind === "listing") updateProject(d.projectId, { listingStatus: "approved" });
    if (d.kind === "reply") updateProject(d.projectId, { replyApproved: true });
  }
  return next;
}

export function logAi(meta: CallMeta) {
  setState((s) => ({ ...s, aiLog: [...s.aiLog.slice(-19), { ...meta, at: now() }] }));
}

export function updateSettings(patch: Partial<Settings>) {
  setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function resetAll() {
  const userId = getState().user?.id;
  setState(() => ({ ...initial, settings: getState().settings, outbox: userId ? [{ type: "deleteAll", userId }] : [] }));
}
