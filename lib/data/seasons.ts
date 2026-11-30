/**
 * Buying seasons in the main buyer countries. Static, cited calendar.
 * `months` are 1–12 and mark the season itself; makers should ship 6–8 weeks earlier.
 * Moving festivals (Ramadan, Diwali, Chinese New Year) shift every year, so we give months only.
 * Tags say which product types sell well in that season.
 */
export type SeasonTag = "gift" | "home" | "garden" | "food" | "fashion";

export interface Season {
  key: string;
  name: { en: string; si: string; ta: string };
  months: number[];
  tags: SeasonTag[];
  source: string;
}

const S = {
  christmas: { key: "christmas", name: { en: "Christmas", si: "නත්තල", ta: "கிறிஸ்துமஸ்" }, months: [11, 12], tags: ["gift", "home", "food", "fashion"], source: "https://www.timeanddate.com/holidays/common/christmas-day" },
  blackfriday: { key: "blackfriday", name: { en: "Black Friday and Cyber Monday", si: "බ්ලැක් ෆ්‍රයිඩේ", ta: "பிளாக் ஃப்ரைடே" }, months: [11], tags: ["gift", "home", "fashion"], source: "https://www.timeanddate.com/holidays/us/black-friday" },
  valentine: { key: "valentine", name: { en: "Valentine's Day", si: "වැලන්ටයින් දිනය", ta: "காதலர் தினம்" }, months: [2], tags: ["gift", "fashion"], source: "https://www.timeanddate.com/holidays/common/valentine-day" },
  mothersMay: { key: "mothers", name: { en: "Mother's Day", si: "මව්වරුන්ගේ දිනය", ta: "அன்னையர் தினம்" }, months: [5], tags: ["gift", "home", "fashion"], source: "https://www.timeanddate.com/holidays/us/mothers-day" },
  mothersUK: { key: "mothers_uk", name: { en: "Mothering Sunday", si: "මව්වරුන්ගේ ඉරිදා", ta: "அன்னையர் ஞாயிறு" }, months: [3], tags: ["gift", "home"], source: "https://www.timeanddate.com/holidays/uk/mother-day" },
  mothersFR: { key: "mothers_fr", name: { en: "Fête des Mères", si: "මව්වරුන්ගේ දිනය (ප්‍රංශය)", ta: "அன்னையர் தினம் (பிரான்ஸ்)" }, months: [5, 6], tags: ["gift", "home"], source: "https://www.timeanddate.com/holidays/france/mothers-day" },
  diwali: { key: "diwali", name: { en: "Diwali", si: "දීපවාලි", ta: "தீபாவளி" }, months: [10, 11], tags: ["gift", "home", "food"], source: "https://www.timeanddate.com/holidays/india/diwali" },
  ramadan: { key: "ramadan", name: { en: "Ramadan and Eid", si: "රාමසාන් සහ ඊද්", ta: "ரமழான் மற்றும் பெருநாள்" }, months: [2, 3], tags: ["gift", "food", "home", "fashion"], source: "https://www.timeanddate.com/holidays/common/ramadan-beginning" },
  cny: { key: "cny", name: { en: "Lunar New Year", si: "චීන අලුත් අවුරුද්ද", ta: "சீனப் புத்தாண்டு" }, months: [1, 2], tags: ["gift", "food", "home"], source: "https://www.timeanddate.com/holidays/china/spring-festival" },
  goldenweek: { key: "goldenweek", name: { en: "Golden Week", si: "ගෝල්ඩන් වීක්", ta: "கோல்டன் வீக்" }, months: [4, 5], tags: ["gift", "home"], source: "https://www.timeanddate.com/holidays/japan/" },
  spring: { key: "spring_garden", name: { en: "Spring garden season", si: "වසන්ත උද්‍යාන සමය", ta: "வசந்த தோட்டப் பருவம்" }, months: [3, 4, 5], tags: ["garden", "home"], source: "https://www.timeanddate.com/calendar/aboutseasons.html" },
  springSouth: { key: "spring_garden_south", name: { en: "Spring garden season", si: "වසන්ත උද්‍යාන සමය", ta: "வசந்த தோட்டப் பருவம்" }, months: [9, 10, 11], tags: ["garden", "home"], source: "https://www.timeanddate.com/calendar/aboutseasons.html" },
  thanksgiving: { key: "thanksgiving", name: { en: "Thanksgiving", si: "ස්තුති දීමේ දිනය", ta: "நன்றி தெரிவிக்கும் நாள்" }, months: [11], tags: ["home", "food"], source: "https://www.timeanddate.com/holidays/us/thanksgiving-day" },
} satisfies Record<string, Season>;

export const SEASONS_BY_COUNTRY: Record<string, Season[]> = {
  USA: [S.christmas, S.blackfriday, S.thanksgiving, S.valentine, S.mothersMay, S.spring],
  GBR: [S.christmas, S.blackfriday, S.valentine, S.mothersUK, S.spring],
  DEU: [S.christmas, S.valentine, S.mothersMay, S.spring],
  FRA: [S.christmas, S.valentine, S.mothersFR, S.spring],
  NLD: [S.christmas, S.mothersMay, S.spring],
  ITA: [S.christmas, S.valentine, S.mothersMay, S.spring],
  ESP: [S.christmas, S.valentine, S.mothersMay, S.spring],
  BEL: [S.christmas, S.mothersMay, S.spring],
  CAN: [S.christmas, S.blackfriday, S.valentine, S.mothersMay, S.spring],
  AUS: [S.christmas, S.blackfriday, S.valentine, S.mothersMay, S.springSouth],
  NZL: [S.christmas, S.mothersMay, S.springSouth],
  JPN: [S.christmas, S.valentine, S.goldenweek, S.mothersMay, S.spring],
  KOR: [S.cny, S.christmas, S.valentine],
  CHN: [S.cny, S.christmas],
  HKG: [S.cny, S.christmas],
  IND: [S.diwali, S.christmas],
  ARE: [S.ramadan, S.christmas],
  SAU: [S.ramadan],
  QAT: [S.ramadan],
  MYS: [S.ramadan, S.cny, S.diwali],
  SGP: [S.cny, S.diwali, S.christmas],
};

/** Fallback for countries not in the table. */
export const DEFAULT_SEASONS: Season[] = [S.christmas, S.valentine, S.mothersMay];

export function seasonsFor(iso3: string, tags?: SeasonTag[]): Season[] {
  const list = SEASONS_BY_COUNTRY[iso3] ?? DEFAULT_SEASONS;
  if (!tags?.length) return list;
  const filtered = list.filter((s) => s.tags.some((t) => tags.includes(t)));
  return filtered.length ? filtered : list;
}

/** Product → season tags (simple mapping by HS chapter). */
export function tagsForHs(hs: string): SeasonTag[] {
  const ch = hs.slice(0, 2);
  if (["09", "15", "17"].includes(ch)) return ["food", "gift"];
  if (hs.startsWith("4602") && hs !== "460211") return ["garden", "home", "gift"];
  if (["42", "62", "71", "96"].includes(ch)) return ["fashion", "gift"];
  return ["home", "gift"];
}
