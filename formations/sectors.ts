// Each sector is the same 25 tiles at work: a pure function from seconds to a formation.
import { loft, range, tile, type Formation, type Tile } from "./index.ts";

const { PI, sin, cos, atan, exp, min, max, floor } = Math;
const deg = PI / 180;
const clamp = (t: number) => min(1, max(0, t));
const smooth = (t: number) => { const c = clamp(t); return c * c * (3 - 2 * c); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const ROD = loft([1, 1], [1, 1]);

/** A crane takes bricks from the pile and lays a wall, then the wall goes back and it starts again. */
const construction = (time: number): Formation => {
  const EACH = 0.62, BUILT = 16 * EACH + 1.2, t = time % (BUILT + 1.9);
  let hook = { x: 0, y: 1.6, z: 0 };
  const bricks = range(16, (k) => {
    const row = floor(k / 4), level = 3 - row;
    const wall = [-4 + (k % 4) * 1.16 + (row % 2) * 0.58, -2.75 + row * 0.6, 0.3] as const;
    const pile = [3.35 + (k % 2) * 1.2, -2.75 + level * 0.6, floor((k % 4) / 2) * 0.75 - 0.1] as const;
    const u = clamp((t - k * EACH) / EACH), back = smooth((t - BUILT - k * 0.05) / 1);
    const across = smooth((u - 0.22) / 0.5);
    const carry = 1.5;
    let x = lerp(pile[0], wall[0], across), z = lerp(pile[2], wall[2], across);
    let y = u < 0.5 ? lerp(pile[1], carry, smooth(u / 0.3)) : lerp(carry, wall[1], smooth((u - 0.66) / 0.34));
    if (u > 0 && u < 1) hook = { x, y, z };
    x = lerp(x, pile[0], back); z = lerp(z, pile[2], back);
    y = lerp(y, pile[1], back) + sin(PI * back) * (1.6 + (k % 3) * 0.4);
    return tile([x, y, z], [1.1, 0.54, 0.66]);
  });
  const top = 3.35, length = max(0.2, top - hook.y - 0.27);
  return [
    ...bricks,
    ...range(4, (i) => tile([1.75, -2.24 + i * 1.6, -0.75], [0.46, 1.56, 0.46])),
    ...range(3, (i) => tile([(i - 1) * 3.2, top + 0.14, i === 1 ? -0.4 : 0], [3.16, 0.24, 0.34])),
    tile([1.75, 3.98, -0.75], [0.8, 0.72, 0.8]),
    { ...tile([hook.x, top - length / 2, hook.z], [length, 0.1, 0.1], [0, 0, 90 * deg]), form: ROD },
  ];
};

/** Twenty tiles are a heart, five are the cross it carries. It beats twice, then rests. */
const HEART = [[-2, -1, 1, 2], [-3, -2, -1, 0, 1, 2, 3], [-2, -1, 0, 1, 2], [-1, 0, 1], [0]].flatMap((row, r) => row.map((x) => [x, 1.75 - r] as const));
const healthcare = (time: number): Formation => {
  const beat = (delay: number) => {
    const t = (((time - delay) % 1.35) + 1.35) % 1.35;
    return exp(-(((t - 0.12) / 0.075) ** 2)) + 0.65 * exp(-(((t - 0.38) / 0.09) ** 2));
  };
  return [
    ...HEART.map(([x, y]) => {
      const b = beat(Math.hypot(x, y) * 0.035), k = 1.08 + 0.1 * b;
      return tile([x * k, y * k, 0.28 * b], [1, 1, 0.8 + 0.3 * b]);
    }),
    ...[[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]].map(([x, y]) => {
      const b = beat(0.02);
      return tile([x! * (0.84 + 0.1 * b), 0.6 + y! * (0.84 + 0.1 * b), 0.95 + 0.6 * b], [0.8, 0.8, 0.5]);
    }),
  ];
};

/** Seven teeth drive five, really in mesh. */
const engineering = (time: number): Formation => {
  const MODULE = 0.64, mesh = -24 * deg, a = time * 0.7;
  const wheel = (cx: number, cy: number, teeth: number, turn: number): Tile[] => {
    const pitch = (MODULE * teeth) / 2, inner = pitch - 0.98;
    return range(teeth * 2, (i) => {
      const at = turn + (i * PI) / teeth, outer = i % 2 ? pitch - 0.36 : pitch + 0.28, r = (inner + outer) / 2;
      return { ...tile([cx + r * cos(at), cy + r * sin(at), 0], [outer - inner, (PI * (pitch - 0.42)) / teeth, i % 2 ? 0.8 : 1], [0, 0, at]), form: loft([0.72, 1], [i % 2 ? 1.3 : 0.8, 1], [0, 0], 0) };
    });
  };
  const apart = (MODULE * 12) / 2, x = -1.35, y = 0.65;
  return [
    ...wheel(x, y, 7, mesh + a),
    ...wheel(x + apart * cos(mesh), y + apart * sin(mesh), 5, mesh + PI - PI / 5 - (a * 7) / 5),
    { ...tile([x, y, 0.1], [1.3, 1.15, 1.15], [0, 90 * deg, 0]), form: ROD },
  ];
};

/** The dome lifts off the tray, shows what was made, and closes. */
const hospitality = (time: number): Formation => {
  const t = time % 6, open = smooth((t - 0.5) / 1.1) * (1 - smooth((t - 4.3) / 1.1));
  const lift = 2.55 * open, spin = (floor(time / 6) + smooth((t - 0.5) / 4.9)) * 90 * deg, base = -2.35, R = 2.3;
  const shell = (elevation: number, i: number) => {
    const a = (i / 8) * 2 * PI + spin, e = elevation * deg, r = R * cos(e);
    // Along the meridian, narrower towards the top.
    return { ...tile([r * cos(a), base + 0.1 + lift + R * sin(e), r * sin(a)], [1.28, 0.2, (2 * PI * r) / 8 + 0.12], [0, -a, e + 90 * deg]), form: loft([1, elevation < 30 ? 1.06 : 1.2], [1, elevation < 30 ? 0.86 : 0.62], [0, 0], 0) };
  };
  const show = (delay: number) => smooth((open - delay) / (1 - delay));
  return [
    ...range(8, (i) => shell(17, i)), ...range(8, (i) => shell(49, i)),
    tile([0, base + 0.1 + lift + R * 0.97, 0], [1.9, 0.2, 1.9], [0, -spin, 0]),
    { ...tile([0, base + 0.1 + lift + R * 1.14, 0], [0.46, 0.5, 0.5], [0, 0, 90 * deg]), form: loft([0.5, 0.5], [1, 1], [0, 0], 1, 0.6) },
    ...range(4, (i) => tile([(i % 2 ? 0.62 : -0.62), base + 0.42, (i < 2 ? 0.62 : -0.62)], [1.16, 0.62, 1.16])),
    tile([0, base + 1.02, 0], [1.5, 0.5, 1.5], [0, show(0.2) * PI, 0]),
    tile([0, base + 1.5 + show(0.4) * 0.25, 0], [0.7, 0.7, 0.7], [0, show(0.4) * 1.5 * PI, 0]),
    tile([0, base - 0.05, 0], [6, 0.22, 6]),
  ];
};

/** Over and under: a cloth that ripples, while a diagonal wave turns each thread. */
const textile = (time: number): Formation =>
  range(25, (i) => {
    const c = i % 5, r = floor(i / 5), x = (c - 2) * 1.42, y = (2 - r) * 1.42;
    const phase = x * 0.75 - y * 0.35 - time * 2.1, A = 0.5;
    const t = time - (c + r) * 0.11, turn = floor(max(0, t) / 3.6) + smooth(((max(0, t) % 3.6) - 2.6) / 0.8);
    const flip = sin(PI * (turn % 1));
    return tile(
      [x, y, A * sin(phase) + flip * 0.7 + ((c + r) % 2 ? 0.1 : -0.1)],
      [1.82, 0.86, 0.3],
      [atan(-A * 0.35 * cos(phase)), -atan(A * 0.75 * cos(phase)), ((c + r) % 2 ? 0 : 90 * deg) + turn * 90 * deg],
    );
  });

/** Five furrows, five plants: a stem, two leaves and an ear each. */
const agriculture = (time: number): Formation => {
  const soil = -2.9, t = time % 9;
  return [
    ...range(5, (k) => {
      const x = (k - 2) * 1.75, z = k % 2 ? -1.1 : 1.1;
      const g = max(0.04, smooth((t - k * 0.32) / 2.2) * (1 - smooth((t - 7.2 - k * 0.12) / 1)));
      const height = (3.3 + (k % 3) * 0.55) * g, sway = sin(time * 1.5 + k) * 3.2 * deg * g;
      const on = (h: number) => [x - sin(sway) * h, soil + 0.2 + cos(sway) * h] as const;
      const leaf = (side: 1 | -1, at: number, late: number) => {
        const open = smooth((g - late) / (1 - late)), a = (80 - 46 * open) * deg, L = max(0.05, 1.45 * open);
        const [lx, ly] = on(height * at);
        return { ...tile([lx + side * cos(a) * L * 0.55, ly + sin(a) * L * 0.55, z], [L, 0.2 * max(0.15, open), 0.62 * max(0.15, open)], [0, 0, side > 0 ? a + sway : PI - a + sway]), form: loft([1, 1], [0.3, 0.05], [side * -0.9, 0], 1, -0.7) };
      };
      const [sx, sy] = on(height / 2), [ex, ey] = on(height), ear = max(0.05, smooth((g - 0.55) / 0.45));
      return [
        { ...tile([sx, sy, z], [max(0.05, height), 0.2, 0.2], [0, 0, sway + 90 * deg]), form: loft([1, 1], [0.6, 0.6]) },
        leaf(1, 0.42, 0.3), leaf(-1, 0.62, 0.45),
        { ...tile([ex, ey + 0.3 * ear, z], [1.15 * ear, 0.56 * ear, 0.56 * ear], [0, 0, sway + 90 * deg]), form: loft([1, 1], [0.12, 0.12], [0, 0], 1, -0.8) },
      ];
    }).flat(),
    ...range(5, (k) => tile([(k - 2) * 1.75, soil, 0], [1.25, 0.42, 5.2])),
  ];
};

export const sectors = { construction, healthcare, engineering, hospitality, textile, agriculture };
export type Sector = keyof typeof sectors;
