/**
 * Curated product → HS code mapping for Sri Lankan craft and agri-craft products.
 *
 * - `hs` is the 6-digit Harmonized System code (HS 2022) used to pull UN Comtrade import data.
 *   `altHs` lists the HS 2017 code where it changed, so older years still match.
 * - `hsDescription` is a short paraphrase of the official WCO heading text; `hsRef` links to it.
 * - `hsConfidence: "closest"` means there is no exact heading for the craft item and we used the
 *   nearest one. The team should confirm these with Sri Lanka Customs before relying on them.
 * - `costLkr` and `priceUsd` are TEAM ESTIMATES for a first conversation, not market facts.
 *   They are shown with an "estimate" label in the UI. See DECISIONS.md.
 */
export type Skill =
  | "sewing" | "weaving" | "carving" | "cooking" | "painting" | "pottery"
  | "lace" | "batik" | "basketry" | "jewellery" | "metalwork" | "drying";

export const SKILLS: Skill[] = ["sewing", "weaving", "carving", "cooking", "painting", "pottery", "lace", "batik", "basketry", "jewellery", "metalwork", "drying"];

export type Material =
  | "coconut_husk" | "coconut_shell" | "coconut_leaf" | "coconut_oil" | "old_sari" | "cotton_fabric"
  | "cotton_yarn" | "clay" | "bamboo" | "wood" | "palmyra_leaf" | "reed" | "brass" | "silver"
  | "cinnamon" | "spices" | "tea" | "wax" | "paper" | "beads" | "rattan" | "lace_thread" | "dye";

export interface HsProduct {
  key: string;
  hs: string;
  altHs?: string[];
  names: { en: string; si: string; ta: string };
  hsDescription: string;
  hsConfidence: "exact" | "closest";
  materials: Material[];
  skills: Skill[];
  difficulty: 1 | 2 | 3;
  costLkr: [number, number];
  priceUsd: [number, number];
  weeksToFirstSale: [number, number];
  /** Needs food-safety or plant-health registration before export. */
  regulated?: boolean;
}

export const HS_REF = "https://www.wcoomd.org/en/topics/nomenclature/instrument-and-tools/hs-nomenclature-2022-edition.aspx";

const p = (x: HsProduct) => x;

export const HS_PRODUCTS: HsProduct[] = [
  // ---- Coconut and coir ----
  p({ key: "coir_doormat", hs: "570220", names: { en: "Coir doormats", si: "කොහු පාපිසි", ta: "தென்னை நார் கால்மிதி" }, hsDescription: "Floor coverings of coconut fibres (coir)", hsConfidence: "exact", materials: ["coconut_husk"], skills: ["weaving", "basketry"], difficulty: 2, costLkr: [300, 700], priceUsd: [12, 30], weeksToFirstSale: [6, 12] }),
  p({ key: "coir_pots", hs: "460219", names: { en: "Coir plant pots", si: "කොහු පැළ බඳුන්", ta: "தென்னை நார் செடி தொட்டிகள்" }, hsDescription: "Basketwork and articles of other vegetable plaiting materials", hsConfidence: "closest", materials: ["coconut_husk"], skills: ["basketry", "weaving", "pottery"], difficulty: 1, costLkr: [80, 200], priceUsd: [4, 12], weeksToFirstSale: [4, 10] }),
  p({ key: "coir_rope", hs: "530810", names: { en: "Coir yarn and rope", si: "කොහු ලණු", ta: "தென்னை நார் கயிறு" }, hsDescription: "Coir yarn", hsConfidence: "exact", materials: ["coconut_husk"], skills: ["weaving"], difficulty: 1, costLkr: [100, 300], priceUsd: [3, 10], weeksToFirstSale: [6, 14] }),
  p({ key: "coir_brush", hs: "960390", names: { en: "Coir brushes", si: "කොහු බුරුසු", ta: "தென்னை நார் தூரிகைகள்" }, hsDescription: "Brooms, brushes and similar articles, other", hsConfidence: "exact", materials: ["coconut_husk", "wood"], skills: ["carving", "basketry"], difficulty: 2, costLkr: [150, 400], priceUsd: [5, 14], weeksToFirstSale: [6, 12] }),
  p({ key: "coconut_shell_bowl", hs: "960200", names: { en: "Coconut shell bowls", si: "පොල් කටු බඳුන්", ta: "தேங்காய் ஓடு கிண்ணங்கள்" }, hsDescription: "Worked vegetable carving material and articles of it", hsConfidence: "exact", materials: ["coconut_shell"], skills: ["carving", "cooking"], difficulty: 1, costLkr: [100, 300], priceUsd: [6, 18], weeksToFirstSale: [4, 10] }),
  p({ key: "coconut_leaf_basket", hs: "460219", names: { en: "Coconut leaf baskets", si: "පොල් අතු කූඩ", ta: "தென்னோலைக் கூடைகள்" }, hsDescription: "Basketwork and articles of other vegetable plaiting materials", hsConfidence: "exact", materials: ["coconut_leaf"], skills: ["basketry", "weaving"], difficulty: 1, costLkr: [50, 200], priceUsd: [5, 15], weeksToFirstSale: [4, 10] }),
  p({ key: "virgin_coconut_oil", hs: "151319", names: { en: "Virgin coconut oil", si: "නැවුම් පොල් තෙල්", ta: "தூய தேங்காய் எண்ணெய்" }, hsDescription: "Coconut (copra) oil and its fractions, other than crude", hsConfidence: "exact", materials: ["coconut_oil"], skills: ["cooking"], difficulty: 2, costLkr: [600, 1200], priceUsd: [8, 18], weeksToFirstSale: [10, 20], regulated: true }),
  p({ key: "coconut_soap", hs: "340111", names: { en: "Handmade coconut oil soap", si: "අතින් සෑදූ පොල් තෙල් සබන්", ta: "கைவினை தேங்காய் எண்ணெய் சோப்பு" }, hsDescription: "Soap for toilet use, in bars or moulded pieces", hsConfidence: "exact", materials: ["coconut_oil", "spices"], skills: ["cooking"], difficulty: 2, costLkr: [150, 350], priceUsd: [5, 12], weeksToFirstSale: [8, 16], regulated: true }),

  // ---- Upcycled sari and textiles ----
  p({ key: "sari_tote", hs: "420222", names: { en: "Upcycled sari tote bags", si: "පරණ සාරිවලින් සෑදූ ටෝට් බෑග්", ta: "பழைய சேலையில் செய்த டோட் பைகள்" }, hsDescription: "Handbags with outer surface of plastic sheeting or of textile materials", hsConfidence: "exact", materials: ["old_sari", "cotton_fabric"], skills: ["sewing"], difficulty: 1, costLkr: [250, 600], priceUsd: [15, 35], weeksToFirstSale: [3, 8] }),
  p({ key: "sari_cushion", hs: "630492", names: { en: "Sari patchwork cushion covers", si: "සාරි කෑලිවලින් කුෂන් කවර", ta: "சேலைத் துண்டு மெத்தை உறைகள்" }, hsDescription: "Furnishing articles, not knitted, of cotton", hsConfidence: "closest", materials: ["old_sari", "cotton_fabric"], skills: ["sewing"], difficulty: 1, costLkr: [200, 500], priceUsd: [10, 25], weeksToFirstSale: [3, 8] }),
  p({ key: "sari_quilt", hs: "630419", names: { en: "Sari kantha quilts", si: "සාරි ඇඳ ඇතිරිලි", ta: "சேலை போர்வைகள்" }, hsDescription: "Bedspreads, other than knitted", hsConfidence: "exact", materials: ["old_sari", "cotton_fabric"], skills: ["sewing"], difficulty: 3, costLkr: [1500, 4000], priceUsd: [60, 150], weeksToFirstSale: [6, 14] }),
  p({ key: "sari_scrunchie", hs: "961519", names: { en: "Sari scrunchies and hair bands", si: "සාරි කොණ්ඩ පටි", ta: "சேலை முடி பட்டைகள்" }, hsDescription: "Combs, hair-slides and the like, other", hsConfidence: "closest", materials: ["old_sari"], skills: ["sewing"], difficulty: 1, costLkr: [40, 120], priceUsd: [3, 8], weeksToFirstSale: [2, 6] }),
  p({ key: "cotton_tote", hs: "420222", names: { en: "Printed cotton tote bags", si: "කපු ටෝට් බෑග්", ta: "பருத்தி டோட் பைகள்" }, hsDescription: "Handbags with outer surface of textile materials", hsConfidence: "exact", materials: ["cotton_fabric", "dye"], skills: ["sewing", "painting"], difficulty: 1, costLkr: [200, 450], priceUsd: [10, 25], weeksToFirstSale: [3, 8] }),
  p({ key: "embroidered_linen", hs: "630291", names: { en: "Hand-embroidered table linen", si: "අත් එම්බ්‍රොයිඩරි මේස රෙදි", ta: "கை எம்பிராய்டரி மேசை துணிகள்" }, hsDescription: "Toilet and kitchen linen of cotton, other", hsConfidence: "closest", materials: ["cotton_fabric", "cotton_yarn"], skills: ["sewing"], difficulty: 2, costLkr: [400, 1200], priceUsd: [18, 45], weeksToFirstSale: [4, 10] }),

  // ---- Handloom ----
  p({ key: "handloom_fabric", hs: "520842", names: { en: "Handloom cotton fabric", si: "අත්යන්ත්‍ර කපු රෙදි", ta: "கைத்தறி பருத்தி துணி" }, hsDescription: "Woven cotton fabrics of yarns of different colours, plain weave", hsConfidence: "exact", materials: ["cotton_yarn", "dye"], skills: ["weaving"], difficulty: 2, costLkr: [800, 2000], priceUsd: [8, 20], weeksToFirstSale: [6, 12] }),
  p({ key: "handloom_cushion", hs: "630492", names: { en: "Handloom cushion covers", si: "අත්යන්ත්‍ර කුෂන් කවර", ta: "கைத்தறி மெத்தை உறைகள்" }, hsDescription: "Furnishing articles, not knitted, of cotton", hsConfidence: "exact", materials: ["cotton_yarn"], skills: ["weaving", "sewing"], difficulty: 2, costLkr: [400, 900], priceUsd: [14, 32], weeksToFirstSale: [4, 10] }),
  p({ key: "handloom_scarf", hs: "621490", names: { en: "Handloom scarves", si: "අත්යන්ත්‍ර ස්කාෆ්", ta: "கைத்தறி தாவணிகள்" }, hsDescription: "Shawls, scarves, mufflers and the like, of other textile materials", hsConfidence: "exact", materials: ["cotton_yarn", "dye"], skills: ["weaving"], difficulty: 2, costLkr: [500, 1200], priceUsd: [18, 40], weeksToFirstSale: [4, 10] }),
  p({ key: "handloom_table", hs: "630291", names: { en: "Handloom table runners", si: "අත්යන්ත්‍ර මේස පටි", ta: "கைத்தறி மேசை விரிப்புகள்" }, hsDescription: "Toilet and kitchen linen of cotton, other", hsConfidence: "closest", materials: ["cotton_yarn"], skills: ["weaving"], difficulty: 2, costLkr: [400, 1000], priceUsd: [15, 35], weeksToFirstSale: [4, 10] }),

  // ---- Batik ----
  p({ key: "batik_fabric", hs: "520852", names: { en: "Batik cotton fabric", si: "බතික් කපු රෙදි", ta: "பத்திக் பருத்தி துணி" }, hsDescription: "Woven cotton fabrics, printed, plain weave, ≤100 g/m²", hsConfidence: "closest", materials: ["cotton_fabric", "wax", "dye"], skills: ["batik", "painting"], difficulty: 2, costLkr: [600, 1500], priceUsd: [12, 30], weeksToFirstSale: [4, 10] }),
  p({ key: "batik_scarf", hs: "621490", names: { en: "Batik scarves and sarongs", si: "බතික් ස්කාෆ් සහ සරම්", ta: "பத்திக் தாவணி மற்றும் சாரம்" }, hsDescription: "Shawls, scarves and the like, of other textile materials", hsConfidence: "exact", materials: ["cotton_fabric", "wax", "dye"], skills: ["batik"], difficulty: 2, costLkr: [500, 1200], priceUsd: [15, 40], weeksToFirstSale: [4, 10] }),
  p({ key: "batik_wallhanging", hs: "630499", names: { en: "Batik wall hangings", si: "බතික් බිතු සැරසිලි", ta: "பத்திக் சுவர் அலங்காரங்கள்" }, hsDescription: "Furnishing articles, not knitted, of other textile materials", hsConfidence: "closest", materials: ["cotton_fabric", "wax", "dye"], skills: ["batik", "painting"], difficulty: 3, costLkr: [800, 2500], priceUsd: [30, 90], weeksToFirstSale: [6, 12] }),
  p({ key: "batik_cushion", hs: "630492", names: { en: "Batik cushion covers", si: "බතික් කුෂන් කවර", ta: "பத்திக் மெத்தை உறைகள்" }, hsDescription: "Furnishing articles, not knitted, of cotton", hsConfidence: "exact", materials: ["cotton_fabric", "wax", "dye"], skills: ["batik", "sewing"], difficulty: 2, costLkr: [400, 900], priceUsd: [14, 30], weeksToFirstSale: [4, 10] }),

  // ---- Lace ----
  p({ key: "beeralu_lace", hs: "580430", names: { en: "Beeralu hand-made lace", si: "බීරලු ලේස්", ta: "பீரலு கை லேஸ்" }, hsDescription: "Hand-made lace", hsConfidence: "exact", materials: ["lace_thread", "cotton_yarn"], skills: ["lace"], difficulty: 3, costLkr: [300, 1500], priceUsd: [15, 80], weeksToFirstSale: [6, 14] }),
  p({ key: "lace_doily", hs: "580430", names: { en: "Lace doilies and coasters", si: "ලේස් කෝස්ටර්", ta: "லேஸ் கோஸ்டர்கள்" }, hsDescription: "Hand-made lace", hsConfidence: "exact", materials: ["lace_thread"], skills: ["lace"], difficulty: 2, costLkr: [100, 400], priceUsd: [6, 20], weeksToFirstSale: [4, 10] }),

  // ---- Wood, lacquer, masks ----
  p({ key: "wood_carving", hs: "442011", altHs: ["442010", "442019"], names: { en: "Wood carvings and ornaments", si: "දැව කැටයම්", ta: "மரச் சிற்பங்கள்" }, hsDescription: "Statuettes and other ornaments of wood (tropical wood)", hsConfidence: "exact", materials: ["wood"], skills: ["carving", "painting"], difficulty: 3, costLkr: [500, 3000], priceUsd: [20, 120], weeksToFirstSale: [6, 14] }),
  p({ key: "wooden_mask", hs: "442011", altHs: ["442010", "442019"], names: { en: "Hand-painted wooden masks", si: "අතින් පින්තාරු කළ දැව වෙස් මුහුණු", ta: "கை வர்ணம் பூசிய மர முகமூடிகள்" }, hsDescription: "Statuettes and other ornaments of wood", hsConfidence: "exact", materials: ["wood", "dye"], skills: ["carving", "painting"], difficulty: 3, costLkr: [600, 2500], priceUsd: [25, 100], weeksToFirstSale: [6, 14] }),
  p({ key: "lacquerware", hs: "442090", names: { en: "Lacquerware boxes", si: "ලාක්ෂා බඩු", ta: "அரக்கு பெட்டிகள்" }, hsDescription: "Wood marquetry, caskets and cases, and other articles of wood", hsConfidence: "closest", materials: ["wood", "dye"], skills: ["carving", "painting"], difficulty: 3, costLkr: [400, 1500], priceUsd: [15, 60], weeksToFirstSale: [6, 12] }),
  p({ key: "wooden_toys", hs: "950300", names: { en: "Wooden toys", si: "දැව සෙල්ලම් බඩු", ta: "மர விளையாட்டுப் பொருட்கள்" }, hsDescription: "Tricycles, scooters, dolls and other toys", hsConfidence: "exact", materials: ["wood", "dye"], skills: ["carving", "painting"], difficulty: 2, costLkr: [300, 1200], priceUsd: [12, 40], weeksToFirstSale: [8, 16], regulated: true }),
  p({ key: "wooden_kitchen", hs: "441919", names: { en: "Wooden spoons and kitchen tools", si: "දැව හැඳි", ta: "மரக் கரண்டிகள்" }, hsDescription: "Tableware and kitchenware of bamboo, other", hsConfidence: "closest", materials: ["wood", "bamboo"], skills: ["carving"], difficulty: 2, costLkr: [100, 400], priceUsd: [5, 18], weeksToFirstSale: [4, 10] }),

  // ---- Clay ----
  p({ key: "clay_decor", hs: "691390", names: { en: "Terracotta decor and lamps", si: "මැටි සැරසිලි සහ පහන්", ta: "சுடுமண் அலங்காரங்கள் மற்றும் விளக்குகள்" }, hsDescription: "Statuettes and other ornamental ceramic articles, not porcelain", hsConfidence: "exact", materials: ["clay", "dye"], skills: ["pottery", "painting"], difficulty: 2, costLkr: [100, 600], priceUsd: [6, 30], weeksToFirstSale: [6, 12] }),
  p({ key: "clay_cookware", hs: "691200", names: { en: "Clay cooking pots", si: "මැටි මුට්ටි", ta: "மண் சமையல் பானைகள்" }, hsDescription: "Ceramic tableware and kitchenware, other than porcelain", hsConfidence: "exact", materials: ["clay"], skills: ["pottery"], difficulty: 2, costLkr: [150, 500], priceUsd: [10, 35], weeksToFirstSale: [6, 14] }),

  // ---- Bamboo, rattan, palmyra, reed ----
  p({ key: "bamboo_basket", hs: "460211", names: { en: "Bamboo baskets", si: "උණ කූඩ", ta: "மூங்கில் கூடைகள்" }, hsDescription: "Basketwork and wickerwork of bamboo", hsConfidence: "exact", materials: ["bamboo"], skills: ["basketry", "weaving"], difficulty: 2, costLkr: [150, 500], priceUsd: [8, 28], weeksToFirstSale: [4, 10] }),
  p({ key: "bamboo_straws", hs: "441919", names: { en: "Bamboo straws and cutlery", si: "උණ බට බීම නල", ta: "மூங்கில் உறிஞ்சு குழல்கள்" }, hsDescription: "Tableware and kitchenware of bamboo, other", hsConfidence: "exact", materials: ["bamboo"], skills: ["carving"], difficulty: 1, costLkr: [50, 200], priceUsd: [4, 12], weeksToFirstSale: [4, 10] }),
  p({ key: "rattan_furniture", hs: "940383", altHs: ["940380"], names: { en: "Rattan furniture", si: "වේවැල් ගෘහ භාණ්ඩ", ta: "பிரம்பு தளபாடங்கள்" }, hsDescription: "Furniture of rattan", hsConfidence: "exact", materials: ["rattan"], skills: ["basketry", "weaving"], difficulty: 3, costLkr: [3000, 12000], priceUsd: [80, 300], weeksToFirstSale: [10, 20] }),
  p({ key: "palmyra_basket", hs: "460219", names: { en: "Palmyra leaf baskets and boxes", si: "තල් කොළ කූඩ", ta: "பனையோலைக் கூடைகள் மற்றும் பெட்டிகள்" }, hsDescription: "Basketwork of other vegetable plaiting materials", hsConfidence: "exact", materials: ["palmyra_leaf", "dye"], skills: ["basketry", "weaving"], difficulty: 2, costLkr: [100, 500], priceUsd: [6, 25], weeksToFirstSale: [4, 10] }),
  p({ key: "reed_mat", hs: "460129", names: { en: "Dumbara and reed mats", si: "දුම්බර සහ පන් පැදුරු", ta: "தும்பர மற்றும் கோரைப் பாய்கள்" }, hsDescription: "Mats, matting and screens of other vegetable materials", hsConfidence: "exact", materials: ["reed", "dye"], skills: ["weaving", "basketry"], difficulty: 2, costLkr: [300, 1200], priceUsd: [15, 60], weeksToFirstSale: [6, 12] }),

  // ---- Metal and jewellery ----
  p({ key: "brassware", hs: "830629", names: { en: "Brass ornaments and lamps", si: "පිත්තල සැරසිලි සහ පහන්", ta: "பித்தளை அலங்காரங்கள் மற்றும் விளக்குகள்" }, hsDescription: "Statuettes and other ornaments of base metal, other", hsConfidence: "exact", materials: ["brass"], skills: ["metalwork"], difficulty: 3, costLkr: [1000, 5000], priceUsd: [25, 120], weeksToFirstSale: [6, 14] }),
  p({ key: "silver_filigree", hs: "711311", names: { en: "Silver filigree jewellery", si: "රිදී ෆිලිග්‍රී ආභරණ", ta: "வெள்ளி நுண்கம்பி ஆபரணங்கள்" }, hsDescription: "Articles of jewellery of silver", hsConfidence: "exact", materials: ["silver"], skills: ["jewellery", "metalwork"], difficulty: 3, costLkr: [2000, 10000], priceUsd: [30, 150], weeksToFirstSale: [6, 14] }),
  p({ key: "beaded_jewellery", hs: "711790", names: { en: "Handmade beaded jewellery", si: "අතින් සෑදූ පබළු ආභරණ", ta: "கைவினை மணி ஆபரணங்கள்" }, hsDescription: "Imitation jewellery, other than of base metal", hsConfidence: "exact", materials: ["beads", "coconut_shell", "cotton_yarn"], skills: ["jewellery"], difficulty: 1, costLkr: [100, 400], priceUsd: [6, 25], weeksToFirstSale: [3, 8] }),

  // ---- Spices and tea (regulated food) ----
  p({ key: "cinnamon_quills", hs: "090611", names: { en: "Ceylon cinnamon quills", si: "කුරුඳු පොතු", ta: "இலங்கை கறுவா பட்டை" }, hsDescription: "Cinnamon (Cinnamomum zeylanicum Blume), neither crushed nor ground", hsConfidence: "exact", materials: ["cinnamon"], skills: ["drying", "cooking"], difficulty: 2, costLkr: [800, 2000], priceUsd: [10, 25], weeksToFirstSale: [8, 16], regulated: true }),
  p({ key: "cinnamon_powder", hs: "090620", names: { en: "Ceylon cinnamon powder", si: "කුරුඳු කුඩු", ta: "கறுவா தூள்" }, hsDescription: "Cinnamon and cinnamon-tree flowers, crushed or ground", hsConfidence: "exact", materials: ["cinnamon"], skills: ["drying", "cooking"], difficulty: 2, costLkr: [600, 1500], priceUsd: [8, 20], weeksToFirstSale: [8, 16], regulated: true }),
  p({ key: "spice_box", hs: "091091", names: { en: "Spice gift boxes", si: "කුළුබඩු තෑගි පෙට්ටි", ta: "மசாலா பரிசுப் பெட்டிகள்" }, hsDescription: "Mixtures of spices", hsConfidence: "closest", materials: ["spices", "cinnamon", "palmyra_leaf"], skills: ["drying", "cooking", "basketry"], difficulty: 2, costLkr: [800, 2000], priceUsd: [15, 40], weeksToFirstSale: [8, 16], regulated: true }),
  p({ key: "tea_gift", hs: "090230", names: { en: "Ceylon tea gift packs", si: "ලංකා තේ තෑගි ඇසුරුම්", ta: "இலங்கைத் தேயிலை பரிசுப் பொதிகள்" }, hsDescription: "Black tea, fermented, in packings ≤3 kg", hsConfidence: "exact", materials: ["tea", "palmyra_leaf", "paper"], skills: ["drying", "basketry"], difficulty: 2, costLkr: [600, 1800], priceUsd: [10, 30], weeksToFirstSale: [8, 16], regulated: true }),

  // ---- Paper, candles, cards ----
  p({ key: "handmade_paper", hs: "480210", names: { en: "Handmade paper and notebooks", si: "අතින් සෑදූ කඩදාසි සහ පොත්", ta: "கைவினை காகிதம் மற்றும் நோட்டுப் புத்தகங்கள்" }, hsDescription: "Hand-made paper and paperboard", hsConfidence: "exact", materials: ["paper", "coconut_husk"], skills: ["painting"], difficulty: 2, costLkr: [200, 700], priceUsd: [8, 25], weeksToFirstSale: [4, 10] }),
  p({ key: "greeting_cards", hs: "490900", names: { en: "Hand-painted greeting cards", si: "අතින් ඇඳි සුබපැතුම් පත්", ta: "கை வரைந்த வாழ்த்து அட்டைகள்" }, hsDescription: "Printed or illustrated postcards and greeting cards", hsConfidence: "exact", materials: ["paper", "dye"], skills: ["painting"], difficulty: 1, costLkr: [40, 150], priceUsd: [3, 8], weeksToFirstSale: [2, 6] }),
  p({ key: "candles", hs: "340600", names: { en: "Scented candles in coconut shells", si: "පොල් කටුවල සුවඳ ඉටිපන්දම්", ta: "தேங்காய் ஓட்டில் வாசனை மெழுகுவர்த்திகள்" }, hsDescription: "Candles, tapers and the like", hsConfidence: "exact", materials: ["wax", "coconut_shell", "cinnamon"], skills: ["cooking", "carving"], difficulty: 1, costLkr: [150, 400], priceUsd: [8, 20], weeksToFirstSale: [3, 8] }),
  p({ key: "leather_bag", hs: "420221", names: { en: "Handmade leather bags", si: "අතින් සෑදූ සම් බෑග්", ta: "கைவினை தோல் பைகள்" }, hsDescription: "Handbags with outer surface of leather", hsConfidence: "exact", materials: ["cotton_fabric"], skills: ["sewing"], difficulty: 3, costLkr: [2000, 6000], priceUsd: [40, 120], weeksToFirstSale: [6, 14] }),
];

/** The 3 craft HS codes with the largest world imports — the "generic" baseline for evaluation. */
export const GENERIC_BASELINE_KEYS = ["sari_tote", "wood_carving", "silver_filigree"];

export function getProduct(key: string) {
  return HS_PRODUCTS.find((x) => x.key === key);
}

export function allHsCodes(): string[] {
  const set = new Set<string>();
  HS_PRODUCTS.forEach((x) => {
    set.add(x.hs);
    x.altHs?.forEach((a) => set.add(a));
  });
  return [...set].sort();
}

/** Map free-text material words (any language, or from the vision model) to canonical tags. */
const MATERIAL_WORDS: [RegExp, Material][] = [
  [/husk|coir|කොහු|ලෙලි|மட்டை|நார்/i, "coconut_husk"],
  [/shell|කටු|ஓடு|சிரட்டை/i, "coconut_shell"],
  [/coconut leaf|frond|ola|පොල් අතු|ஓலை|கீற்று/i, "coconut_leaf"],
  [/coconut oil|පොල් තෙල්|தேங்காய் எண்ணெய்/i, "coconut_oil"],
  [/sari|saree|සාරි|சேலை|சாரி/i, "old_sari"],
  [/fabric|cloth|textile|cotton cloth|රෙදි|துணி/i, "cotton_fabric"],
  [/yarn|thread|නූල්|நூல்/i, "cotton_yarn"],
  [/clay|mud|terracotta|මැටි|களிமண்|மண்/i, "clay"],
  [/bamboo|උණ|மூங்கில்/i, "bamboo"],
  [/wood|timber|log|දැව|ලී|மரம்|மர/i, "wood"],
  [/palmyra|palmyrah|තල්|பனை/i, "palmyra_leaf"],
  [/reed|rush|hana|පන්|கோரை/i, "reed"],
  [/brass|පිත්තල|பித்தளை/i, "brass"],
  [/silver|රිදී|வெள்ளி/i, "silver"],
  [/cinnamon|කුරුඳු|கறுவா|இலவங்கப்பட்டை/i, "cinnamon"],
  [/spice|pepper|clove|cardamom|කුළුබඩු|ගම්මිරිස්|மசாலா|மிளகு/i, "spices"],
  [/tea|තේ|தேயிலை/i, "tea"],
  [/wax|candle|ඉටි|மெழுகு/i, "wax"],
  [/paper|කඩදාසි|காகிதம்/i, "paper"],
  [/bead|පබළු|மணி/i, "beads"],
  [/rattan|cane|වේවැල්|பிரம்பு/i, "rattan"],
  [/lace|ලේස්|லேஸ்/i, "lace_thread"],
  [/dye|paint|colour|color|සායම්|சாயம்|வர்ண/i, "dye"],
];

export function toMaterialTags(words: string[]): Material[] {
  const out = new Set<Material>();
  for (const w of words) for (const [re, tag] of MATERIAL_WORDS) if (re.test(w)) out.add(tag);
  return [...out];
}
