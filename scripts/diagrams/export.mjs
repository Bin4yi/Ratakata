// Rasterises docs/diagrams/*.html to PNG (the <svg> only, 2x) for the README.
// Usage: node scripts/diagrams/export.mjs [scale]
import { chromium } from "@playwright/test";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const DIR = join(process.cwd(), "docs", "diagrams");
const scale = Number(process.argv[2] || 2);
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: scale, viewport: { width: 1400, height: 1000 } });
for (const f of readdirSync(DIR).filter((n) => n.endsWith(".html"))) {
  await page.goto(pathToFileURL(join(DIR, f)).href);
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  const out = join(DIR, f.replace(/\.html$/, ".png"));
  await page.locator("svg").first().screenshot({ path: out });
  console.log("✓", out);
}
await browser.close();
