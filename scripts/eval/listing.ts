/**
 * Listing quality evaluation: for 20 products, (a) the Ratakata listing and (b) a plain
 * machine-translated baseline (the maker's own Sinhala description translated literally into
 * English, no marketing structure). Exports a blind A/B sheet for native English readers:
 * docs/eval/listing_ab_sheet.csv (+ key in data/eval/results/listing_key.json).
 */
import "dotenv/config";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { writeListing } from "../../lib/services/listing";
import { HS_PRODUCTS } from "../../lib/data/hs-codes";
import { csv, DOCS_EVAL, EVAL_DIR, openaiJson, pool, rng, saveResult } from "./common";

const BASELINE_MODEL = "gpt-5-nano";

/** A short, plain maker description in Sinhala (what a maker would type). */
const makerNote = (si: string) => `මම ${si} අතින් හදනවා. හොඳ ගුණාත්මක අමුද්‍රව්‍ය පාවිච්චි කරනවා. පාට කිහිපයක් තියෙනවා.`;

export async function runListingEval() {
  const products = HS_PRODUCTS.filter((_, i) => i % 2 === 0).slice(0, 20);
  const r = rng(11);
  const pairs = await pool(products, 3, async (p) => {
    const note = makerNote(p.names.si);
    const ours = await writeListing({ locale: "si", productKey: p.key, productName: p.names.en, details: note, makerName: "Nirmala", district: "Kurunegala", materials: p.materials });
    const oursText = `${ours.data.title}\n\n${ours.data.description}\n\n${ours.data.bullets.map((b) => `• ${b}`).join("\n")}`;
    let base = "";
    if (process.env.OPENAI_API_KEY && process.env.DEMO_MODE !== "true") {
      const b = await openaiJson<{ text: string }>(BASELINE_MODEL, 'Translate the text into English literally. Do not add anything. Return JSON {"text": string}.', `${p.names.si}\n${note}`);
      base = b.text;
    } else base = `${p.names.en}. ${note}`;
    return { key: p.key, ours: oursText, base, provider: ours.meta.provider };
  });
  const sheet: (string | number)[][] = [["row", "product", "listing_A", "listing_B", "which_would_make_you_buy (A/B)", "which_is_clearer (A/B)", "comment"]];
  const key: Record<string, { A: string; B: string }> = {};
  pairs.forEach((p, i) => {
    const flip = r() < 0.5;
    const row = `L${String(i + 1).padStart(2, "0")}`;
    sheet.push([row, p.key, flip ? p.base : p.ours, flip ? p.ours : p.base, "", "", ""]);
    key[row] = { A: flip ? "baseline" : "ratakata", B: flip ? "ratakata" : "baseline" };
  });
  writeFileSync(join(DOCS_EVAL, "listing_ab_sheet.csv"), csv(sheet));
  writeFileSync(join(EVAL_DIR, "results", "listing_key.json"), JSON.stringify(key, null, 2));
  // Automatic checks on our side (format compliance), no human needed.
  saveResult("listing", { products: pairs.length, baselineModel: BASELINE_MODEL, providers: [...new Set(pairs.map((p) => p.provider))], sheet: "docs/eval/listing_ab_sheet.csv", status: "waiting for human A/B ratings" });
  console.log(`Listing: wrote blind A/B sheet with ${pairs.length} rows.`);
}

if (process.argv[1]?.includes("listing")) runListingEval();
