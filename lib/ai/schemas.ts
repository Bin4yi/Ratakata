import { z } from "zod";

/** zod schemas for every API input and every AI JSON output. */
export const LocaleSchema = z.enum(["si", "ta", "en"]);
export type LocaleCode = z.infer<typeof LocaleSchema>;

const dataUrl = z.string().regex(/^data:image\/(jpeg|png|webp);base64,/).max(700_000);

// ---------- Step 1: Discover ----------
export const VisionOut = z.object({
  materials: z
    .array(z.object({ name_en: z.string().min(1).max(60), name_local: z.string().min(1).max(80) }))
    .max(12),
});
export type VisionOut = z.infer<typeof VisionOut>;

export const VisionIn = z.object({ locale: LocaleSchema, images: z.array(dataUrl).min(1).max(4) });

export const DiscoverIn = z.object({
  locale: LocaleSchema,
  materials: z.array(z.string().min(1).max(80)).max(20),
  skills: z.array(z.string().max(30)).max(12),
  extra: z.string().max(500).optional().default(""),
  district: z.string().max(40),
  hoursPerWeek: z.number().min(1).max(80),
  budgetLkr: z.number().min(0).max(10_000_000),
});
export type DiscoverIn = z.infer<typeof DiscoverIn>;

export const DiscoverOut = z.object({
  ideas: z
    .array(
      z.object({
        key: z.string(),
        title: z.string().min(2).max(90),
        why: z.string().min(10).max(600),
        first_step: z.string().min(5).max(300),
      }),
    )
    .length(3),
});
export type DiscoverOut = z.infer<typeof DiscoverOut>;

// ---------- Step 2: Coach ----------
export const CoachIn = z.object({
  locale: LocaleSchema,
  question: z.string().min(2).max(500),
  product: z.string().max(80).optional(),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).max(6).optional().default([]),
});
export const CoachOut = z.object({
  answer: z.string().min(2).max(1500),
  citations: z.array(z.string()).max(5),
  unknown: z.boolean(),
});
export type CoachOut = z.infer<typeof CoachOut>;

// ---------- Step 3: Listing ----------
export const ListingIn = z.object({
  locale: LocaleSchema,
  productKey: z.string(),
  productName: z.string().max(90),
  details: z.string().max(800).optional().default(""),
  makerName: z.string().max(60),
  district: z.string().max(40),
  materials: z.array(z.string().max(80)).max(12).default([]),
  images: z.array(dataUrl).max(2).optional().default([]),
});
const ListingCore = z.object({
  title: z.string().min(5).max(80),
  description: z.string().min(40).max(1500),
  bullets: z.array(z.string().min(3).max(160)).min(3).max(6),
  story: z.string().min(40).max(900),
  caption: z.string().min(5).max(140),
});
export const ListingOut = ListingCore.extend({
  tags: z.array(z.string().min(2).max(20)).length(13),
  local: z.object({
    title: z.string().min(2).max(200),
    description: z.string().min(10).max(2500),
    bullets: z.array(z.string().max(300)).min(3).max(6),
    story: z.string().min(10).max(1600),
    caption: z.string().min(2).max(300),
  }),
});
export type ListingOut = z.infer<typeof ListingOut>;

// ---------- Step 4: Buyer reply + scam ----------
export const BuyerIn = z.object({
  locale: LocaleSchema,
  message: z.string().min(3).max(3000),
  productName: z.string().max(90).optional(),
  priceUsd: z.number().optional(),
  makerName: z.string().max(60).optional(),
});
export const BuyerReplyOut = z.object({
  translation: z.string().min(2).max(3000),
  reply_en: z.string().min(5).max(1500),
  reply_local: z.string().min(2).max(3000),
});
export type BuyerReplyOut = z.infer<typeof BuyerReplyOut>;

export const ScamOut = z.object({
  risk: z.enum(["low", "medium", "high"]),
  reasons: z.array(z.string().max(300)).max(6),
  red_flags: z.array(z.string().max(60)).max(10),
});
export type ScamOut = z.infer<typeof ScamOut>;

// ---------- Posters ----------
export const PosterIn = z.object({
  template: z.enum(["square", "story", "facebook"]),
  photo: dataUrl,
  caption: z.string().min(1).max(140),
  maker: z.string().max(60),
  district: z.string().max(40),
});
export const AnimatedPosterIn = z.object({
  template: z.enum(["reveal", "kenburns", "wali"]),
  size: z.enum(["square", "story"]),
  format: z.enum(["gif", "webp"]),
  photo: dataUrl,
  caption: z.string().min(1).max(140),
});
