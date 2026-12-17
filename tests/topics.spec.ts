import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

/** Needs the database test env (see `pnpm test:db`). */
const enabled =
  process.env.DATABASE_URL === "pglite://memory" &&
  (process.env.ADMIN_PASSWORD ?? "").length >= 12;

test("topic bank has 20 packs of 3 unique topics", () => {
  const source = readFileSync("src/content/topic-packs.ts", "utf8");
  const titles = [...source.matchAll(/^\s+"([^"]{20,})",?$/gm)].map(
    (m) => m[1],
  );
  expect(titles).toHaveLength(60);
  expect(new Set(titles.map((t) => t.toLowerCase())).size).toBe(60);
  expect((source.match(/^\s+id: \d+,/gm) ?? []).length).toBe(20);
});

test.describe("claiming packs", () => {
  test.skip(!enabled, "database test env not set");
  test.describe.configure({ mode: "serial" });
  test.setTimeout(120_000);

  const claim = (packId: number, whatsapp: string, name = "Test Student") => ({
    packId,
    name,
    whatsapp,
  });

  test("every open pack shows its topics before claiming", async ({
    page,
    request,
  }) => {
    const html = await (await request.get("/final-year-projects")).text();
    expect(html).toContain("Hausa-Language WhatsApp Chatbot");
    await page.goto("/final-year-projects#topics");
    await expect(page.locator("#site-splash")).toHaveCount(0, {
      timeout: 20000,
    });
    await expect(page.locator("#fyp-panel-topics")).toBeVisible();
    await expect(page.locator("#fyp-panel-request")).toBeHidden();
    await expect(page.locator(".tb-card")).toHaveCount(20);
    await expect(page.locator(".tb-left")).toContainText("20");
  });

  test("/project-topics redirects into the Final Year page", async ({
    page,
  }) => {
    await page.goto("/project-topics");
    await expect(page).toHaveURL(/\/final-year-projects#topics/);
  });

  test("a student claims a pack through the page and it disappears", async ({
    page,
    request,
  }) => {
    await page.goto("/final-year-projects#topics");
    await expect(page.locator("#site-splash")).toHaveCount(0, {
      timeout: 20000,
    });
    await page.locator(".tb-claim").first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByLabel("Department")).toHaveCount(0);
    await dialog.getByLabel("Full name").fill("Aisha Bello");
    await dialog.getByLabel("WhatsApp number").fill("08031112222");
    await dialog.getByRole("button", { name: "Claim this pack" }).click();
    await expect(
      page.getByRole("heading", { name: "Your 3 topics" }),
    ).toBeVisible();
    await expect(page.getByText(/BGT-T-/)).toHaveCount(0);
    await expect(page.locator(".tb-left")).toContainText("19");
    await expect(page.locator(".tb-card")).toHaveCount(19);
    // Nobody else is sent the claimed pack's text.
    const html = await (await request.get("/final-year-projects")).text();
    expect(html).not.toContain("Hausa-Language WhatsApp Chatbot");
    // Remembered on this device after reload.
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Your 3 topics" }),
    ).toBeVisible();
  });

  test("a claimed pack and a repeat phone number are refused", async ({
    request,
  }) => {
    const taken = await request.post("/api/topics/claim", {
      data: claim(1, "08099990001"),
    });
    expect(taken.status()).toBe(409);
    expect((await taken.json()).taken).toBe(true);
    const samePhone = await request.post("/api/topics/claim", {
      data: claim(5, "+234 803 111 2222"), // same number as Aisha, different format
    });
    expect(samePhone.status()).toBe(409);
    // They are shown the pack they already hold instead of an error wall.
    expect((await samePhone.json()).existing).toBe(true);
    const bad = await request.post("/api/topics/claim", {
      data: claim(5, "12"),
    });
    expect(bad.status()).toBe(400);
  });

  test("two students racing for one pack: exactly one wins", async ({
    request,
  }) => {
    const [a, b] = await Promise.all([
      request.post("/api/topics/claim", {
        data: claim(2, "08031230001", "Racer A"),
      }),
      request.post("/api/topics/claim", {
        data: claim(2, "08031230002", "Racer B"),
      }),
    ]);
    expect([a.status(), b.status()].sort()).toEqual([200, 409]);
  });

  test("a student reopens their pack by WhatsApp number; strangers get nothing", async ({
    request,
  }) => {
    const claimed = await request.post("/api/topics/claim", {
      data: claim(3, "08031230003", "Number Tester"),
    });
    const { pack } = await claimed.json();
    expect(pack.code).toBeUndefined();
    const ok = await request.post("/api/topics/lookup", {
      data: { whatsapp: "+234 803 123 0003" },
    });
    expect((await ok.json()).pack.software).toHaveLength(2);
    const none = await request.post("/api/topics/lookup", {
      data: { whatsapp: "08000000000" },
    });
    expect(none.status()).toBe(404);
    const junk = await request.post("/api/topics/lookup", {
      data: { whatsapp: "nope" },
    });
    expect(junk.status()).toBe(400);
  });

  test("admin sees claims and can release a pack", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Password").fill(process.env.ADMIN_PASSWORD!);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await page.goto("/admin/topics");
    await expect(page.getByText("Aisha Bello")).toBeVisible();
    await expect(
      page.getByRole("link", { name: /WhatsApp 08031112222/ }),
    ).toHaveAttribute("href", "https://wa.me/2348031112222");
    const row = page.locator("li", { hasText: "Aisha Bello" });
    await row.getByText("Release pack").click();
    await row.getByRole("button", { name: "Release", exact: true }).click();
    await expect(page.getByText("Aisha Bello")).toHaveCount(0);
  });
});
