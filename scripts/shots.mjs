// node scripts/shots.mjs [base url] : viewport screenshots down the whole page, desktop and mobile.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000";
mkdirSync("screenshots", { recursive: true });
const browser = await chromium.launch({ args: process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] : [] });
await Promise.all([["it", "/", 1440, 900], ["it", "/", 390, 844], ["en", "/en", 1440, 900], ["en", "/en", 390, 844]].map(async ([lang, path, width, height]) => {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { effectiveType: "3g" } }));
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(lang, width, m.text()));
  page.on("pageerror", (e) => console.log(lang, width, e.message));
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.waitForFunction(() => "scenes" in document.documentElement.dataset);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth);
  if (wide > width) console.log(`${lang} ${width}: page is ${wide}px wide`);
  const step = Math.round(height * 0.9);
  for (let y = 0, i = 0; y < total; y += step, i++) {
    await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
    await page.evaluate(() => Promise.all([...document.images].filter((i) => i.offsetParent && i.getBoundingClientRect().top < innerHeight && i.getBoundingClientRect().bottom > 0).map((i) => i.decode().catch(() => {}))));
    await page.waitForTimeout(900);
    await page.screenshot({ path: `screenshots/${lang}-${width}-${String(i).padStart(2, "0")}.png` });
  }
  if (lang === "it") {
    await page.evaluate(() => scrollBy({ top: document.querySelector("#settori").getBoundingClientRect().top, behavior: "instant" }));
    for (const id of await page.locator("[name=sector]").evaluateAll((all) => all.map((e) => e.id))) {
      await page.locator(`label:has(#${id})`).click();
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `screenshots/${lang}-${width}-${id.replace("s-", "sector-")}.png` });
    }
  }
  console.log(lang, width, `${total}px`);
}));
await browser.close();
