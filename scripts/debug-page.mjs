// Dev helper: load the Kamala demo, open a page, print page errors and save a screenshot.
// Usage: node scripts/debug-page.mjs <baseUrl> <path> <out.png>
import { chromium } from "@playwright/test";

const [base = "http://localhost:3101", path = "/en", out = "debug.png"] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 360, height: 800 } });
p.on("pageerror", (e) => console.log("PAGEERROR", e.message, (e.stack || "").split("\n").slice(0, 4).join(" | ")));
p.on("console", (m) => m.type() === "error" && console.log("CONSOLE", m.text().slice(0, 300)));
await p.goto(`${base}/en/settings`);
await p.getByRole("button", { name: "Load Kamala's demo story" }).click();
await p.getByText("Kamala's story is ready").waitFor();
await p.goto(`${base}${path}`);
await p.waitForTimeout(3000);
await p.screenshot({ path: out, fullPage: true });
console.log("headings:", await p.getByRole("heading").allInnerTexts());
await b.close();
