import { test, expect } from "@playwright/test";

test("final year form adapts to the selected service", async ({ page }) => {
  await page.goto("/final-year-projects");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "final year project",
  );
  await expect(page.getByLabel("Full name")).toHaveCount(0);
  await page.getByText("Software Development", { exact: true }).last().click();
  await expect(page.getByText("What are you trying to build?")).toBeVisible();
  await expect(page.getByLabel("Web application")).toBeVisible();
  await page.getByText("Research Projects", { exact: true }).last().click();
  await expect(
    page.getByText("Where do you need research support?"),
  ).toBeVisible();
  await expect(page.getByLabel("Web application")).toHaveCount(0);
  await expect(page.getByLabel("Full name")).toBeVisible();
});

test("final year page has no horizontal overflow at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/final-year-projects");
  await page.getByText("Project Documentation", { exact: true }).last().click();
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
  // 503 when delivery is unconfigured, otherwise 400 from validation.
  expect([400, 503]).toContain(response.status());
  expect((await response.json()).sent).toBeUndefined();
});
