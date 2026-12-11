import { test, expect } from "@playwright/test";
test("Guide, terminal, project routing and direct access", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "City guide", exact: true }).click();
  await page.getByRole("button", { name: "Show me his AI projects" }).click();
  await page.getByRole("link", { name: "Browse AI projects" }).click();
  await expect(
    page.getByRole("heading", { name: "Project exhibits." }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: /TrafficAI/ })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "How it works" }),
  ).toBeVisible();
  await page.keyboard.press("Backquote");
  await page
    .getByRole("textbox", { name: "Terminal command" })
    .fill("goto cloud");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/districts\/cloud/);
  await page.getByRole("link", { name: "Open exhibit" }).click();
  await page.getByRole("button", { name: "Database", exact: true }).click();
  await expect(
    page.getByText("The database returns a result", { exact: false }),
  ).toBeVisible();
});
test("Mobile two-dimensional navigation and résumé", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("saigo:quality", "2d"));
  await page.goto("/");
  await expect(page.getByText("2D CITY ATLAS", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Open district map" }).click();
  await page
    .getByRole("link", { name: "Knowledge Campus", exact: true })
    .click();
  await expect(page).toHaveURL(/districts\/knowledge/);
  await page.getByRole("button", { name: "Navigation menu" }).click();
  await page.getByRole("link", { name: "Profile", exact: true }).last().click();
  await expect(
    page.getByRole("link", { name: "Download résumé", exact: true }).first(),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
