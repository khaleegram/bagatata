/**
 * Interaction + layout checks for letterhead/index.html
 *
 *   node letterhead/verify.mjs
 */

import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, "..");
const require = createRequire(path.join(projectRoot, "package.json"));
const { chromium } = require("@playwright/test");

const url = pathToFileURL(path.join(here, "index.html")).href;
const results = [];

async function check(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`  ok  ${name}`);
  } catch (error) {
    results.push({ name, ok: false });
    console.log(`FAIL  ${name}\n      ${error.message}`);
  }
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
await page.goto(url, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);

await check("defaults: dark edition, sample letter, live site contact", async () => {
  assert.equal(await page.getAttribute("html", "data-theme"), "dark");
  assert.equal(await page.getAttribute("html", "data-mode"), "sample");
  assert.equal(await page.isVisible("#letter"), true);
  assert.equal(await page.textContent("#contact-line"), "bagatata.vercel.app");
  assert.equal(await page.getAttribute("#letter", "contenteditable"), "true");
});

await check("theme switch: ivory toggles tokens and pressed state", async () => {
  await page.click('[data-set-theme="ivory"]');
  assert.equal(await page.getAttribute("html", "data-theme"), "ivory");
  assert.equal(await page.getAttribute('[data-set-theme="ivory"]', "aria-pressed"), "true");
  assert.equal(await page.getAttribute('[data-set-theme="dark"]', "aria-pressed"), "false");
  const bg = await page.evaluate(() => getComputedStyle(document.getElementById("sheet")).backgroundImage);
  assert.ok(bg.includes("gradient"), "ivory sheet should use the paper gradient");
  await page.click('[data-set-theme="dark"]');
  assert.equal(await page.getAttribute("html", "data-theme"), "dark");
});

await check("blank mode hides the letter; sample restores it", async () => {
  await page.click('[data-set-mode="blank"]');
  assert.equal(await page.getAttribute("html", "data-mode"), "blank");
  assert.equal(await page.isVisible("#letter"), false);
  await page.click('[data-set-mode="sample"]');
  assert.equal(await page.isVisible("#letter"), true);
});

await check("clicking a bracketed placeholder selects it for replacement", async () => {
  await page.click('[data-ph="[Name]"]');
  const selection = await page.evaluate(() => window.getSelection().toString());
  assert.equal(selection, "[Name]");
});

await check("editing autosaves to this browser and survives reload", async () => {
  await page.keyboard.type("Ada Lovelace");
  await page.reload({ waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const text = await page.textContent(".signature-name");
  assert.equal(text.trim(), "Ada Lovelace");
  await page.click('[data-action="reset"]');
  const restored = await page.textContent(".signature-name");
  assert.equal(restored.trim(), "[Name]");
});

await check("overflow warning reacts to a letter longer than one page", async () => {
  assert.equal(await page.getAttribute("html", "data-overflow"), "false");
  await page.evaluate(() => {
    const letter = document.getElementById("letter");
    letter.innerHTML = "<p>" + "Long paragraph text. ".repeat(900) + "</p>";
    letter.dispatchEvent(new Event("input", { bubbles: true }));
  });
  assert.equal(await page.getAttribute("html", "data-overflow"), "true");
  await page.click('[data-action="reset"]');
  assert.equal(await page.getAttribute("html", "data-overflow"), "false");
});

await check("print button calls window.print()", async () => {
  await page.evaluate(() => {
    window.__printed = false;
    window.print = () => {
      window.__printed = true;
    };
  });
  await page.click('[data-action="print"]');
  assert.equal(await page.evaluate(() => window.__printed), true);
});

await check("print media hides controls and lays the sheet out at A4 without scaling", async () => {
  await page.emulateMedia({ media: "print" });
  const layout = await page.evaluate(() => {
    const toolbar = document.querySelector(".toolbar-wrap");
    const sheet = document.getElementById("sheet");
    const rect = sheet.getBoundingClientRect();
    return {
      toolbarHidden: getComputedStyle(toolbar).display === "none",
      widthMm: Math.round(rect.width * 25.4 / 96),
      heightMm: Math.round(rect.height * 25.4 / 96),
      transform: getComputedStyle(sheet).transform,
    };
  });
  assert.equal(layout.toolbarHidden, true);
  assert.equal(layout.widthMm, 210);
  assert.equal(layout.heightMm, 297);
  assert.equal(layout.transform, "none");
  await page.emulateMedia({ media: "screen" });
});

await context.close();

for (const width of [320, 360, 390, 768]) {
  const mobile = await browser.newContext({ viewport: { width, height: 844 } });
  const mp = await mobile.newPage();
  await mp.goto(url, { waitUntil: "load" });
  await mp.evaluate(() => document.fonts.ready);
  await check(`no horizontal overflow at ${width}px and sheet fits`, async () => {
    const data = await mp.evaluate(() => {
      const sheet = document.getElementById("sheet");
      const rect = sheet.getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        left: rect.left,
        right: rect.right,
        viewport: window.innerWidth,
      };
    });
    assert.equal(data.overflow, false);
    assert.ok(data.left >= 0 && data.right <= data.viewport + 0.5, "sheet stays inside the viewport");
  });
  await mobile.close();
}

await browser.close();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) process.exit(1);
