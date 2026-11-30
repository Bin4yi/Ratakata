import { test } from "@playwright/test";

/** Screenshot of every main screen at 360×800 (saved to docs/screenshots/). */
const SCREENS = [
  ["home", "/si"],
  ["onboarding", "/si/onboarding"],
  ["discover", "/si/discover"],
  ["learn", "/si/learn"],
  ["market", "/si/market"],
  ["sell", "/si/sell"],
  ["approvals", "/si/approvals"],
  ["settings", "/en/settings"],
  ["wali-gallery", "/en/settings/wali"],
  ["officer", "/en/officer"],
  ["home-ta", "/ta"],
  ["home-en", "/en"],
] as const;

test("main screens at 360×800", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("/si/settings");
  await page.getByRole("button", { name: /කමලාගේ/ }).click();
  await page.getByText(/කමලාගේ කතාව සූදානම්/).waitFor();
  for (const [name, path] of SCREENS) {
    // Retry once: the service worker can claim the page mid-navigation in a fresh profile.
    await page.goto(path).catch(() => page.goto(path));
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(600);
    await page.screenshot({ path: `docs/screenshots/${name}.png` });
  }
  // Dark theme samples
  await page.emulateMedia({ colorScheme: "dark" });
  for (const [name, path] of [["home-dark", "/si"], ["sell-dark", "/si/sell"]] as const) {
    await page.goto(path).catch(() => page.goto(path));
    await page.waitForTimeout(600);
    await page.screenshot({ path: `docs/screenshots/${name}.png` });
  }
});
