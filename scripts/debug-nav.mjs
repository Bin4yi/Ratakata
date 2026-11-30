// Dev helper: log every navigation while visiting a list of paths. Usage: node scripts/debug-nav.mjs <base> <path>...
import { chromium } from "@playwright/test";

const [base, ...paths] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 360, height: 800 } });
p.on("framenavigated", (f) => f === p.mainFrame() && console.log("  navigated →", f.url()));
p.on("pageerror", (e) => console.log("  PAGEERROR", e.message));
await p.goto(`${base}/si/settings`);
await p.getByRole("button", { name: /කමලාගේ/ }).click();
await p.getByText(/කමලාගේ කතාව සූදානම්/).waitFor();
for (const path of paths) {
  console.log("goto", path);
  try {
    await p.goto(base + path);
    await p.waitForLoadState("networkidle");
  } catch (e) {
    console.log("  ERROR", e.message.split("\n")[0]);
  }
}
await b.close();
