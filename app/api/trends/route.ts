import { NextResponse } from "next/server";
import { getProduct } from "@/lib/data/hs-codes";
import { seasonsFor, tagsForHs } from "@/lib/data/seasons";
import { trendForProduct } from "@/lib/data/trends";

/** Trend + season data for one product, from the UN Comtrade snapshot. */
export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get("key") ?? "";
  const product = getProduct(key);
  if (!product) return NextResponse.json({ error: "unknown product" }, { status: 404 });
  const trend = trendForProduct(product);
  const tags = tagsForHs(product.hs);
  const seasons = trend.topBuyers.slice(0, 4).map((b) => ({ country: b, seasons: seasonsFor(b.iso3, tags) }));
  return NextResponse.json(
    { product: { key: product.key, hs: product.hs, names: product.names, hsDescription: product.hsDescription, hsConfidence: product.hsConfidence }, trend, seasons },
    { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } },
  );
}
