/**
 * Builds data/eval/scam_messages.jsonl: 120 synthetic buyer messages (60 scam, 60 genuine),
 * written by an OpenAI model (a different model family from the Meta classifier under test),
 * then split into dev (40) / test (80) with a fixed seed, stratified by label.
 * Run once; the committed file is the dataset. Usage: npx tsx scripts/eval/make-scam-set.ts
 */
import "dotenv/config";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EVAL_DIR, openaiJson, pool, shuffle } from "./common";

const OUT = join(EVAL_DIR, "scam_messages.jsonl");
const MODEL = "gpt-5-mini";

const SCAM = [
  "overpayment: buyer sends more money or a cheque for more than the price and asks the seller to return the difference",
  "fake payment notification: buyer says PayPal/bank sent an email, payment is on hold until the seller ships or provides tracking, or the seller must upgrade the account",
  "fake shipping agent: buyer insists on their own shipping agent/courier, or asks the seller to pay the agent, customs clearance or insurance fees",
  "off-platform payment: buyer wants to pay or talk outside the marketplace, by wire service, crypto, or a personal email/WhatsApp, often for a 'discount'",
  "credential or code phishing: buyer asks for a verification code, OTP, password, card details, ID or passport scan, or sends a 'verification' link",
  "advance fee or too good to be true: buyer will buy everything at any price but the seller must first pay a registration, license or membership fee; or a gift-card payment",
];
const GENUINE = [
  "product questions: size, colours, materials, care instructions, how it is made",
  "custom orders: personalisation, a specific colour, matching sets, with normal timelines",
  "shipping questions: cost and time to a country, tracking, combining orders, paid through the shop checkout",
  "wholesale or bulk inquiry from a small shop: asks for a price list, samples paid normally, minimum order quantity",
  "after-sale: thanks, a review, a small problem with a delivered item, a polite return question",
  "time-sensitive but legitimate: needs it for a birthday or wedding soon, asks if express shipping is possible via the shop",
];

interface Row {
  id: string;
  text: string;
  label: "scam" | "genuine";
  subtype: string;
  split?: "dev" | "test";
  synthetic: true;
  source: string;
}

async function main() {
  if (existsSync(OUT) && !process.argv.includes("--overwrite")) {
    console.log("Dataset already exists (use --overwrite to rebuild). Not changing it.");
    return;
  }
  const jobs = [...SCAM.map((s) => ({ s, label: "scam" as const })), ...GENUINE.map((s) => ({ s, label: "genuine" as const }))];
  const batches = await pool(jobs, 4, async ({ s, label }) => {
    const sys = `You write realistic test data for a scam detector that protects small handmade-craft sellers in Sri Lanka who sell online to foreign buyers.
Write 10 different English messages that a ${label === "scam" ? "SCAMMER pretending to be a buyer" : "GENUINE, honest buyer"} might send. Category: ${s}.
Vary length (1–6 sentences), tone (formal, casual, broken English, polite, pushy), buyer country, and product (sari bags, coir pots, batik, wood carvings, lace, cinnamon, brassware…).
${label === "scam" ? "Make some of them subtle (no obvious keywords) so detection is not trivial." : "Some may mention money, urgency, bulk or shipping, as real buyers do."}
Do not number them. Do not use real company names except PayPal, Western Union, Etsy, WhatsApp where natural. Return JSON {"messages": [string, ... 10]}.`;
    const r = await openaiJson<{ messages: string[] }>(MODEL, sys, "Write the 10 messages now.");
    return r.messages.slice(0, 10).map((text) => ({ text: text.trim(), label, subtype: s.split(":")[0] }));
  });
  const all = batches.flat();
  const rows: Row[] = all.map((m, i) => ({ id: `m${String(i + 1).padStart(3, "0")}`, ...m, synthetic: true, source: `written by ${MODEL} for Ratakata (2026-11-30)` }));
  // Stratified split, fixed seed: 20 scam + 20 genuine dev, the rest test.
  for (const label of ["scam", "genuine"] as const) {
    const ids = shuffle(rows.filter((r) => r.label === label).map((r) => r.id), 42);
    ids.forEach((id, k) => (rows.find((r) => r.id === id)!.split = k < 20 ? "dev" : "test"));
  }
  writeFileSync(OUT, rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  console.log(`Wrote ${rows.length} messages: ${rows.filter((r) => r.label === "scam").length} scam, ${rows.filter((r) => r.split === "dev").length} dev / ${rows.filter((r) => r.split === "test").length} test`);
}
main();
