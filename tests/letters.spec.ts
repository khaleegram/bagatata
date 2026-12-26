import { test, expect, type Page } from "@playwright/test";

/**
 * Admin letter writer. Needs ADMIN_PASSWORD (run with `pnpm test:db`).
 * The writer itself uses no database — only admin auth and browser storage.
 */
const enabled = (process.env.ADMIN_PASSWORD ?? "").length >= 12;
test.skip(!enabled, "ADMIN_PASSWORD not set (run via pnpm test:db)");
test.setTimeout(120_000);

/** A 220×76 transparent PNG with a black signature-like stroke. */
const SIGNATURE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAANwAAABMCAYAAAAGPNnCAAAC80lEQVR42u3czW7qMBAGUIK6jHj/56zY01UlhID82B5PnHNW90ptkzj+PIltuFwAAAAAAAAAAAAAAAAAgK7m+faY59tDS5DFdeSwffs/CFxQ+EDgAgImeAgcCNy4j4+qHAKH2VuBM4ky+rUL3eCBaz2y6kDb20ebDRq4bOtiZ+to365X6AZ/pPy/wTVv9Ke/db//Tvf77+RWG4BOE7isN/MsnWztdQrdCSZNatzkb9Xt3b9Vrs+VX+gOHrjsN3DkDrbm2oTuhMsCLW7wu450pir3rU1f2yF76EZaN5yyBGlvGNY8Tpb8/OhhW/q9nu2y1H+OeM/CK9zWIEQdP2KE7j1KL117lkq3tq2e2/UoFfB65HejmtUq6oa1Pk5pm/QMXWlwXgOYMYTXHiPsmapc5O6OWgNQdOhahiNbAH9Gm/krCdM83x41w7i0uyPqWHvb8d3uoF7n/Hrcvdf7+nvRrxhTVOC2jJprGqHGaN5ykiBiwqh0kqRXG7VqmxqDTusATj0fazIGLrpDtZqlbT14tH5PrnHutap+zRBOvapbSadvPVnSaomixTR31DJHSTtFBy1zAK9Z3916vgfuOfanDrlle9nW40auKe6ZSNkyURGxyfz/GD03tKcYBWssXpdOlkS/C5Y+CvZawF9zrVkqWuR2uPAKV1KRtgQr23rZ3rDueWTOOgv8/HGrTBUtYxW8jrarI/I8SyvjntBFTJK0XKc72ucTawdwyrTgunfSoeWMVsRj7drJlAxhG+XR8TLaTpOjNXDP9bvSyZRebb320VnYKla42lVn6/tJxM6H52NkWSzPNLBl+5TB6SrcURt76Z2qdceqseex53uOita4wvXeqdHixvY8duT0NINUuKN3gtIp/Z6fXWPgwLVcC8rcmSLP7dNXIQibCte9M0b87R4d/TVkwnbCwEXsdMjWsXqej5CN40d108lJXOEi9/Gt+To3uJxhWeA5eIIAF99cDAAAAAAAAAAAAAAAAAAAAI/sD6XqyttY/qyUAAAAASUVORK5CYII=",
  "base64",
);

async function openWriter(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Password").fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/, { timeout: 60_000 });

  await page.getByRole("link", { name: "Letter writer" }).click();
  await expect(page).toHaveURL(/\/admin\/letters$/);
  await expect(
    page.getByRole("heading", { name: "Letter writer" }),
  ).toBeVisible();
  await expect(page.locator("#site-splash")).toHaveCount(0, {
    timeout: 20_000,
  });
  await expect(page.locator(".lw-page-sheet").first()).toBeVisible();
}

test("the letter writer is private and reachable from the admin sidebar", async ({
  page,
}) => {
  await page.goto("/admin/letters");
  await expect(page).toHaveURL(/\/admin\/login/);

  await page.getByLabel("Password").fill(process.env.ADMIN_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/, { timeout: 60_000 });

  await page.goto("/admin/letters");
  await expect(
    page.getByRole("link", { name: "Letter writer" }),
  ).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".lw-page-sheet").first()).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.goto("/admin/letters");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("drafting updates the formal A4 preview and survives reload", async ({
  page,
}) => {
  await openWriter(page);

  const preview = page.locator(".lw-page-sheet").first();
  // Letterhead facts
  await expect(preview).toContainText("Minister Hill · Zuba, Abuja");
  await expect(preview).toContainText("RC 9936491");
  await expect(preview).toContainText("Bagatata Technologies Limited");
  // Today's date is filled in on mount
  await expect(page.getByLabel("Date")).not.toHaveValue("");
  // Sample letter is loaded first
  await expect(preview).toContainText("Building what should exist");
  // No reference line; dated on the right; centred uppercase subject
  await expect(page.getByLabel("Our reference")).toHaveCount(0);
  await expect(preview).not.toContainText("Our ref");
  await expect(preview.locator(".lw-to")).toHaveCount(0);
  await expect(preview.locator(".lw-block-date")).toHaveCSS(
    "text-align",
    "right",
  );
  await expect(preview.locator(".lw-subject")).toHaveCSS(
    "text-align",
    "center",
  );
  await expect(preview.locator(".lw-subject")).toHaveCSS(
    "text-transform",
    "uppercase",
  );

  await page
    .getByLabel("Recipient")
    .fill("The Honourable Minister\nMinistry of Test\nAbuja");
  await page.getByLabel("Subject").fill("Re: A *gold* subject");
  await page
    .getByLabel("Body")
    .fill("First paragraph with **bold** words.\n\nSecond paragraph.");
  await page.getByLabel("Signer name").fill("Ada Lovelace");

  await expect(preview).toContainText("The Honourable Minister");
  await expect(preview.locator(".lw-subject .lw-accent")).toHaveText("gold");
  await expect(preview.locator(".lw-letter strong")).toHaveText("bold");
  await expect(preview.locator(".lw-signer-name")).toHaveText("Ada Lovelace");
  await expect(page.locator(".lw-fit")).toHaveText("1 A4 page");

  // Ivory edition switch
  await page.getByRole("button", { name: "Ivory" }).click();
  await expect(preview).toHaveAttribute("data-edition", "ivory");

  // Everything is restored from this browser after a reload
  await page.reload();
  await expect(page.locator(".lw-page-sheet").first()).toBeVisible();
  await expect(page.getByLabel("Subject")).toHaveValue("Re: A *gold* subject");
  await expect(page.getByLabel("Signer name")).toHaveValue("Ada Lovelace");
  await expect(page.locator(".lw-page-sheet").first()).toHaveAttribute(
    "data-edition",
    "ivory",
  );
  await expect(page.locator(".lw-page-sheet").first()).toContainText(
    "Ada Lovelace",
  );

  // New letter clears the fields; Use sample brings the starter back
  await page.getByRole("button", { name: "New letter" }).click();
  await expect(page.getByLabel("Subject")).toHaveValue("");
  await expect(page.getByLabel("Body")).toHaveValue("");
  await expect(page.locator(".lw-page-sheet").first()).not.toContainText(
    "Ada Lovelace",
  );
  await page.getByRole("button", { name: "Use sample" }).click();
  await expect(page.getByLabel("Subject")).toHaveValue(
    "Re: Building what *should exist.*",
  );
  await expect(page.locator(".lw-page-sheet").first()).toContainText(
    "Building what should exist",
  );
});

test("a signature upload sits above the name and can be removed", async ({
  page,
}) => {
  await openWriter(page);
  const preview = page.locator(".lw-page-sheet").first();

  await expect(preview.locator(".lw-signature")).toHaveCount(0);
  await expect(preview.locator(".lw-signature-space")).toBeVisible();

  await page.locator('input[type="file"]').setInputFiles({
    name: "signature.png",
    mimeType: "image/png",
    buffer: SIGNATURE_PNG,
  });

  const signature = preview.locator(".lw-signature");
  await expect(signature).toBeVisible();
  await expect(signature).toHaveAttribute("role", "img");
  // Dark edition tints the mask with warm gold ink
  await expect(signature).toHaveCSS("background-color", "rgb(236, 210, 163)");
  await expect(
    page.getByRole("button", { name: "Replace signature" }),
  ).toBeVisible();

  // Ivory edition switches the signature ink to dark
  await page.getByRole("button", { name: "Ivory" }).click();
  await expect(signature).toHaveCSS("background-color", "rgb(31, 25, 16)");

  // It is remembered for the next letter
  await page.reload();
  await expect(page.locator(".lw-page-sheet .lw-signature")).toBeVisible();
  await expect(page.locator(".lw-page-sheet").first()).toHaveAttribute(
    "data-edition",
    "ivory",
  );

  // Removing returns to the clean space
  await page.getByRole("button", { name: "Remove · leave space" }).click();
  await expect(page.locator(".lw-page-sheet .lw-signature")).toHaveCount(0);
  await expect(page.locator(".lw-page-sheet .lw-signature-space")).toBeVisible();
  await page.reload();
  await expect(page.locator(".lw-page-sheet .lw-signature")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Add signature" }),
  ).toBeVisible();
});

test("printing produces one A4 sheet for a one-page letter", async ({
  page,
}) => {
  await openWriter(page);
  await page.getByLabel("Signer name").fill("Ada Lovelace");

  await page.emulateMedia({ media: "print" });
  const printLayout = await page.evaluate(() => {
    const sheet = document.querySelector<HTMLElement>(".lw-page-sheet")!;
    const rect = sheet.getBoundingClientRect();
    return {
      widthMm: Math.round((rect.width * 25.4) / 96),
      heightMm: Math.round((rect.height * 25.4) / 96),
      transform: getComputedStyle(sheet).transform,
      formHidden:
        getComputedStyle(document.querySelector(".lw-form")!).display ===
        "none",
      siteHeaderHidden:
        getComputedStyle(document.querySelector(".site-header")!).display ===
        "none",
    };
  });
  expect(printLayout).toEqual({
    widthMm: 210,
    heightMm: 297,
    transform: "none",
    formHidden: true,
    siteHeaderHidden: true,
  });
  // Reset emulation so page.pdf() applies print media itself.
  await page.emulateMedia({ media: null });

  const pdf = await page.pdf({
    printBackground: true,
    preferCSSPageSize: true,
  });
  const raw = pdf.toString("latin1");
  expect(raw.startsWith("%PDF")).toBe(true);
  expect(raw).toContain("/Count 1");
});

test("long letters flow onto continuation pages instead of clipping", async ({
  page,
}) => {
  await openWriter(page);
  const sheets = page.locator(".lw-page-sheet");
  await expect(page.locator(".lw-fit")).toHaveText("1 A4 page");

  await page
    .getByLabel("Body")
    .fill(
      "This paragraph is much too long for a single letterhead page. ".repeat(
        160,
      ),
    );

  // Never a "too long" warning — the letter paginates.
  await expect(page.locator(".lw-fit")).toHaveText(
    /^([2-9]|\d{2,}) A4 pages$/,
  );
  const count = await sheets.count();
  expect(count).toBeGreaterThan(1);
  await expect(page.locator(".lw-fit")).toHaveText(`${count} A4 pages`);
  await expect(page.getByText("Too long")).toHaveCount(0);

  // Page 1 keeps the full masthead; page 2+ use the continuation masthead.
  await expect(sheets.first().locator(".lw-head")).toBeVisible();
  await expect(sheets.first().locator(".lw-cont-meta")).toHaveCount(0);
  await expect(sheets.nth(1).locator(".lw-cont-meta")).toContainText(
    `Page 2 of ${count}`,
  );
  await expect(sheets.last()).toContainText("Sincerely");
  await expect(sheets.last()).toContainText(
    "Founder, Bagatata Technologies Limited",
  );

  // The printed PDF has exactly one page per preview sheet.
  const pdf = await page.pdf({
    printBackground: true,
    preferCSSPageSize: true,
  });
  expect(pdf.toString("latin1")).toContain(`/Count ${count}`);

  await page.getByRole("button", { name: "New letter" }).click();
  await expect(page.locator(".lw-fit")).toHaveText("1 A4 page");
  await expect(page.locator(".lw-page-sheet")).toHaveCount(1);
});

test("the letter writer has no horizontal overflow at 320, 390 and 768", async ({
  page,
}) => {
  await openWriter(page);
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForTimeout(300);
    const layout = await page.evaluate(() => {
      const sheet = document
        .querySelector(".lw-page-sheet")!
        .getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        sheetInside:
          sheet.left >= 0 && sheet.right <= window.innerWidth + 0.5,
      };
    });
    expect(layout).toEqual({ overflow: false, sheetInside: true });
  }
});
