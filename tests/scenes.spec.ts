import { expect, test, type Page } from "@playwright/test";
import { t } from "../locales";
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

for (const [name, viewport] of Object.entries({ ...sizes, "a small phone": { width: 375, height: 667 } }))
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

for (const [name, viewport] of Object.entries(sizes)) {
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

test("the traveller crosses the bridge with the scroll, and the bridge comes back to the same picture", async ({ page }) => {
  await open(page);
  await go(page, ".bridge", 0.1);
  await expect(page.locator(".bridge[data-live]")).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: t.nav.pause }).click(); // water and birds hold still
  const shot = async (share: number) => { await go(page, ".bridge", share, 2500); return sharp(await page.locator(".bridge-view").screenshot()).removeAlpha().raw().toBuffer(); };
  const india = await shot(0.1), italy = await shot(0.9), again = await shot(0.1);
  const changed = (a: Buffer, b: Buffer) => a.reduce((n, v, i) => n + +(Math.abs(v - b[i]!) > 24), 0) / a.length;
  expect(changed(india, italy)).toBeGreaterThan(0.2);
  expect(changed(india, again)).toBeLessThan(0.02); // the traveller may face the other way
});

for (const [name, viewport] of Object.entries({ ...sizes, "a small phone": { width: 360, height: 640 } }))
  test(`the walk tells its six steps, one at a time, on ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page);
    const steps = page.locator(".bridge-beat");
    for (let i = 0; i < 6; i++) {
      await go(page, ".bridge", 0.04 + 0.16 * (i + 0.5), i ? 900 : 1500);
      const seen = () => steps.evaluateAll((all) => all.map((e) => Number(getComputedStyle(e).opacity)));
      await expect.poll(seen, `step ${i + 1}`).toEqual([0, 1, 2, 3, 4, 5].map((k) => +(k === i)));
      const box = (await steps.nth(i).boundingBox())!, pause = (await page.locator(".motion-toggle").boundingBox())!;
      expect(box.y > viewport.height * 0.45 && box.y + box.height <= viewport.height, `step ${i + 1} fits`).toBe(true);
      expect(box.y + box.height <= pause.y || box.x + box.width <= pause.x, `step ${i + 1} leaves the pause button free`).toBe(true);
    }
    // The button in a hidden step appears when the keyboard reaches it.
    await go(page, ".bridge", 0.1);
    await steps.nth(4).getByRole("link").focus();
    await expect(steps.nth(4)).toHaveCSS("opacity", "1");
    await expect(steps.nth(0)).toHaveCSS("opacity", "0");
  });

const sectorKeys = Object.keys(t.sectors.names);
for (const keys of [sectorKeys.slice(0, 5), sectorKeys.slice(5, 10), sectorKeys.slice(10)])
  test(`the tiles turn over to these photos: ${keys.join(", ")}`, async ({ page }) => {
    test.slow(); // waits for every photo to come to rest
    const missing: string[] = [];
    page.on("response", (r) => { if (r.status() >= 400) missing.push(r.url()); });
    await open(page);
    await go(page, "#settori", 0, 2000);
    await expect(page.locator(".sector-photos"), "the tiles carry the photo").toHaveAttribute("data-dim");
    // Light on a part of the photo without text; the page's own photo behind the tiles is much darker.
    const look = async () => (await sharp(await page.screenshot({ clip: { x: 760, y: 120, width: 640, height: 300 } })).resize(16, 8).removeAlpha().raw().toBuffer());
    // Starts from a photo of another group, so every choice is a change.
    await page.locator(`label:has(#s-${sectorKeys.findLast((k) => !keys.includes(k))})`).click();
    await page.waitForTimeout(2200);
    let last = await look();
    for (const key of keys) {
      await page.locator(`label:has(#s-${key})`).click();
      await page.waitForTimeout(2200);
      const next = await look();
      expect(next.reduce((sum, v, i) => sum + Math.abs(v - last[i]!), 0) / next.length, `${key} is a new picture`).toBeGreaterThan(8);
      last = next;
      const before = await draws(page);
      await page.waitForTimeout(300);
      expect(await draws(page), key).toBeGreaterThan(before + 5);
    }
    expect(missing).toEqual([]);
  });

test("a sector pauses and starts again", async ({ page }) => {
  await open(page);
  await go(page, "#settori", 0, 2000);
  await page.locator("label:has(#s-construction)").click();
  await page.waitForTimeout(1700);
  // The pause button stops all of it, and starts it again.
  await page.getByRole("button", { name: t.nav.pause }).click();
  await page.mouse.move(4, 890);
  await page.waitForTimeout(3000);
  const still = await draws(page);
  await page.waitForTimeout(500);
  expect(await draws(page), "paused").toBe(still);
  await page.getByRole("button", { name: t.nav.play }).click();
  await page.waitForTimeout(500);
  expect(await draws(page), "resumed").toBeGreaterThan(still + 10);
});

for (const [name, viewport] of Object.entries({ ...sizes, "a small laptop": { width: 1024, height: 768 } }))
  test(`every sector and profession can be read, with its roles, on ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page);
    await go(page, "#settori", 0, 1500);
    const roles: Record<string, string[]> = t.sectors.roles;
    for (const [key, label] of Object.entries(t.sectors.names)) {
      const choice = page.locator(`label:has(#s-${key})`), panel = page.locator(".sector-panel:visible");
      expect(await choice.evaluate((e) => e.scrollWidth <= e.clientWidth + 1), `${label} fits`).toBe(true);
      await choice.click();
      await expect(panel).toHaveCount(1);
      await expect(panel.getByRole("heading")).toHaveText(label);
      await expect(panel.getByRole("listitem")).toHaveText(roles[key] ?? []);
      if (viewport.width >= 1024) await expect(panel, `${label} is on screen`).toBeInViewport({ ratio: 1 });
    }
  });

test("every photo loads, and the sky opens behind the plane", async ({ page }) => {
  const missing: string[] = [];
  page.on("response", (r) => { if (r.status() >= 400) missing.push(r.url()); });
  await open(page);
  await expect(page.locator(".sky")).toBeHidden();
  await go(page, ".flight", 0.5);
  await expect(page.locator(".sky")).toBeVisible();
  for (const photo of await page.locator("img.photo:not([data-sector]), img.photo[data-sector=construction]").all()) {
    await photo.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => photo.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(300);
  }
  await go(page, ".sectors");
  await expect(page.locator(".sky")).toBeHidden();
  expect(missing).toEqual([]);
});

for (const [name, viewport] of Object.entries({ desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } }))
  test(`the founder's message shows both portraits in front of the tiles on ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page);
    const section = page.locator("#messaggio");
    await expect(section.getByRole("heading")).toHaveText([t.founder.title, t.founder.director.title]);
    for (const person of ["Avv. Vincenzo Chirolli", "Dott. Mag. Raavi Prabhukumar"]) {
      const portrait = section.getByRole("img", { name: person });
      await portrait.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect.poll(() => portrait.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(200);
      await expect(section.getByText(person)).toBeVisible();
    }
    // The words never run under the founder's face.
    const words = (await section.locator("blockquote").first().boundingBox())!, face = (await section.locator(".founder-wall").boundingBox())!;
    expect(words.x + words.width <= face.x || words.y >= face.y + face.height).toBe(true);
  });

test("sectors work as pictures without JavaScript", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("http://localhost:3210/");
  const photo = page.locator(".sector-photos img:visible");
  await expect(photo).toHaveAttribute("src", /construction/);
  await page.locator("label:has(#s-textile)").click();
  await expect(photo).toHaveAttribute("src", /textile/);
  await expect(photo).toHaveCSS("filter", "none");
  await expect.poll(() => photo.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBeGreaterThan(300);
});

test("menu links land on their section, and a low window goes back to the drawings", async ({ page }) => {
  await open(page);
  for (const [name, id] of [[t.nav.sectors, "settori"], [t.nav.how, "percorso"], [t.nav.partners, "partner"]] as const) {
    const link = page.getByRole("banner").getByRole("link", { name });
    const target = (await link.getAttribute("href"))!.split("#")[1]!;
    await link.click();
    await expect.poll(() => page.evaluate((t) => Math.abs(document.getElementById(t)!.getBoundingClientRect().top), target), `${name} (${id})`).toBeLessThan(110);
    await page.waitForTimeout(500);
  }
  await page.setViewportSize({ width: 1440, height: 420 });
  await page.waitForFunction(() => !("scenes" in document.documentElement.dataset));
});
