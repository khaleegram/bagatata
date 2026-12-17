import { test, expect } from "@playwright/test";

test("final year form adapts to the selected service", async ({ page }) => {
  await page.goto("/final-year-projects");
  await expect(page.locator("#site-splash")).toHaveCount(0, { timeout: 20000 });
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "final year project",
  );
  await expect(page.getByLabel("Full name")).toHaveCount(0);
  await page
    .locator("label.fyp-row", { hasText: "Software Development" })
    .click();
  await expect(page.getByText("What do you want to build?")).toBeVisible();
  await expect(page.getByText("Web application")).toBeVisible();
  await page.locator("label.fyp-row", { hasText: "Research Projects" }).click();
  // Research has no sub-options.
  await expect(page.getByText("Where are you with the project?")).toBeVisible();
  await expect(page.getByText("Web application")).toHaveCount(0);
  await expect(page.getByLabel("Full name")).toBeVisible();
  await page
    .locator("label.fyp-row", { hasText: "Project Documentation" })
    .click();
  await expect(page.getByText("What are you documenting?")).toBeVisible();
  await expect(page.getByText("Mobile application")).toBeVisible();
  await expect(page.getByPlaceholder("DD/MM/YYYY")).toBeVisible();
});

test("final year page has no horizontal overflow at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/final-year-projects");
  await expect(page.locator("#site-splash")).toHaveCount(0, { timeout: 20000 });
  await page
    .locator("label.fyp-row", { hasText: "Project Documentation" })
    .click();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});

test("API rejects invalid requests and never fakes success", async ({
  request,
}) => {
  const response = await request.post("/api/final-year-projects", {
    data: { name: "A" },
  });
  expect([400, 503]).toContain(response.status());
  expect((await response.json()).sent).toBeUndefined();
});
