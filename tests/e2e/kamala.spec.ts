import { expect, test, type Page } from "@playwright/test";

/** When recording the video (E2E_VIDEO=1), hold each screen so a viewer can read it. */
const hold = (page: Page, ms = 2000) => (process.env.E2E_VIDEO === "1" ? page.waitForTimeout(ms) : Promise.resolve());

/** The full "Kamala from Kalutara" demo story in Demo Mode on a 360×800 screen. */
test.describe.configure({ mode: "serial" });

test("Kamala's journey: demo story → market → approvals → sell → scam warning", async ({ page }) => {
  await page.goto("/en/settings");
  await page.getByRole("button", { name: "Load Kamala's demo story" }).click();
  await expect(page.getByText("Kamala's story is ready")).toBeVisible();
  await hold(page);

  // Home shows the project.
  await page.goto("/en");
  await expect(page.getByText("Ayubowan, Kamala!")).toBeVisible();
  await hold(page);
  await expect(page.getByRole("link", { name: /Upcycled sari tote bags/ })).toBeVisible();
  await hold(page);

  // Discover shows the 3 ideas.
  await page.goto("/en/discover");
  await expect(page.getByRole("heading", { name: "3 ideas for you" })).toBeVisible();
  await hold(page);
  await expect(page.getByText("Coir plant pots")).toBeVisible();
  await hold(page);

  // Learn: tick the last two checklist items → step done.
  await page.goto("/en/learn");
  await page.getByRole("checkbox", { name: "Shipping" }).click();
  await page.getByRole("checkbox", { name: "Payment" }).click();
  await expect(page.getByRole("checkbox", { name: "Payment" })).toHaveAttribute("aria-checked", "true");
  // The coach answers with a citation (keyword retrieval in Demo Mode).
  await page.getByLabel("Type your question…").fill("Is registration with the EDB required for exporters?");
  await page.getByRole("button", { name: "Ask" }).click();
  await expect(page.getByRole("link", { name: /Export Development Board/ }).first()).toBeVisible();
  await hold(page);

  // Market: real Comtrade trend card + listing waiting for approval.
  await page.goto("/en/market");
  await expect(page.getByRole("heading", { name: "World import demand" })).toBeVisible();
  await hold(page);
  await expect(page.getByText(/Source: UN Comtrade/).first()).toBeVisible();
  await hold(page);
  await expect(page.getByText("Waiting for your approval")).toBeVisible();
  await hold(page);
  await page.getByRole("button", { name: "Make posters" }).click();
  await expect(page.getByText(/Sent to Approvals/)).toBeVisible({ timeout: 30_000 });
  await hold(page);
  // All three posters are rendered one after another; wait until the button is back.
  await expect(page.getByRole("button", { name: "Make posters" })).toBeVisible({ timeout: 60_000 });
  await hold(page);

  // Approvals: approve the listing and one poster.
  await page.goto("/en/approvals");
  await expect(page.getByRole("heading", { name: /Waiting/ })).toBeVisible();
  await hold(page);
  const approve = page.getByRole("button", { name: "Approve" });
  const before = await approve.count();
  expect(before).toBeGreaterThanOrEqual(4);
  await approve.first().click();
  await expect(page.getByText("Approved").first()).toBeVisible();
  await hold(page);
  await expect(page.getByRole("button", { name: "Approve" })).toHaveCount(before - 1);

  // Sell: price + scam message flagged as high risk, reply approved.
  await page.goto("/en/sell");
  await expect(page.getByText("Suggested price")).toBeVisible();
  await hold(page);
  await page.getByRole("button", { name: "Demo 1" }).click();
  await page.getByRole("button", { name: "Check and draft reply" }).click();
  await expect(page.getByText("High risk")).toBeVisible();
  await hold(page);
  await expect(page.getByText(/Stop. Do not send goods or money/)).toBeVisible();
  await hold(page);
  await page.getByRole("button", { name: "Approve and copy" }).click();
  await expect(page.getByText("Copied")).toBeVisible();
  await hold(page);

  // Project shows progress.
  await page.goto("/en");
  await expect(page.getByText(/of 4 steps done/).first()).toBeVisible();
  await hold(page);
});

test.describe("offline", () => {
  test.use({ serviceWorkers: "allow" });
  test("works offline after the first load (service worker)", async ({ page, context }) => {
  await page.goto("/en/settings");
  await page.getByRole("button", { name: "Load Kamala's demo story" }).click();
  await expect(page.getByText("Kamala's story is ready")).toBeVisible();
  await hold(page);
  // Visit the pages once so they are cached, and wait for the service worker.
  for (const p of ["/en", "/en/sell", "/en/market", "/en/approvals"]) await page.goto(p);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();

  await context.setOffline(true);
  await page.goto("/en/sell");
  await expect(page.getByText("You are offline")).toBeVisible();
  await hold(page);
  await page.getByRole("button", { name: "Demo 1" }).click();
  await page.getByRole("button", { name: "Check and draft reply" }).click();
  await expect(page.getByText("High risk")).toBeVisible();
  await hold(page);
  await page.goto("/en");
  await expect(page.getByText("Ayubowan, Kamala!")).toBeVisible();
  await hold(page);
  await context.setOffline(false);
});
});
