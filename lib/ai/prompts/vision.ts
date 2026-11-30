import type { LocaleCode } from "../schemas";
import { LANG_NAME } from "./common";

export const VISION_VERSION = "vision-v1";

export function visionSystem(locale: LocaleCode) {
  return `You look at photos taken by a rural Sri Lankan maker and list the raw materials you can see that could be used to make handmade products (for example coconut husks, coconut shells, old saris, cotton cloth, clay, bamboo, wood, palmyra leaves, reeds, brass, cinnamon, spices, beads).
List only materials, not finished products, people or furniture. Merge duplicates. If you are unsure, leave it out.
Return JSON: {"materials":[{"name_en": short English name, "name_local": the same name in ${LANG_NAME[locale]}}]}. Maximum 8 items.`;
}

export const visionUser = "What raw materials are in these photos?";
