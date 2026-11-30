import { expect, test } from "@playwright/test";

const ROUTES = ["", "/discover", "/learn", "/market", "/sell", "/approvals", "/settings", "/onboarding", "/officer", "/settings/wali"];
const LOCALES = ["si", "ta", "en"];

test("no horizontal scroll on any screen, in any language", async ({ page }) => {
  for (const l of LOCALES) {
    for (const r of ROUTES) {
      await page.goto(`/${l}${r}`);
      const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      expect(sw, `${l}${r}`).toBeLessThanOrEqual(cw + 1);
    }
  }
});

test("320 px wide screen has no horizontal scroll", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const r of ROUTES) {
    await page.goto(`/si${r}`);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw, r).toBeLessThanOrEqual(321);
  }
});

test("tap targets in the bottom navigation are at least 48 px", async ({ page }) => {
  await page.goto("/si");
  const boxes = await page.locator("nav[aria-label] a").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [r.width, r.height]));
  expect(boxes.length).toBe(5);
  for (const [w, h] of boxes) {
    expect(w).toBeGreaterThanOrEqual(48);
    expect(h).toBeGreaterThanOrEqual(48);
  }
});

test("language switch keeps the page and changes the script", async ({ page }) => {
  await page.goto("/en/settings");
  await page.getByRole("link", { name: /தமிழ்/ }).click();
  await expect(page).toHaveURL(/\/ta\/settings/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ta");
});

test("Discover asks one question per screen", async ({ page }) => {
  await page.goto("/en/discover");
  await expect(page.getByText("Question 1 of 7")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Question 2 of 7")).toBeVisible();
});

test("maker page is public and shows the approved story", async ({ page }) => {
  await page.goto("/m/kamala-sari-tote");
  await expect(page.getByText("Handmade in Sri Lanka")).toBeVisible();
  await expect(page.getByText(/by Kamala/)).toBeVisible();
  await expect(page.getByRole("img", { name: /QR code/ })).toBeVisible();
});
