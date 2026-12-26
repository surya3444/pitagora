import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const sizes = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };

const fill = async (page: Page) => {
  await page.locator("#name").fill("Test Person");
  await page.locator("#email").fill("test@example.org");
  await page.locator("#organisation").fill("Example Institute");
  await page.locator("#country").fill("Italia");
  await page.locator("#message").fill("Prova");
  await page.locator("#consent").check();
};

for (const path of ["/", "/en", "/privacy", "/en/cookie", "/missing"])
  for (const [name, viewport] of Object.entries(sizes))
    test(`${path} on ${name}: accessible, clean console, no sideways scroll`, async ({ page }) => {
      const problems: string[] = [];
      page.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(m.text()));
      page.on("pageerror", (e) => problems.push(e.message));
      await page.setViewportSize(viewport);
      await page.goto(path, { waitUntil: "networkidle" });
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      if (path !== "/missing") expect(problems).toEqual([]);
    });

test("page still fits at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("languages, canonical links and unknown addresses", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "it");
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute("href", /pitagoraculturaeformazione\.com\/?$/);
  await expect(page.locator('link[hreflang=en]')).toHaveAttribute("href", /\/en$/);
  await page.getByRole("banner").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Training is the gateway/);
  expect((await request.get("/missing")).status()).toBe(404);
  for (const p of ["/it", "/it/privacy", "/it/cookie"]) expect((await request.get(p, { maxRedirects: 0 })).status()).toBe(308);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/en");
});

test("skip link comes first and works", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Vai al contenuto" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("partner choice shows its panel by keyboard and fills in the form", async ({ page }) => {
  await page.goto("/");
  await page.locator("#p-institute").focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("[data-panel=university]")).toBeVisible();
  await expect(page.locator("[data-panel=institute]")).toBeHidden();
  await page.locator("[data-panel=university]").getByRole("link").click();
  await expect(page.locator("#partner")).toHaveValue("university");
});

test("partner choice works without JavaScript", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("http://localhost:3210/");
  await page.locator("#p-employer").check();
  await expect(page.locator("[data-panel=employer]")).toBeVisible();
});

test("form: inline errors, honest failure, success", async ({ page }) => {
  await page.goto("/");
  const send = page.getByRole("button", { name: "Invia il messaggio" });
  await send.click();
  await expect(page.locator("#name")).toBeFocused();
  await expect(page.locator("form [id$=-error]")).toHaveCount(7);
  await fill(page);
  await page.locator("#partner").selectOption("employer");
  await expect(page.locator("form [id$=-error]")).toHaveCount(0);

  await page.route("/api/contact", (r) => r.fulfill({ status: 503 }));
  await send.click();
  await expect(page.locator("form [role=alert]")).toContainText("non è partito");
  await expect(page.locator("#message")).toHaveValue("Prova");

  let body: Record<string, string> = {};
  await page.route("/api/contact", (r) => { body = r.request().postDataJSON(); return r.fulfill({ status: 200 }); });
  await send.click();
  await expect(page.getByRole("heading", { name: "Messaggio inviato." })).toBeFocused();
  expect(body).toMatchObject({ partner: "employer", lang: "it", email: "test@example.org" });
});

test("mobile menu opens, closes with Escape and follows links", async ({ page }) => {
  await page.setViewportSize(sizes.mobile);
  await page.goto("/");
  const open = page.getByRole("button", { name: "Menu" });
  await open.click();
  await expect(page.locator("#menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu")).toBeHidden();
  await open.click();
  await page.locator("#menu").getByRole("link", { name: "Settori" }).click();
  await expect(page.locator("#menu")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Sei settori" })).toBeInViewport();
});

test("weight and speed on simulated 4G", async ({ page }) => {
  await page.setViewportSize(sizes.mobile);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const html = await (await page.goto("/", { waitUntil: "networkidle" }))!.text();
  await page.waitForFunction(() => "stage" in document.documentElement.dataset);
  const r = await page.evaluate((html) => new Promise<{ lcp: number; el: string; firstJs: number; laterJs: number; all: number; cls: number }>((done) => {
    let cls = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (cls += (e as unknown as { value: number }).value))).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => {
      const e = l.getEntries().at(-1)! as PerformanceEntry & { element?: Element };
      const res = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      const sum = (x: PerformanceResourceTiming[]) => Math.round(x.reduce((n, i) => n + i.transferSize, 0) / 1024);
      setTimeout(() => done({ lcp: Math.round(e.startTime), el: e.element?.tagName ?? "", firstJs: sum(res.filter((i) => i.name.includes(".js") && html.includes(new URL(i.name).pathname))), laterJs: sum(res.filter((i) => i.name.includes(".js") && !html.includes(new URL(i.name).pathname))), all: sum(res), cls }), 200);
    }).observe({ type: "largest-contentful-paint", buffered: true });
  }), html);
  console.log("mobile, 1.6 Mbps, 150 ms, 4x slower CPU:", JSON.stringify(r));
  expect(r.lcp).toBeLessThan(2500);
  expect(r.laterJs).toBeLessThan(300);
  expect(r.firstJs).toBeLessThan(200);
  expect(r.cls).toBeLessThan(0.1);
});
