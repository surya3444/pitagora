import { mkdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { LOGO_CENTRE, LOGO_UNIT } from "../formations/index.ts";

const ready = (page: Page) => page.waitForFunction(() => "stage" in document.documentElement.dataset && !("intro" in document.documentElement.dataset));
/** Counts drawn frames from the page's own WebGL calls. */
const countDraws = (page: Page) => page.addInitScript(() => {
  const w = window as unknown as { draws: number };
  w.draws = 0;
  const draw = WebGL2RenderingContext.prototype.drawElementsInstanced;
  WebGL2RenderingContext.prototype.drawElementsInstanced = function (...a) { w.draws++; return draw.apply(this, a); };
});
const draws = (page: Page) => page.evaluate(() => (window as unknown as { draws: number }).draws);
/** Holds everything that moves on its own, like the visitor's pause button. */
const pause = (page: Page) => page.evaluate(() => { document.documentElement.dataset.motion = "off"; });
const noIntro = (page: Page) => page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { effectiveType: "3g" } }));

for (const [name, viewport] of Object.entries({ desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } }))
  test(`the 3D mark at rest matches the official logo on ${name}`, async ({ browser }) => {
    const page = await (await browser.newContext({ viewport, deviceScaleFactor: 2 })).newPage();
    await page.goto("http://localhost:3210/?stage=logo");
    await ready(page);
    const mark = readFileSync("public/pitagora-mark.svg", "utf8").match(/<path[^>]*>/g)!.join("");
    await page.addStyleTag({ content: "header, main, footer { visibility: hidden !important }" });
    // The official SVG, laid over the exact place the scene was asked to draw the mark.
    await page.evaluate(({ mark, cx, cy, u }) => {
      const slot = document.querySelector<HTMLElement>("[data-slot]")!, box = slot.getBoundingClientRect();
      const { across, origin } = JSON.parse(slot.dataset.slot!);
      const k = box.width / across / u;
      const x = box.left + origin[0] * box.width, y = box.top + origin[1] * box.height;
      document.body.insertAdjacentHTML("beforeend", `<svg id="official" width="${innerWidth}" height="${innerHeight}" fill="#6CAF46" style="position:fixed;inset:0;visibility:hidden"><g transform="translate(${x} ${y}) scale(${k}) translate(${-cx} ${-cy})">${mark}</g></svg>`);
    }, { mark, cx: LOGO_CENTRE[0], cy: LOGO_CENTRE[1], u: LOGO_UNIT });
    const scene = await page.screenshot();
    await page.addStyleTag({ content: ".stage { visibility: hidden !important } #official { visibility: visible !important }" });
    const official = await page.screenshot();

    const raw = async (png: Buffer) => sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const [a, b] = [await raw(scene), await raw(official)];
    const at = (d: Buffer, i: number) => d[i]! < 182; // halfway between white and the green's red
    // A pixel is far off when nothing within one device pixel (half a CSS pixel) agrees with it.
    const row = a.info.width * 3, around = [-row - 3, -row, -row + 3, -3, 3, row - 3, row, row + 3];
    let ink = 0, off = 0, far = 0, green = 0;
    const diff = Buffer.alloc(a.data.length, 255);
    for (let i = 0; i < a.data.length; i += 3) {
      const inA = at(a.data, i), inB = at(b.data, i);
      ink += +inB;
      if (inA && a.data[i] === 0x6c && a.data[i + 1] === 0xaf && a.data[i + 2] === 0x46) green++;
      if (inA !== inB) { off++; far += +around.every((k) => at(b.data, i + k) !== inA); diff.set([220, 0, 60], i); } else if (inA) diff.set([190, 220, 175], i);
    }
    mkdirSync("screenshots", { recursive: true });
    await sharp(diff, { raw: { width: a.info.width, height: a.info.height, channels: 3 } }).png().toFile(`screenshots/logo-proof-${name}.png`);
    console.log(`${name}: ${off} of ${ink} logo pixels differ (${((off / ink) * 100).toFixed(3)}%), ${((green / ink) * 100).toFixed(1)}% exactly #6CAF46, ${far} more than one device pixel off`);
    expect(ink).toBeGreaterThan(50_000);
    expect(far).toBe(0);
    expect(off / ink).toBeLessThan(0.005);
    expect(green / ink).toBeGreaterThan(0.98);
  });

test("intro plays on arrival and on every refresh, ends in time, and never hides the headline", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" });
  await page.waitForFunction(() => "intro" in document.documentElement.dataset);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await ready(page);
  const end = await page.evaluate(() => new Promise<number>((done) => requestAnimationFrame(() => done(document.getAnimations().filter((a) => (a as CSSAnimation).animationName?.startsWith("intro")).length))));
  expect(end).toBe(0);
  // Refreshing far down the page, with a section in the address, starts again from the top.
  for (const hash of ["", "#settori"]) {
    await page.evaluate((hash) => { if (hash) location.hash = hash; else scrollTo({ top: 5000, behavior: "instant" }); }, hash);
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(1000);
    await page.reload({ waitUntil: "commit" });
    await page.waitForFunction(() => "intro" in document.documentElement.dataset);
    await ready(page);
    expect(await page.evaluate(() => [scrollY, location.hash])).toEqual([0, ""]);
  }
});

test("a link to a section goes straight there, without the intro", async ({ page }) => {
  await page.goto("/#settori");
  expect(await page.evaluate(() => "intro" in document.documentElement.dataset)).toBe(false);
  await expect(page.locator("#settori")).toBeInViewport();
});

test("the intro stays out of the way on slow connections", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { effectiveType: "3g" } }));
  await page.goto("/");
  expect(await page.evaluate(() => "intro" in document.documentElement.dataset)).toBe(false);
  await expect(page.locator(".intro-still")).toBeVisible();
});

test("any key skips the intro", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" });
  await page.waitForFunction(() => document.getAnimations().length > 3);
  const start = Date.now();
  await page.keyboard.press("Shift");
  await page.waitForFunction(() => !("intro" in document.documentElement.dataset));
  expect(Date.now() - start).toBeLessThan(900);
});

test("draws only while something moves", async ({ page }) => {
  await countDraws(page);
  await noIntro(page);
  await page.goto("/");
  await ready(page);
  const start = await draws(page);
  await page.waitForTimeout(500);
  expect(await draws(page), "the mark breathes").toBeGreaterThan(start + 10);
  await pause(page);
  await page.waitForTimeout(800);
  const rest = await draws(page);
  await page.waitForTimeout(500);
  expect(await draws(page), "still page").toBe(rest);

  await page.mouse.move(980, 300, { steps: 8 });
  await page.waitForTimeout(300);
  const hovered = await draws(page);
  expect(hovered, "pointer on the mark").toBeGreaterThan(rest + 10);

  // Stopping halfway between two scenes: the tiles land, then drawing stops.
  await page.mouse.move(720, 450);
  await page.evaluate(() => scrollTo({ top: 0.6 * innerHeight, behavior: "instant" }));
  await page.waitForTimeout(3500);
  const landed = await draws(page);
  await page.waitForTimeout(500);
  expect(await draws(page), "after scrolling").toBe(landed);
});

test("drag turns the mark and it springs back to the same place", async ({ page }) => {
  await noIntro(page);
  await page.goto("/");
  await ready(page);
  await pause(page);
  const clip = { x: 760, y: 80, width: 680, height: 780 };
  const settle = async () => { await page.mouse.move(4, 890); await page.waitForTimeout(2600); return page.screenshot({ clip }); };
  const before = await settle();
  await page.mouse.move(980, 300);
  await page.mouse.down();
  await page.mouse.move(1250, 420, { steps: 12 });
  await page.waitForTimeout(500);
  const dragged = await page.screenshot({ clip });
  expect(await page.evaluate(() => String(getSelection()))).toBe("");
  await page.mouse.up();
  expect(dragged.equals(before)).toBe(false);
  expect((await settle()).equals(before)).toBe(true);
});

test("on touch, vertical swipes scroll the page and a tap moves tiles", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await countDraws(page);
  await noIntro(page);
  await page.goto("http://localhost:3210/");
  await ready(page);
  await pause(page);
  await page.waitForTimeout(600);
  const rest = await draws(page);
  await page.touchscreen.tap(100, 200);
  await page.waitForTimeout(300);
  expect(await draws(page)).toBeGreaterThan(rest + 10);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.synthesizeScrollGesture", { x: 120, y: 260, yDistance: -200, speed: 900, gestureSourceType: "touch" });
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(120);
});

test("reduced motion and missing WebGL keep the stills, without loading the 3D code", async ({ browser }) => {
  for (const kind of ["motion", "webgl"]) {
    const page = await (await browser.newContext({ reducedMotion: kind === "motion" ? "reduce" : "no-preference" })).newPage();
    if (kind === "webgl") await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return type.startsWith("webgl") ? null : (get as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof get;
    });
    await page.goto("http://localhost:3210/");
    await page.waitForTimeout(kind === "motion" ? 800 : 3000);
    await expect(page.locator(".intro-still")).toBeVisible();
    expect(await page.locator(".intro-still").evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    await expect(page.locator(".stage canvas")).toHaveCount(0);
    await expect(page.locator(".bridge-still")).toBeVisible();
    await expect(page.locator(".bridge[data-live]")).toHaveCount(0);
    expect(await page.evaluate(() => "scenes" in document.documentElement.dataset)).toBe(false);
    for (const still of [".theorem-still", ".gateway-still", ".flight-still"]) await expect(page.locator(still).first()).toBeVisible();
    await expect(page.locator(".motion-toggle"), "nothing to pause").toBeHidden();
  }
});

test("losing the GPU brings the still back", async ({ page }) => {
  await noIntro(page);
  await page.goto("/");
  await ready(page);
  await page.evaluate(() => document.querySelector("canvas")!.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext());
  await expect(page.locator(".intro-still")).toBeVisible();
});

test("leaving the home page and coming back keeps the scene working", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(m.text()));
  await noIntro(page);
  await page.goto("/");
  await ready(page);
  for (let i = 0; i < 2; i++) {
    await page.locator("footer a[href='/privacy']").click();
    await expect(page).toHaveURL(/privacy$/);
    await page.locator("header .brand").click();
    await expect(page).toHaveURL(/\/$/);
    await ready(page);
  }
  await expect(page.locator(".stage canvas")).toHaveCount(1);
  expect(problems).toEqual([]);
});
