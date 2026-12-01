// Captures real Ratakata phone screens for the demo video (demo-video/public/screens).
// Runs the Kamala demo story against a running app (default http://localhost:3100, Demo Mode).
// Kamala's product photo is served from demo-video/public/img/sari-tote.png for these captures.
// Usage: node scripts/capture-demo-screens.mjs [baseUrl]
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = process.argv[2] || "http://localhost:3100";
const OUT = join(process.cwd(), "demo-video", "public", "screens");
const PHOTO = readFileSync(join(process.cwd(), "demo-video", "public", "img", "sari-tote.jpg"));
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.route("**/demo/kamala-tote-demo.jpg", (r) => r.fulfill({ status: 200, contentType: "image/jpeg", body: PHOTO }));
const page = await ctx.newPage();
const shot = async (name, opts = {}) => {
  await page.waitForTimeout(opts.wait ?? 900);
  await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: Boolean(opts.full) });
  console.log("✓", name);
};

// Load Kamala's story in Sinhala.
await page.goto(`${BASE}/si/settings`);
await page.getByRole("button", { name: /කමලාගේ/ }).click();
await page.getByText(/කමලාගේ කතාව සූදානම්/).waitFor();

await page.goto(`${BASE}/si`);
await shot("home");
await shot("home-full", { full: true });

await page.goto(`${BASE}/si/discover`);
await shot("discover");
await shot("discover-full", { full: true });

// Learn: tick the last steps and ask a question in Sinhala.
await page.goto(`${BASE}/si/learn`);
for (const n of ["නැව්ගත කිරීම", "ගෙවීම"]) await page.getByRole("checkbox", { name: n }).click();
await page.getByLabel(/ප්‍රශ්නය ටයිප්/).fill("අපනයනකරුවෙකු ලෙස ලියාපදිංචි වන්නේ කොහොමද?");
await page.getByRole("button", { name: "අහන්න" }).click();
await page.getByRole("link", { name: /Export Development Board/ }).first().waitFor({ timeout: 20000 });
await page.getByRole("link", { name: /Export Development Board/ }).first().scrollIntoViewIfNeeded();
await shot("learn-answer");
await page.evaluate(() => window.scrollTo(0, 0));
await shot("learn-full", { full: true });

// Market: trends, listing, posters.
await page.goto(`${BASE}/si/market`);
await page.getByText(/UN Comtrade/).first().waitFor();
await shot("market");
await shot("market-full", { full: true });
await page.getByRole("button", { name: "පෝස්ටර් සාදන්න" }).click();
await page.getByRole("button", { name: "පෝස්ටර් සාදන්න" }).waitFor({ timeout: 60000 });

// Approvals: before and after approving the listing.
await page.goto(`${BASE}/si/approvals`);
await shot("approvals");
await page.getByRole("button", { name: "අනුමත කරන්න" }).last().click();
await page.waitForTimeout(400);
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await shot("approvals-approved", { wait: 1200 });

// Sell: price + scam check.
await page.goto(`${BASE}/si/sell`);
await shot("sell-price");
await page.getByRole("button", { name: "Demo 1" }).click();
await page.getByRole("button", { name: /පරීක්ෂා කර/ }).click();
await page.getByText("ඉහළ අවදානම").waitFor({ timeout: 20000 });
// The page scrolls the result in smoothly; let that finish, then pin the verdict near the top.
await page.waitForTimeout(2000);
await page.getByText("ඉහළ අවදානම").first().evaluate((el) => {
  const y = el.getBoundingClientRect().top + window.scrollY - 140;
  window.scrollTo({ top: y, behavior: "instant" });
});
await shot("sell-scam", { wait: 1200 });
await shot("sell-scam-full", { full: true });

// Posters rendered by the app from the product photo (square + story).
for (const template of ["square", "story"]) {
  const r = await page.request.post(`${BASE}/api/poster`, {
    data: { template, photo: `data:image/jpeg;base64,${PHOTO.toString("base64")}`, caption: "One sari, one story, one bag. Handmade in Sri Lanka.", maker: "Kamala", district: "Kalutara" },
  });
  writeFileSync(join(OUT, `poster-${template}.png`), await r.body());
  console.log("✓ poster", template, r.status());
}

// English home + Tamil home for the language beat.
await page.goto(`${BASE}/ta`);
await shot("home-ta");
await page.goto(`${BASE}/en`);
await shot("home-en");

await browser.close();
