import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { live } from "../formations/live.ts";
import { formations, LOGO_CENTRE, LOGO_UNIT } from "../formations/index.ts";
import { sectors } from "../formations/sectors.ts";
import { renderSvg } from "../formations/svg.ts";

test("every formation uses the same 25 tiles", () => {
  const moments = Object.entries({ ...sectors, shelves: live.play }).flatMap(([name, at]) => [0, 1.3, 7, 60, 3600].map((s) => [`${name} at ${s} s`, at(s)] as const));
  for (const [name, f] of [...Object.entries(formations), ...moments]) {
    expect(f.length, name).toBe(25);
    expect(f.flatMap((t) => [...t.position, ...t.rotation, ...t.scale, ...(t.form ?? []), ...(t.paint ?? [])]).every(Number.isFinite), name).toBe(true);
  }
});

test("the logo formation covers the same pixels as the official mark", async ({ page }) => {
  const mark = readFileSync("public/pitagora-mark.svg", "utf8").match(/<path[^>]*>/g)!.join("");
  const [cx, cy] = LOGO_CENTRE, u = LOGO_UNIT;
  // Without the hairline stroke that hides seams between tiles: this measures the geometry.
  const box = `viewBox="${(37 - cx) / u} ${(119 - cy) / u} ${313 / u} ${274 / u}"`;
  const tiles = renderSvg(formations.logo).svg.replace(/viewBox="[^"]*"/, box).replace(/stroke-width="[^"]*"/, 'stroke-width="0"');
  const official = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="37 119 313 274" fill="#6CAF46">${mark}</svg>`;
  const off = await page.evaluate(async (svgs) => {
    const [a, b] = await Promise.all(svgs.map(async (svg) => {
      const img = new Image(1252, 1096);
      img.src = "data:image/svg+xml," + encodeURIComponent(svg.replace("<svg", '<svg width="1252" height="1096"'));
      await img.decode();
      const c = new OffscreenCanvas(1252, 1096).getContext("2d")!;
      c.drawImage(img, 0, 0);
      return c.getImageData(0, 0, 1252, 1096).data;
    }));
    let diff = 0, ink = 0;
    for (let i = 3; i < a!.length; i += 4) { ink += +(b![i]! > 127); diff += +(a![i]! > 127 !== b![i]! > 127); }
    return diff / ink;
  }, [tiles, official]);
  console.log(`logo mismatch: ${(off * 100).toFixed(2)}% of the mark's area`);
  expect(off).toBeLessThan(0.01);
});
