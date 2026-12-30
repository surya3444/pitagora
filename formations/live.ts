// The 25 tiles inside a photograph: books that fill its empty shelves.
// Positions in the photo are in a 1800 x 1200 frame, whatever size it is shown at.
import { range, tile, type Formation, type Vec3 } from "./index.ts";
import { clamp, deg, lerp, smooth } from "./sectors.ts";

const { cos, sin } = Math;
const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const BOOKS = (() => {
  const out: { x: number; y: number; w: number; h: number; lean: number; flat?: boolean }[] = [];
  const row = (n: number, left: number, y: number, seed: number) => {
    let x = left;
    range(n, (i) => {
      const w = 0.36 + ((i * 5 + seed) % 4) * 0.055, h = 2.55 + ((i * 3 + seed) % 5) * 0.2, last = i === n - 1, lean = last ? 11 * deg : 0;
      out.push({ x: x + w / 2 + (last ? 0.36 : 0), y: y + (h / 2) * cos(lean) + (last ? (w / 2) * sin(lean) : 0), w, h, lean });
      x += w + 0.02;
    });
  };
  row(9, -2.36, 0, 1); row(8, 3.12, 0, 2); row(5, -2.36, -4.3, 4);
  range(3, (i) => out.push({ x: 1.15, y: -4.3 + 0.2 + i * 0.4, w: 0.38, h: 2.3 - i * 0.18, lean: 90 * deg, flat: true }));
  return out;
})();
const play = (time: number): Formation => {
  const t = time % 13;
  return BOOKS.map((b, i) => {
    const u = clamp((t - 0.2 - i * 0.16) / 1.1) * (1 - clamp((t - 11 - (24 - i) * 0.03) / 1.1)), fly = smooth(u / 0.62), push = smooth((u - 0.58) / 0.42);
    // Now and then one book comes out for a look, and goes back.
    const pick = [3, 12, 19].indexOf(i), look = pick < 0 ? 0 : smooth((t - 5.6 - pick * 1.6) / 0.5) * (1 - smooth((t - 6.5 - pick * 1.6) / 0.5));
    const from: Vec3 = [b.x * 0.4 + 5 + (i % 5) * 0.8, b.y - 3 - (i % 3), 9];
    const [x, y, z] = mix(from, [b.x, b.y, 1.5], fly);
    return tile([x, y, lerp(z, -1.28, push) + look * 1.5], [b.w, b.h, 2], [(1 - fly) * 1.4 - look * 0.14, (1 - fly) * (i % 2 ? 2.4 : -2), -b.lean * push + (b.flat ? (1 - push) * 0.3 : 0)]);
  });
};

export const live = {
  /** The camera that took the photo: focal length and the point it looks at. */
  lens: 3300, centre: [1125, 450] as const,
  /** Where the lower left shelf is in the photo, how large one tile is there, and how far behind it the wall is. */
  at: [710, 612] as const, unit: 100, base: -2.7,
  /** The colour of the light in the photo, and lighter (-) or darker (+) books. */
  tint: [1.02, 0.95, 0.82] as Vec3, tone: (i: number) => (((i * 7) % 5) - 2) * 0.24,
  play,
  /** Moment shown before the clock runs. */
  still: 5,
};
