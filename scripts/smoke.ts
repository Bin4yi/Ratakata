/**
 * Live smoke test: ONE tiny call per provider (the only place paid APIs are called in testing).
 * `npm run smoke` — providers only.  `npm run smoke -- --full` — also runs each app task once
 * through the router (Discover, Coach, Listing, Buyer reply, Scam check) and prints latency.
 */
import "dotenv/config";
import { geminiBackupProvider, geminiProvider } from "../lib/ai/gemini";
import { metaProvider } from "../lib/ai/meta";
import { openaiProvider } from "../lib/ai/openai";
import { extractJson } from "../lib/ai/router";

async function provider(p: typeof metaProvider) {
  if (!p.available()) return console.log(`- ${p.name}: no key, skipped`);
  try {
    const r = await p.chat({ system: "Return JSON only.", messages: [{ role: "user", content: 'Return {"ok": true}' }], json: true, maxTokens: 50 });
    console.log(`✓ ${p.name} (${r.model}) ${r.latencyMs} ms →`, extractJson(r.text), r.usage);
  } catch (e) {
    console.log(`✗ ${p.name}:`, (e as Error).message);
  }
}

async function full() {
  const { discoverIdeas } = await import("../lib/services/discover");
  const { askCoach } = await import("../lib/services/coach");
  const { writeListing } = await import("../lib/services/listing");
  const { draftBuyerReply, scamCheck } = await import("../lib/services/buyer");
  const kamala = (await import("../data/demo/kamala.json")).default;

  const t = async (name: string, f: () => Promise<{ meta: { provider: string; latencyMs: number; fellBack: boolean } } & Record<string, unknown>>) => {
    const s = Date.now();
    try {
      const r = await f();
      console.log(`✓ ${name}: ${r.meta.provider} ${Date.now() - s} ms fellBack=${r.meta.fellBack}`);
      return r;
    } catch (e) {
      console.log(`✗ ${name}:`, (e as Error).message);
    }
  };
  const d = await t("discover", () => discoverIdeas({ locale: "si", materials: ["coconut husks", "old saris", "coconut shells"], skills: ["sewing"], extra: "", district: "Kalutara", hoursPerWeek: 12, budgetLkr: 5000 }));
  console.log("   ", (d as { ideas?: { key: string; title: string }[] })?.ideas?.map((i) => `${i.key}: ${i.title}`));
  const c = await t("coach", () => askCoach({ locale: "si", question: "අපනයනකරුවෙකු ලෙස ලියාපදිංචි වන්නේ කොහොමද?" }));
  console.log("   ", JSON.stringify(c).slice(0, 400));
  await t("listing", () => writeListing({ locale: "si", productKey: "coir_pots", productName: "Coir plant pots", details: "small round pots, 10 cm", makerName: "Kamala", district: "Kalutara", materials: ["coconut husk"] }));
  await t("buyer-reply", () => draftBuyerReply({ locale: "ta", message: kamala.buyerMessages.genuine, productName: "Sari tote", priceUsd: 18, makerName: "Kamala" }));
  const s = await t("scam-check", () => scamCheck("en", kamala.buyerMessages.scam));
  console.log("   ", JSON.stringify(s).slice(0, 300));
}

(async () => {
  await provider(geminiProvider);
  await provider(geminiBackupProvider);
  await provider(metaProvider);
  await provider(openaiProvider);
  if (process.argv.includes("--full")) await full();
})();
