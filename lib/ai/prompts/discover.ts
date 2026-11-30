import type { DiscoverIn, LocaleCode } from "../schemas";
import { baseRules } from "./common";

export const DISCOVER_VERSION = "discover-v1";

export interface CandidateForPrompt {
  key: string;
  name: string;
  hs: string;
  materialsNeeded: string[];
  skillsNeeded: string[];
  difficulty: number;
  materialCostLkr: [number, number];
  priceUsd: [number, number];
  worldImportsUsdLatest: number;
  growthPct5y: number | null;
  topBuyers: string[];
  regulated: boolean;
}

export function discoverSystem(locale: LocaleCode) {
  return `${baseRules(locale)}
Task: choose the 3 best product ideas for this maker from the CANDIDATES list only.
Think about: materials they already have, their skills, hours per week, starting budget, demand growth, and how hard the product is.
Prefer products they can start this month with what they have. Avoid "regulated" food products for makers with a very small budget unless they clearly have the skill.
For each idea write:
- "key": exactly one candidate key
- "title": the product name in the maker's language
- "why": 2–3 short sentences on why it fits THIS maker. You may mention the growth % and the top buyer countries given in the data. Do not add any other numbers.
- "first_step": one concrete first action for this week.
Return JSON {"ideas":[{key,title,why,first_step}, ... exactly 3]}. Use 3 different keys.`;
}

export function discoverUser(p: DiscoverIn, candidates: CandidateForPrompt[]) {
  return JSON.stringify({
    maker: {
      materials: p.materials,
      skills: p.skills,
      extra: p.extra,
      district: p.district,
      hours_per_week: p.hoursPerWeek,
      budget_lkr: p.budgetLkr,
    },
    CANDIDATES: candidates,
  });
}
