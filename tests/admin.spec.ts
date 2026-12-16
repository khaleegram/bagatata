import { test, expect } from "@playwright/test";

/**
 * Needs DATABASE_URL=pglite://memory and ADMIN_PASSWORD set (see `pnpm test:db`).
 * Skipped otherwise so the default suite still runs without a database.
 */
const enabled =
  process.env.DATABASE_URL === "pglite://memory" &&
  (process.env.ADMIN_PASSWORD ?? "").length >= 12;
test.skip(!enabled, "database test env not set");
test.setTimeout(120_000);

const payload = {
  service: "software",
  serviceDetail: "Web application",
  stage: "I have an approved topic",
  name: "Ada Test Student",
  whatsapp: "08012345678",
  email: "ada@example.com",
  university: "Test University",
  department: "Computer Science",
  programme: "BSc Computer Science",
  deadline: "2027-03-01",
  description: "A web app that helps students book study rooms on campus.",
  consent: "on",
};

test("admin area is private until you sign in", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.getByLabel("Password").fill("definitely-the-wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("That password isn’t right.")).toBeVisible();
  await page.goto("/admin/BGT-FYP-000000-XXXXX");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("a submitted request is saved and managed from the admin page", async ({
  page,
  request,
}) => {
  const bad = await request.post("/api/final-year-projects", {
    data: { ...payload, serviceDetail: "Not a real option" },
  });
  expect(bad.status()).toBe(400);

  const response = await request.post("/api/final-year-projects", {
    data: payload,
  });
  expect(response.status()).toBe(200);
  const { sent, reference } = await response.json();
  expect(sent).toBe(true);
  expect(reference).toMatch(/^BGT-FYP-\d{6}-[A-Z0-9]{5}$/);

  await page.goto("/admin/login");
  await page.getByLabel("Password").fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("heading", { name: "Project enquiries" }),
  ).toBeVisible();

  // Find it by reference, open it.
  await page.locator("#q").fill(reference);
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("link", { name: /Ada Test Student/ }).click();
  await expect(
    page.getByRole("heading", { name: "Ada Test Student" }),
  ).toBeVisible();
  await expect(
    page.getByText("Web application", { exact: false }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /WhatsApp 08012345678/ }),
  ).toHaveAttribute("href", "https://wa.me/2348012345678");

  // Change status and add a note; both show in the activity history.
  await page.getByLabel("Status", { exact: true }).selectOption("consultation");
  await page.getByRole("button", { name: "Update status" }).click();
  await expect(page.getByText("New → Consultation")).toBeVisible();
  await page
    .getByLabel("Note")
    .fill("Called on WhatsApp, agreed to a scoping call.");
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(page.getByText("agreed to a scoping call")).toBeVisible();

  // The list reflects the new status.
  await page.goto("/admin?status=consultation");
  await expect(
    page.getByRole("link", { name: /Ada Test Student/ }),
  ).toBeVisible();
  await page.goto("/admin?status=new");
  await expect(
    page.getByRole("link", { name: /Ada Test Student/ }),
  ).toHaveCount(0);

  // Delete for a data-removal request.
  await page.goto(`/admin/${reference}`);
  await page.getByText("Delete this enquiry").click();
  await page.getByRole("button", { name: "Delete permanently" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto(`/admin/${reference}`);
  await expect(page.getByText(/could not be found|404/i).first()).toBeVisible();

  // Signing out locks it again.
  await page.goto("/admin");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});
