// Captures the extra feature screens for the longer demo video (demo-video/public/screens):
// onboarding, Wali gallery, export checklist, public maker page + QR, genuine buyer reply,
// co-op officer dashboard and the offline state. Needs the app running (default :3100).
// Usage: node scripts/capture-demo-extra.mjs [baseUrl]
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BASE = process.argv[2] || "http://localhost:3100";
const OUT = join(process.cwd(), "demo-video", "public", "screens");
const PHOTO = readFileSync(join(process.cwd(), "demo-video", "public", "img", "sari-tote.jpg"));
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const device = { viewport: { width: 360, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const ctx = await browser.newContext({ ...device, serviceWorkers: "block" });
await ctx.route("**/demo/kamala-tote-demo.jpg", (r) => r.fulfill({ status: 200, contentType: "image/jpeg", body: PHOTO }));
const page = await ctx.newPage();
const shot = async (p, name, opts = {}) => {
  await p.waitForTimeout(opts.wait ?? 900);
  await p.screenshot({ path: join(OUT, `${name}.png`), fullPage: Boolean(opts.full) });
  console.log("✓", name);
};
const step = async (name, fn) => {
  try {
    await fn();
  } catch (e) {
    console.log("✗", name, e.message.split("\n")[0]);
  }
};

// Onboarding (fresh visitor: language + role choice).
await step("onboarding", async () => {
  await page.goto(`${BASE}/si/onboarding`);
  await shot(page, "onboarding");
});

// Load Kamala's story.
await page.goto(`${BASE}/si/settings`);
await page.getByRole("button", { name: /කමලාගේ/ }).click();
await page.getByText(/කමලාගේ කතාව සූදානම්/).waitFor();

await step("wali", async () => {
  await page.goto(`${BASE}/si/settings/wali`);
  await shot(page, "wali", { wait: 1500 });
  await shot(page, "wali-full", { full: true });
});

await step("learn-checklist", async () => {
  await page.goto(`${BASE}/si/learn`);
  await shot(page, "learn-checklist");
});

await step("maker-page", async () => {
  // The public page only shows text the maker approved: approve the listing draft first.
  await page.goto(`${BASE}/si/approvals`);
  const card = page.locator("article, section, li, div").filter({ hasText: "Upcycled Silk Sari Tote Bag" }).filter({ has: page.getByRole("button", { name: /අනුමත කරන්න/ }) }).last();
  await card.getByRole("button", { name: /අනුමත කරන්න/ }).first().click();
  await page.waitForTimeout(5000); // outbox sync to the server
  for (let i = 0; i < 5; i++) {
    await page.goto(`${BASE}/m/kamala-sari-tote`);
    if (!(await page.getByText("has not published").count())) break;
    await page.waitForTimeout(3000);
  }
  await shot(page, "maker-page", { wait: 1500 });
  await shot(page, "maker-page-full", { full: true });
});

await step("buyer-reply", async () => {
  await page.goto(`${BASE}/si/sell`);
  await page.getByRole("button", { name: "Demo 2" }).click();
  await page.getByRole("button", { name: /පරීක්ෂා කර/ }).click();
  await page.locator("#reply").waitFor({ timeout: 40000 });
  await page.waitForTimeout(2000);
  await page.locator("#reply").evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 420, behavior: "instant" }));
  await shot(page, "buyer-reply", { wait: 1200 });
  await shot(page, "buyer-reply-full", { full: true });
});

await step("officer", async () => {
  await page.goto(`${BASE}/si/officer`);
  await page.locator("#oname").fill("Nimal");
  await page.locator("#opin").fill("1234");
  await page.locator("button[type=submit]").first().click();
  await page.waitForTimeout(2500);
  await shot(page, "officer");
  await shot(page, "officer-full", { full: true });
});

// Offline: a context with the service worker on, so the cached app shell keeps working.
await step("offline", async () => {
  const octx = await browser.newContext({ ...device });
  await octx.route("**/demo/kamala-tote-demo.jpg", (r) => r.fulfill({ status: 200, contentType: "image/jpeg", body: PHOTO }));
  const p = await octx.newPage();
  await p.goto(`${BASE}/si/settings`);
  await p.getByRole("button", { name: /කමලාගේ/ }).click();
  await p.getByText(/කමලාගේ කතාව සූදානම්/).waitFor();
  for (const path of ["/si", "/si/learn", "/si/discover"]) {
    await p.goto(`${BASE}${path}`);
    await p.waitForTimeout(1200);
  }
  await p.evaluate(() => navigator.serviceWorker?.ready);
  await octx.setOffline(true);
  await p.goto(`${BASE}/si/learn`).catch(() => {});
  await p.waitForTimeout(1500);
  await shot(p, "offline");
  await octx.close();
});

await browser.close();
