/**
 * Re-export every letterhead deliverable from index.html.
 *
 *   node letterhead/export.mjs            (run from the project root)
 *
 * Outputs
 *   exports/bagatata-letterhead-dark.pdf          blank stationery, dark edition
 *   exports/bagatata-letterhead-ivory.pdf         blank stationery, ivory edition
 *   exports/bagatata-letterhead-dark-sample.pdf   sample letter, dark edition
 *   exports/bagatata-letterhead-ivory-sample.pdf  sample letter, ivory edition
 *   exports/bagatata-letterhead-dark-300dpi.png   ≈300 DPI blank background for Word/Docs
 *   exports/bagatata-letterhead-ivory-300dpi.png  ≈300 DPI blank background for Word/Docs
 *   previews/*.png                                quick-look renders of every state
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, "..");
const require = createRequire(path.join(projectRoot, "package.json"));
const { chromium } = require("@playwright/test");

const letterheadUrl = pathToFileURL(path.join(here, "index.html")).href;
const exportsDir = path.join(here, "exports");
const previewsDir = path.join(here, "previews");
fs.mkdirSync(exportsDir, { recursive: true });
fs.mkdirSync(previewsDir, { recursive: true });

const variants = [
  { theme: "dark", mode: "blank", pdf: "bagatata-letterhead-dark.pdf", dpiPng: "bagatata-letterhead-dark-300dpi.png" },
  { theme: "ivory", mode: "blank", pdf: "bagatata-letterhead-ivory.pdf", dpiPng: "bagatata-letterhead-ivory-300dpi.png" },
  { theme: "dark", mode: "sample", pdf: "bagatata-letterhead-dark-sample.pdf" },
  { theme: "ivory", mode: "sample", pdf: "bagatata-letterhead-ivory-sample.pdf" },
];

async function openSheet(browser, { theme, mode }, viewport, deviceScaleFactor) {
  const context = await browser.newContext({ viewport, deviceScaleFactor });
  const page = await context.newPage();
  await page.goto(letterheadUrl, { waitUntil: "load" });
  await page.evaluate(
    ({ theme, mode }) => {
      document.documentElement.dataset.theme = theme;
      document.documentElement.dataset.mode = mode;
      return document.fonts.ready;
    },
    { theme, mode },
  );
  await page.waitForTimeout(250);
  return { context, page };
}

const browser = await chromium.launch();

for (const variant of variants) {
  const { theme, mode, pdf, dpiPng } = variant;
  const label = `${theme}-${mode}`;

  /* Screen preview of the A4 sheet (2×, no toolbar) */
  {
    const { context, page } = await openSheet(browser, variant, { width: 900, height: 1200 }, 2);
    await page.emulateMedia({ media: "print" });
    await page.waitForTimeout(150);
    const sheet = await page.$("#sheet");
    await sheet.screenshot({ path: path.join(previewsDir, `${label}.png`) });
    await context.close();
  }

  /* Print PDF — A4, backgrounds on, CSS page size */
  {
    const { context, page } = await openSheet(browser, variant, { width: 900, height: 1200 }, 1);
    await page.pdf({
      path: path.join(exportsDir, pdf),
      printBackground: true,
      preferCSSPageSize: true,
    });
    await context.close();
  }

  /* ≈300 DPI blank background PNG for Word / Google Docs */
  if (dpiPng) {
    const { context, page } = await openSheet(browser, variant, { width: 794, height: 1123 }, 300 / 96);
    await page.emulateMedia({ media: "print" });
    await page.waitForTimeout(150);
    const sheet = await page.$("#sheet");
    await sheet.screenshot({ path: path.join(exportsDir, dpiPng) });
    await context.close();
  }

  console.log(`exported ${label}`);
}

await browser.close();
console.log("Done.");
