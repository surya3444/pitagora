import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

const sizes = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const open = async (page: Page) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", { value: { effectiveType: "3g" } }); // no intro
    const w = window as unknown as { draws: number }, draw = WebGL2RenderingContext.prototype.drawElementsInstanced;
    w.draws = 0;
    WebGL2RenderingContext.prototype.drawElementsInstanced = function (...a) { w.draws++; return draw.apply(this, a); };
  });
  await page.goto("/");
  await page.waitForFunction(() => "scenes" in document.documentElement.dataset);
};
const draws = (page: Page) => page.evaluate(() => (window as unknown as { draws: number }).draws);
/** Scrolls to a share of a pinned section, or to the top of any other. */
const go = async (page: Page, selector: string, share = 0, wait = 1500) => {
  await page.evaluate(([selector, share]) => {
    const r = document.querySelector(selector)!.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + share * (r.height - innerHeight), behavior: "instant" });
  }, [selector, share] as const);
  await page.waitForTimeout(wait);
};

for (const [name, viewport] of Object.entries(sizes)) {
  test(`every gateway sign can be read on ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page);
    for (let i = 0; i < 4; i++) {
      await go(page, "#percorso", 0.1 + 0.9 * ((i + 0.2) / 4));
      await expect.poll(() => page.locator(".gateway-stages > li").nth(i).evaluate((li) => getComputedStyle(li).opacity), `stage ${i + 1} settles`).toBe("1");
      const signs = await page.locator(".gateway-stages > li").evaluateAll((all) => all.map((li) => {
        const r = li.getBoundingClientRect();
        return { shown: Number(getComputedStyle(li).opacity), inside: r.left >= 0 && r.right <= innerWidth && r.top >= 72 && r.bottom <= innerHeight };
      }));
      expect(signs.map((s) => s.shown), `stage ${i + 1}`).toEqual([0, 1, 2, 3].map((k) => (k === i ? 1 : 0)));
      expect(signs[i]!.inside, `stage ${i + 1} fits`).toBe(true);
    }
  });

  test(`the tiles end as the official logo in the contact section on ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page);
    await page.locator("[data-scene=contact]").evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(3000);
    const b = (await page.locator("[data-scene=contact]").boundingBox())!;
    const clip = { x: Math.floor(b.x) - 4, y: Math.floor(b.y) - 4, width: Math.ceil(b.width) + 8, height: Math.ceil(b.height) + 8 };
    const ink = async () => (await sharp(await page.screenshot({ clip })).extractChannel(0).raw().toBuffer()).map((r) => +(r < 182));
    const tiles = await ink();
    await page.addStyleTag({ content: ".stage { visibility: hidden !important } [data-scene=contact] svg { visibility: visible !important }" });
    const official = await ink();
    const total = official.reduce((a, c) => a + c, 0), w = clip.width;
    // A pixel is off when nothing within one pixel of it agrees.
    const off = tiles.reduce((n, v, i) => n + +[0, -w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1].every((k) => official[i + k] !== v), 0);
    console.log(`contact logo ${name}: ${off} of ${total} pixels more than one pixel off`);
    expect(total).toBeGreaterThan(5000);
    expect(off).toBe(0);
  });
}

test("the theorem tells its beats and plays backwards to the same picture", async ({ page }) => {
  await open(page);
  const beat = () => page.locator(".theorem").getAttribute("data-beat");
  await go(page, ".theorem", 0.5);
  const halfway = await page.screenshot();
  expect(await beat()).toBe("3");
  await go(page, ".theorem", 0.97);
  expect(await beat()).toBe("4");
  await go(page, ".theorem", 0.2);
  expect(await beat()).toBe("1");
  await go(page, ".theorem", 0.5, 2500);
  const [a, b] = await Promise.all([halfway, await page.screenshot()].map((s) => sharp(s).removeAlpha().raw().toBuffer()));
  expect(a!.reduce((n, v, i) => n + +(Math.abs(v - b![i]!) > 24), 0) / a!.length).toBeLessThan(0.001);
});

test("a sector works until the cube is closed", async ({ page }) => {
  await open(page);
  await go(page, "#settori", 0, 2000);
  for (const key of ["construction", "healthcare", "engineering", "hospitality", "textile", "agriculture"]) {
    await page.locator(`label:has(#s-${key})`).click();
    await page.waitForTimeout(1700);
    const before = await draws(page);
    await page.waitForTimeout(300);
    expect(await draws(page), key).toBeGreaterThan(before + 5);
  }
  // The pause button stops all of it, and starts it again.
  await page.getByRole("button", { name: "Ferma le animazioni" }).click();
  await page.mouse.move(4, 890);
  await page.waitForTimeout(3000);
  const still = await draws(page);
  await page.waitForTimeout(500);
  expect(await draws(page), "paused").toBe(still);
  await page.getByRole("button", { name: "Riprendi le animazioni" }).click();
  await page.waitForTimeout(500);
  expect(await draws(page), "resumed").toBeGreaterThan(still + 10);
  await page.getByRole("button", { name: "Chiudi il cubo" }).click();
  await expect(page.locator(".sectors-close")).toBeHidden();
});

test("every photo loads, and the sky opens behind the plane", async ({ page }) => {
  const missing: string[] = [];
  page.on("response", (r) => { if (r.status() >= 400) missing.push(r.url()); });
  await open(page);
  await expect(page.locator(".sky")).toBeHidden();
  await go(page, ".flight", 0.5);
  await expect(page.locator(".sky")).toBeVisible();
  for (const photo of await page.locator("img.photo").all()) {
    await photo.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => photo.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(300);
  }
  await go(page, ".sectors");
  await expect(page.locator(".sky")).toBeHidden();
  expect(missing).toEqual([]);
});

test("sectors work as drawings without JavaScript", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("http://localhost:3210/");
  await expect(page.locator(".sector-still").first()).toBeVisible();
  await page.locator("label:has(#s-textile)").click();
  await expect(page.locator(".sector-still:visible")).toHaveAttribute("src", /sector-textile/);
  await page.getByRole("button", { name: "Chiudi il cubo" }).click();
  await expect(page.locator(".sector-still:visible")).toHaveAttribute("src", /cube/);
});

test("menu links land on their section, and a low window goes back to the drawings", async ({ page }) => {
  await open(page);
  for (const [name, id] of [["Settori", "settori"], ["Come funziona", "percorso"], ["Collaborazioni", "partner"]] as const) {
    const link = page.getByRole("banner").getByRole("link", { name });
    const target = (await link.getAttribute("href"))!.split("#")[1]!;
    await link.click();
    await expect.poll(() => page.evaluate((t) => Math.abs(document.getElementById(t)!.getBoundingClientRect().top), target), `${name} (${id})`).toBeLessThan(110);
    await page.waitForTimeout(500);
  }
  await page.setViewportSize({ width: 1440, height: 420 });
  await page.waitForFunction(() => !("scenes" in document.documentElement.dataset));
});
