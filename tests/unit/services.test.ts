import { describe, expect, it } from "vitest";
import kamala from "@/data/demo/kamala.json";
import { discoverIdeas, rankCandidates } from "@/lib/services/discover";
import { askCoach } from "@/lib/services/coach";
import { writeListing } from "@/lib/services/listing";
import { scamCheck, draftBuyerReply } from "@/lib/services/buyer";
import { ListingOut } from "@/lib/ai/schemas";


const kamalaInput = { locale: "si" as const, materials: ["Coconut husks", "Old saris", "Coconut shells"], skills: ["sewing"], extra: "", district: "Kalutara", hoursPerWeek: 12, budgetLkr: 5000 };

describe("Discover (Demo Mode)", () => {
  it("candidate filter keeps products that match materials or skills", () => {
    const keys = rankCandidates(kamalaInput).map((c) => c.p.key);
    expect(keys).toContain("sari_tote");
    expect(keys).toContain("coir_pots");
  });
  it("Kamala gets sari totes, coir pots and coconut shell bowls", async () => {
    const r = await discoverIdeas(kamalaInput);
    expect(r.ideas.map((i) => i.key)).toEqual(["sari_tote", "coir_pots", "coconut_shell_bowl"]);
    expect(r.ideas[0].trend.sample).toBe(false);
    expect(r.meta.provider).toBe("demo");
  });
  it("always returns exactly 3 ideas, even with sparse input", async () => {
    const r = await discoverIdeas({ ...kamalaInput, materials: ["clay"], skills: [] });
    expect(r.ideas).toHaveLength(3);
  });
});

describe("Coach (Demo Mode, keyword retrieval)", () => {
  it("answers registration questions with a citation", async () => {
    const r = await askCoach({ locale: "en", question: "Is registration with the EDB required for exporters?" });
    expect(r.unknown).toBe(false);
    expect(r.citations[0].source_url).toContain("srilankabusiness.com");
  });
  it("answers payment questions from the EDB source", async () => {
    const r = await askCoach({ locale: "en", question: "What payment methods can I use to get paid from abroad?" });
    expect(r.unknown).toBe(false);
    expect(r.citations[0].id).toMatch(/payment|proceeds/);
  });
  it("says it does not know when the sources do not cover the question", async () => {
    const r = await askCoach({ locale: "en", question: "What is the US dollar exchange rate today?" });
    expect(r.unknown).toBe(true);
    expect(r.answer).toMatch(/don't know/i);
  });
});

describe("Listing, buyer reply and scam check (Demo Mode)", () => {
  it("demo listing matches the schema and has 13 tags", async () => {
    const r = await writeListing({ locale: "ta", productKey: "sari_tote", productName: "Sari tote", details: "", makerName: "Kamala", district: "Kalutara", materials: [] });
    expect(ListingOut.safeParse(r.data).success).toBe(true);
    expect(r.data.tags).toHaveLength(13);
    expect(r.data.title.length).toBeLessThanOrEqual(80);
  });
  it("Kamala's scam message is high risk; the genuine one is low", async () => {
    expect((await scamCheck("si", kamala.buyerMessages.scam)).risk).toBe("high");
    expect((await scamCheck("si", kamala.buyerMessages.genuine)).risk).toBe("low");
  });
  it("buyer reply fixture is returned in the maker's language", async () => {
    const r = await draftBuyerReply({ locale: "ta", message: kamala.buyerMessages.genuine });
    expect(r.data.reply_local).toMatch(/[஀-௿]/); // Tamil script
  });
});

// sharp is a native module; some locked-down Windows machines block it (Application Control).
const sharpOk = await import("sharp").then(() => true).catch(() => false);

describe.skipIf(!sharpOk)("posters", () => {
  it("wraps captions to the max lines", async () => {
    const { wrap } = await import("@/lib/media/poster");
    const lines = wrap("one two three four five six seven eight nine ten eleven twelve", 40, 200, 2);
    expect(lines.length).toBe(2);
    expect(lines[1].endsWith("…")).toBe(true);
  });
  it("renders a square PNG poster from a photo", async () => {
    const sharp = (await import("sharp")).default;
    const { renderPoster } = await import("@/lib/media/poster");
    const jpg = await sharp({ create: { width: 64, height: 64, channels: 3, background: "#9b2335" } }).jpeg().toBuffer();
    const png = await renderPoster({ template: "square", photo: `data:image/jpeg;base64,${jpg.toString("base64")}`, caption: "Handmade in Sri Lanka", maker: "Kamala", district: "Kalutara" });
    const meta = await sharp(png).metadata();
    expect([meta.width, meta.height, meta.format]).toEqual([1080, 1080, "png"]);
  });
});
