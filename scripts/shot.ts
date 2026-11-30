/**
 * Dev helper: screenshot pages at 360×800. Usage:
 *   npx tsx scripts/shot.ts <outDir> /si /si/discover ...   (add --dark for dark theme)
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

async function main() {
  const [out, ...rest] = process.argv.slice(2);
  const dark = rest.includes("--dark");
  const full = rest.includes("--full");
  const paths = rest.filter((p) => p.startsWith("/"));
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 1, colorScheme: dark ? "dark" : "light", isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  page.on("console", (m) => m.type() === "error" && console.log("CONSOLE", m.text().slice(0, 300)));
  for (const p of paths) {
    await page.goto(`http://localhost:${process.env.PORT || 3000}${p}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    const name = (p.replace(/\//g, "_") || "root") + (dark ? "-dark" : "") + ".png";
    await page.screenshot({ path: join(out, name), fullPage: full });
    console.log(`${p} → ${name} scrollWidth=${scrollW}`);
  }
  await browser.close();
}
main();
