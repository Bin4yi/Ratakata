import kamala from "@/data/demo/kamala.json";
import { runJson } from "@/lib/ai/router";
import { DiscoverOut, VisionOut, type DiscoverIn, type LocaleCode } from "@/lib/ai/schemas";
import { DISCOVER_VERSION, discoverSystem, discoverUser, type CandidateForPrompt } from "@/lib/ai/prompts/discover";
import { VISION_VERSION, visionSystem, visionUser } from "@/lib/ai/prompts/vision";
import { HS_PRODUCTS, toMaterialTags, type HsProduct, type Skill } from "@/lib/data/hs-codes";
import { trendForProduct, type Trend } from "@/lib/data/trends";

// ---------- Vision: photos → materials ----------
export async function detectMaterials(locale: LocaleCode, images: string[]) {
  return runJson({
    task: "vision",
    promptVersion: VISION_VERSION,
    system: visionSystem(locale),
    messages: [{ role: "user", content: visionUser }],
    images,
    schema: VisionOut,
    maxTokens: 600,
    demo: () => ({ materials: kamala.vision[locale].map(([name_en, name_local]) => ({ name_en, name_local })) }),
  });
}

// ---------- Deterministic candidate filter (plain code) ----------
export function scoreProduct(p: HsProduct, input: Pick<DiscoverIn, "materials" | "skills" | "hoursPerWeek" | "budgetLkr" | "extra">, trend?: Trend) {
  const mats = new Set(toMaterialTags([...input.materials, input.extra ?? ""]));
  const skills = new Set(input.skills as Skill[]);
  const matHits = p.materials.filter((m) => mats.has(m)).length;
  const skillHits = p.skills.filter((s) => skills.has(s)).length;
  let score = 3 * matHits + 2 * skillHits;
  if (matHits === 0 && skillHits === 0) return -1;
  if (input.hoursPerWeek < 8 && p.difficulty === 3) score -= 2;
  if (input.budgetLkr < p.costLkr[0] * 3) score -= 1.5;
  if (p.regulated && input.budgetLkr < 20000) score -= 1;
  const g = trend?.growthPct ?? 0;
  score += Math.max(-1, Math.min(2, g / 20));
  return score;
}

export function rankCandidates(input: DiscoverIn, n = 8) {
  return HS_PRODUCTS.map((p) => {
    const trend = trendForProduct(p);
    return { p, trend, score: scoreProduct(p, input, trend) };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

function toPromptCandidate(x: { p: HsProduct; trend: Trend }, locale: LocaleCode): CandidateForPrompt {
  return {
    key: x.p.key,
    name: x.p.names[locale],
    hs: x.p.hs,
    materialsNeeded: x.p.materials,
    skillsNeeded: x.p.skills,
    difficulty: x.p.difficulty,
    materialCostLkr: x.p.costLkr,
    priceUsd: x.p.priceUsd,
    worldImportsUsdLatest: x.trend.world.at(-1) ?? 0,
    growthPct5y: x.trend.growthPct,
    topBuyers: x.trend.topBuyers.slice(0, 3).map((b) => b.name),
    regulated: Boolean(x.p.regulated),
  };
}

const TEMPLATE = {
  en: (name: string, growth: string, buyers: string) => `This uses materials and skills you told us about. World imports ${growth}. Main buyers: ${buyers}.`,
  si: (name: string, growth: string, buyers: string) => `මෙය ඔබ කී අමුද්‍රව්‍ය සහ කුසලතා භාවිත කරයි. ලෝක ආනයනය ${growth}. ප්‍රධාන ගැනුම්කරුවන්: ${buyers}.`,
  ta: (name: string, growth: string, buyers: string) => `இது நீங்கள் சொன்ன மூலப்பொருட்களையும் திறன்களையும் பயன்படுத்துகிறது. உலக இறக்குமதி ${growth}. முக்கிய வாங்குபவர்கள்: ${buyers}.`,
};
const GROWTH_WORD = {
  en: (g: number) => (g >= 0 ? `grew ${g}% in 5 years` : `fell ${-g}% in 5 years`),
  si: (g: number) => (g >= 0 ? `වසර 5කින් ${g}% කින් වැඩි විය` : `වසර 5කින් ${-g}% කින් අඩු විය`),
  ta: (g: number) => (g >= 0 ? `5 ஆண்டுகளில் ${g}% உயர்ந்தது` : `5 ஆண்டுகளில் ${-g}% குறைந்தது`),
};
const FIRST_STEP = {
  en: "Make one sample this week and take clear photos in daylight.",
  si: "මේ සතියේ එක සාම්පලයක් හදා දවල් එළියේ පැහැදිලි ඡායාරූප ගන්න.",
  ta: "இந்த வாரம் ஒரு மாதிரியைச் செய்து பகல் வெளிச்சத்தில் தெளிவான படங்கள் எடுங்கள்.",
};

/** Demo / fallback answer: deterministic top 3 with template text (no AI). */
function demoIdeas(input: DiscoverIn, ranked: { p: HsProduct; trend: Trend }[]): DiscoverOut {
  const tags = new Set(toMaterialTags([...input.materials, input.extra ?? ""]));
  const isKamala = tags.has("old_sari") && tags.has("coconut_husk") && input.skills.includes("sewing");
  const allowed = new Set(ranked.map((r) => r.p.key));
  if (isKamala && kamala.discover[input.locale].every((i) => allowed.has(i.key))) return { ideas: kamala.discover[input.locale] };
  const l = input.locale;
  const top = ranked.slice(0, 3);
  return {
    ideas: top.map(({ p, trend }) => ({
      key: p.key,
      title: p.names[l],
      why: TEMPLATE[l](p.names[l], trend.growthPct === null ? "—" : GROWTH_WORD[l](trend.growthPct), trend.topBuyers.slice(0, 3).map((b) => b.name).join(", ")),
      first_step: FIRST_STEP[l],
    })),
  };
}

export interface Idea {
  key: string;
  hs: string;
  title: string;
  why: string;
  firstStep: string;
  difficulty: 1 | 2 | 3;
  costLkr: [number, number];
  priceUsd: [number, number];
  weeksToFirstSale: [number, number];
  regulated: boolean;
  trend: Trend;
}

export async function discoverIdeas(input: DiscoverIn) {
  const ranked = rankCandidates(input, 10);
  // Always offer at least 3 candidates: widen the skills, then pad with easy products.
  let candidates = ranked.length >= 3 ? ranked : rankCandidates({ ...input, skills: [...input.skills, "sewing", "basketry", "carving"] }, 10);
  for (const p of HS_PRODUCTS.filter((x) => x.difficulty === 1)) {
    if (candidates.length >= 3) break;
    if (!candidates.some((c) => c.p.key === p.key)) candidates = [...candidates, { p, trend: trendForProduct(p), score: 0 }];
  }
  const keys = new Set(candidates.map((c) => c.p.key));

  const schema = DiscoverOut.refine((o) => o.ideas.every((i) => keys.has(i.key)) && new Set(o.ideas.map((i) => i.key)).size === 3, {
    message: "every key must be one of the CANDIDATES and all 3 must differ",
  });

  const { data, meta } = await runJson({
    task: "discover",
    promptVersion: DISCOVER_VERSION,
    system: discoverSystem(input.locale),
    messages: [{ role: "user", content: discoverUser(input, candidates.map((c) => toPromptCandidate(c, input.locale))) }],
    schema,
    maxTokens: 1500,
    demo: () => demoIdeas(input, candidates),
  });

  const ideas: Idea[] = data.ideas.map((i) => {
    const c = candidates.find((x) => x.p.key === i.key) ?? { p: HS_PRODUCTS.find((p) => p.key === i.key)!, trend: trendForProduct(HS_PRODUCTS.find((p) => p.key === i.key)!) };
    return {
      key: i.key,
      hs: c.p.hs,
      title: i.title,
      why: i.why,
      firstStep: i.first_step,
      difficulty: c.p.difficulty,
      costLkr: c.p.costLkr,
      priceUsd: c.p.priceUsd,
      weeksToFirstSale: c.p.weeksToFirstSale,
      regulated: Boolean(c.p.regulated),
      trend: c.trend,
    };
  });
  return { ideas, meta };
}
