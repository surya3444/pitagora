// Each sector is the same 25 tiles at work: a pure function from seconds to a formation.
import { loft, range, tile, type Formation, type Tile, type Vec3 } from "./index.ts";

const { PI, sin, cos, atan, exp, abs, min, max, floor } = Math;
export const deg = PI / 180;
export const clamp = (t: number) => min(1, max(0, t));
export const smooth = (t: number) => { const c = clamp(t); return c * c * (3 - 2 * c); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const ROD = loft([1, 1], [1, 1]);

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
export const HEART = [[-2, -1, 1, 2], [-3, -2, -1, 0, 1, 2, 3], [-2, -1, 0, 1, 2], [-1, 0, 1], [0]].flatMap((row, r) => row.map((x) => [x, 1.75 - r] as const));
export const healthcare = (time: number): Formation => {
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

/* ---------- Professions ---------- */

/** Where a point goes under a tile's own rotation (Euler XYZ, as in three.js). */
const turned = ([x, y, z]: Vec3, [a, b, c]: Vec3): Vec3 => {
  [x, y] = [x * cos(c) - y * sin(c), x * sin(c) + y * cos(c)];
  [x, z] = [x * cos(b) + z * sin(b), z * cos(b) - x * sin(b)];
  return [x, y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)];
};
/** A round tile: a disc or a rod along x, y or z. */
export const rod = (at: Vec3, length: number, across: number, axis: "x" | "y" | "z" = "x"): Tile =>
  ({ ...tile(at, [max(0.01, length), across, across], axis === "x" ? [0, 0, 0] : axis === "y" ? [0, 0, 90 * deg] : [0, 90 * deg, 0]), form: ROD });
/** There and back within a loop of time. */
const hold = (t: number, from: number, to: number, pace: number) => smooth((t - from) / pace) * (1 - smooth((t - to) / pace));

/** The car goes up on the lift, its wheels come off and go back on. */
const automotive = (time: number): Formation => {
  const t = time % 8, floorAt = -2.75, up = 1.75 * hold(t, 0.3, 6.2, 1.4), off = hold(t, 1.9, 5, 0.8), y = floorAt + up;
  const wheels = [[2, 1], [-2, 1], [2, -1], [-2, -1]] as const, rise = up + 0.3, arm = 3.4;
  const lean = Math.asin(min(1, rise / arm));
  return [
    ...wheels.map(([x, side]) => rod([x, y + 0.68, side * (1.2 + 1.15 * off)], 0.5, 1.36, "z")),
    ...range(3, (i) => tile([(i - 1) * 2.14, y + 1.18, 0], [2.1, i === 1 ? 0.86 : 0.74, 2.3])),
    { ...tile([-0.25, y + 2.02, 0], [0.92, 3.7, 2.05], [0, 0, 90 * deg]), form: loft([1, 1], [0.6, 0.84], [0.04, 0], 0) },
    tile([-0.4, y + 2.53, 0], [2.1, 0.12, 1.7]),
    tile([-0.3, y + 2.02, 0], [0.16, 0.9, 2.12]),
    ...[-1, 1].map((k) => tile([k * 3.28, y + 0.95, 0], [0.3, 0.34, 2.36])),
    ...[-1, 1].map((k) => tile([0, floorAt + 0.18 + rise, k * 0.55], [4.4, 0.16, 0.42])),
    ...[-1, 1].map((k) => tile([0, floorAt + 0.1 + rise / 2, k * 0.12], [arm, 0.18, 0.2], [0, 0, k * lean])),
    tile([0, floorAt, 0], [5, 0.16, 2]),
    tile([-3.7, floorAt + 0.25, 1.5], [1.3, 0.66, 0.7]), // toolbox
    // Glass, hubs and lights, paler.
    { ...tile([-0.25, y + 2.02, 0], [0.66, 3.05, 2.09], [0, 0, 90 * deg]), form: loft([1, 1], [0.66, 0.86], [0.04, 0], 0) },
    ...wheels.map(([x, side]) => rod([x, y + 0.68, side * (1.42 + 1.15 * off)], 0.14, 0.62, "z")),
    ...[-1, 1].map((k) => tile([3.2, y + 1.32, k * 0.78], [0.16, 0.26, 0.46])),
  ];
};

/** Twenty panels follow the sun from morning to evening. */
const solar = (time: number): Formation => {
  const day = cos(time * 0.55), a = (90 + 58 * day) * deg, face: Vec3 = [-48 * deg, day * 0.42, 0];
  const on = (u: number, v: number, n: number): Vec3 => { const [x, y, z] = turned([u, v, n], face); return [x, y - 0.55, z]; };
  return [
    ...range(20, (i) => {
      const c = i % 5, r = floor(i / 5), wave = ((time * 1.6 + 40 - c * 0.5 - r * 0.35) % 6) - 1;
      return tile(on((c - 2) * 1.42, (1.5 - r) * 1.12, 0.26 * exp(-(wave ** 2) * 5)), [1.34, 1.04, 0.13], face);
    }),
    tile(on(0, 0, -0.24), [6.4, 0.24, 0.24], face),
    rod([0, -1.8, -0.1], 2.2, 0.42, "y"),
    tile([0, -2.95, 0], [3.4, 0.24, 2.2]),
    tile([1.05, -2.45, 0.35], [0.8, 0.8, 0.5]),
    rod([4 * cos(a), 0.3 + 3.2 * sin(a), -1.6], 0.34, 1.5, "z"),
  ];
};

/** A seam grows under the torch, and sparks fly from it. */
const welding = (time: number): Formation => {
  const t = time % 8, go = clamp((t - 0.5) / 5.4), x = lerp(-3, 3, go), burning = t > 0.5 && t < 5.9, away = smooth((t - 6) / 0.7) * (1 - smooth((t - 7.4) / 0.6));
  const low = -2.6, back = lerp(x, -3, smooth((t - 6.6) / 1.2)), tip: Vec3 = [back, low + 0.42 + away * 1.4, 0.5 + away * 0.8], grip: Vec3 = [24 * deg, 0, 52 * deg];
  const d = turned([1, 0, 0], grip), along = (k: number): Vec3 => [tip[0] + d[0] * k, tip[1] + d[1] * k, tip[2] + d[2] * k];
  const torch = (k: number, length: number, thick: number, start = 1): Tile => ({ ...tile(along(k), [length, thick, thick], grip), form: loft([start, start], [1, 1]) });
  return [
    ...[-1, 1].map((k) => tile([k * 1.95, low, 0.5], [3.84, 0.36, 3.6])),
    ...[-1, 1].map((k) => tile([k * 1.95, low + 1.2, -0.3], [3.84, 2.05, 0.36])),
    torch(0.65, 1.2, 0.5, 0.4), torch(1.75, 0.96, 1.05), torch(3.85, 3.2, 0.78),
    ...range(8, (k) => {
      const at = -3 + (k * 6) / 7, g = max(0.03, smooth((x - at + 0.4) / 0.6) * (1 - smooth((t - 6.8 - k * 0.05) / 0.6)));
      return { ...tile([at, low + 0.28, 0.2], [0.86 * g, 0.62 * g, 0.62 * g], [45 * deg, 0, 0]), form: ROD };
    }),
    ...range(10, (i) => {
      const life = 0.55 + (i % 4) * 0.13, u = ((time + i * 0.217) % life) / life, way = i * 2.4, speed = 2.2 + (i % 3) * 0.9, size = burning ? 0.46 * (1 - u) + 0.06 : 0.01;
      return tile([tip[0] + cos(way) * speed * u, tip[1] + (2.6 + (i % 5) * 0.5) * u - 3.4 * u * u, tip[2] + (0.4 + abs(sin(way)) * speed * 0.7) * u], [size, size, size], [way + u * 5, way, 0]);
    }),
  ];
};

/** The bulb flickers, then shines. */
const electrical = (time: number): Formation => {
  const t = time % 6, light = t < 0.8 ? 0 : t < 1.5 ? (sin(t * 40) > 0 ? 0.75 : 0.1) : 1 - smooth((t - 5.3) / 0.4), glow = light * (1 + 0.1 * sin(time * 3)), spin = time * 0.35;
  const N = 6, side = 2 * Math.tan(PI / N);
  // One side of the glass, from one ring to the next.
  const pane = (r0: number, y0: number, r1: number, y1: number) => range(N, (i): Tile => {
    const a = (i / N) * 2 * PI + spin, r = (r0 + r1) / 2, wide = max(r0, r1);
    return { ...tile([r * cos(a), (y0 + y1) / 2, r * sin(a)], [Math.hypot(r1 - r0, y1 - y0) + 0.06, 0.16, side * wide + 0.05], [0, -a, Math.atan2(y1 - y0, r1 - r0)]), form: loft([1, r0 / wide], [1, r1 / wide], [0, 0], 0) };
  });
  return [
    rod([0, -3.05, 0], 0.3, 0.62, "y"), ...range(3, (i) => rod([0, -2.66 + i * 0.44, 0], 0.38, 1.24 + i * 0.12, "y")),
    ...range(8, (i) => {
      const a = (-18 + (216 * i) / 7) * deg, length = 0.12 + 0.95 * glow, r = 2.75 + length / 2;
      return { ...tile([r * cos(a), 0.55 + r * sin(a), 0], [length, 0.26 * max(0.2, glow), 0.26 * max(0.2, glow)], [0, 0, a]), form: ROD };
    }),
    ...pane(0.72, -1.4, 1.95, 0.45), ...pane(1.95, 0.45, 0.8, 1.95),
    tile([0, 1.98, 0], [1.25, 0.16, 1.25], [0, -spin, 0]),
  ];
};

/** A chair rocks gently, a stick waits beside it. */
export const elderly = (time: number): Formation => {
  const low = -2.95, R = 6.4, swing = 7.5 * deg * sin(time * 1.6), centre = low + R;
  const at = (x: number, y: number, z: number, size: Vec3, lean = 0): Tile =>
    tile([x * cos(swing) - (y - centre) * sin(swing) - R * swing, centre + x * sin(swing) + (y - centre) * cos(swing), z], size, [0, 0, lean + swing]);
  const lean = 13 * deg, back = (up: number, z: number, size: Vec3, out = 0) => at(-1.3 - sin(lean) * up + cos(lean) * out, -0.95 + cos(lean) * up + sin(lean) * out, z, size, lean);
  return [
    ...[-1, 1].flatMap((side) => range(3, (i) => { const a = (i - 1) * 17 * deg; return at(R * sin(a), centre - R * cos(a), side * 1.2, [1.96, 0.26, 0.3], a); })),
    ...[-1, 1].flatMap((side) => [-1.15, 1.2].map((x) => at(x, -1.95, side * 1.2, [0.26, 1.7, 0.26]))),
    at(0.05, -1, 0, [3.1, 0.28, 2.9]),
    ...range(5, (i) => back(1.6, (i - 2) * 0.58, [0.18, 3.2, 0.32])),
    back(3.35, 0, [0.32, 0.6, 3]),
    ...[-1, 1].map((side) => at(0.05, 0.35, side * 1.4, [2.7, 0.2, 0.4])),
    ...[-1, 1].map((side) => at(1.1, -0.3, side * 1.36, [0.22, 1.2, 0.22])),
    { ...tile([3.55, low + 1.72, 0.9], [3.4, 0.2, 0.2], [0, 0, 97 * deg]), form: ROD },
    { ...tile([3.02, low + 3.46, 0.9], [1.05, 0.26, 0.26], [0, 0, 7 * deg]), form: ROD },
    at(0.15, -0.7, 0, [2.7, 0.34, 2.5]),
    back(1.55, 0, [0.36, 1.7, 2.1], 0.3),
  ];
};

/** A teddy bear waves from the rug, and the blocks hop. */
const childcare = (time: number): Formation => {
  const low = -2.85, nod = 6 * deg * sin(time * 1.7), wave = hold(time % 5, 0.4, 3.4, 0.6), breath = 0.04 * sin(time * 1.7);
  const head = (x: number, y: number, z: number, size: Vec3): Tile => tile([x * cos(nod) - y * sin(nod), 0.55 + x * sin(nod) + y * cos(nod) + breath, z], size, [0, 0, nod]);
  const ear = (x: number): Tile => rod(head(x, 1.8, 0, [1, 1, 1]).position, 0.5, 1.05, "z");
  const arm = (side: 1 | -1, a: number): Tile => ({ ...tile([side * (1.05 + 0.75 * cos(a)), 0.05 + 0.75 * sin(a), 0.2], [1.6, 0.66, 0.66], [0, 0, side > 0 ? a : PI - a]), form: loft([0.8, 0.8], [1, 1]) });
  const block = (x: number, k: number, hop: number): Tile => { const u = smooth(hop); return tile([x + (k === 1 ? 0.12 : 0), low + 0.7 + k * 1.16 + 1.1 * sin(PI * u), -0.3], [1.1, 1.1, 1.1], [0, u * PI, 0]); };
  return [
    head(0, 0.95, 0, [2.2, 1.8, 1.7]), ear(-1.02), ear(1.02),
    head(0, 0.9, 1.22, [0.42, 0.26, 0.22]), head(-0.52, 1.28, 0.88, [0.2, 0.28, 0.16]), head(0.52, 1.28, 0.88, [0.2, 0.28, 0.16]),
    { ...tile([0, -0.95 + breath / 2, 0], [2.6, 2.3, 1.8], [0, 0, 90 * deg]), form: loft([1, 1], [0.72, 0.8], [0, 0], 0.35) },
    arm(-1, -58 * deg), arm(1, lerp(-58, 52 + 20 * sin(time * 9), wave) * deg),
    ...[-1, 1].map((side) => rod([side * 0.78, low + 0.62, 1.15], 1.7, 0.94, "z")),
    ...range(6, (i) => { const t = (time + 5 - (i % 3) * 0.16 - floor(i / 3) * 1.6) % 5; return block(i < 3 ? -3.35 : 3.35, i % 3, i % 3 ? clamp((t - 3.2) / 0.7) : 0); }),
    tile([0, low, 0.4], [8.6, 0.16, 4.2]),
    // Muzzle, belly, bow and soles, paler.
    head(0, 0.62, 0.98, [1.05, 0.78, 0.42]), tile([0, -1 + breath / 2, 0.9], [1.4, 1.5, 0.18]),
    ...[-1, 1].map((side): Tile => ({ ...tile([side * 0.46, 0.42 + breath, 0.92], [0.78, 0.56, 0.24], [0, 0, side > 0 ? 0 : PI]), form: loft([0.35, 1], [1, 1], [0, 0], 0) })),
    tile([0, 0.42 + breath, 1], [0.26, 0.28, 0.28]),
    ...[-1, 1].map((side) => rod([side * 0.78, low + 0.62, 2.05], 0.12, 0.66, "z")),
  ];
};

/** The bed makes itself: the blanket unrolls strip by strip, the pillows are plumped. */
const housekeeper = (time: number): Formation => {
  const t = time % 7.5, low = -2.4, shine = sin(PI * clamp((t - 2.9) / 0.7));
  return [
    tile([0.2, low + 0.62, 0], [6.4, 0.46, 4]), tile([0.2, low + 1.16, 0], [6.2, 0.6, 3.8]),
    ...[-1, 1].flatMap((x) => [-1, 1].map((z) => tile([0.2 + x * 2.9, low + 0.2, z * 1.7], [0.36, 0.4, 0.36]))),
    ...range(3, (i) => tile([-3.2, low + 1.75 + (i === 1 ? 0.2 : 0), (i - 1) * 1.36], [0.34, i === 1 ? 3.5 : 3.1, 1.3])),
    ...range(10, (k) => {
      // From the pile at the foot of the bed to its place, the farthest strip first.
      const u = smooth((t - 0.4 - k * 0.17) / 0.95) * (1 - smooth((t - 6.1 - (9 - k) * 0.05) / 0.8)), x = -1 + k * 0.45;
      return tile([lerp(2.85, x, u), lerp(low + 1.6 + (9 - k) * 0.17, low + 1.55, u) + sin(PI * u) * 1.5, 0], [0.47, 0.17, 4.25], [0, 0, sin(PI * u) * 1.3]);
    }),
    tile([-2.9, low + 0.65, 3], [1.2, 1.3, 1.2]), rod([-2.9, low + 1.65, 3], 0.7, 0.18, "y"), rod([-2.2, low + 0.9, 3], 0.12, 0.24),
    { ...tile([-2.9, low + 2.35, 3], [0.8, 1.15, 1.15], [0, 0, 90 * deg]), form: loft([1, 1], [0.6, 0.6]) },
    ...[-1, 1].map((side): Tile => ({ ...tile([-2.2, low + 1.75 + shine * 0.7, side * 0.95], [1.15, 0.56 + shine * 0.16, 1.66], [0, 0, 10 * deg + shine * 0.4]), form: loft([0.8, 0.94], [0.8, 0.94], [0, 0], 0.35) })),
  ];
};

/** The drum turns, bubbles rise. */
const domestic = (time: number): Formation => {
  const low = -2.75, shake = 0.025 * sin(time * 26), drum = time * 2.6, cy = low + 2.1;
  return [
    tile([shake, low + 2.45, -0.75], [4.4, 4.9, 2.4]), tile([shake, low + 5, -0.4], [4.6, 0.18, 3.2]),
    tile([shake, low + 4.38, 0.65], [4.4, 0.98, 0.5]), tile([shake, low + 0.24, 0.65], [4.4, 0.44, 0.5]),
    ...[-1, 1].map((side) => tile([shake + side * 1.98, low + 2.17, 0.65], [0.44, 3.34, 0.5])),
    ...range(8, (i) => { const a = (i / 8) * 2 * PI + PI / 8; return tile([shake + 1.5 * cos(a), cy + 1.5 * sin(a), 0.86], [1.3, 0.36, 0.42], [0, 0, a + 90 * deg]); }),
    { ...tile([shake + 1.5, low + 4.38, 0.98], [0.2, 0.66, 0.66], [0, 90 * deg, 0]), form: ROD },
    tile([shake - 1.5, low + 4.38, 0.94], [0.9, 0.42, 0.12]), tile([shake + 0.1, low + 4.38, 0.94], [1.4, 0.16, 0.12]),
    // Clothes and bubbles, paler.
    ...range(4, (i) => { const a = drum + (i / 4) * 2 * PI + 0.5 * sin(time * 1.3 + i), r = 0.72 + 0.12 * sin(time * 2 + i * 2); return tile([shake + r * cos(a), cy + r * sin(a), 0.72 + (i % 2) * 0.1], [0.92, 0.5, 0.34], [0, 0, a + i]); }),
    ...range(4, (i) => { const u = ((time * 0.26 + i * 0.27) % 1 + 1) % 1, size = (0.34 + (i % 3) * 0.13) * min(1, u * 5) * (1 - smooth((u - 0.8) / 0.2)); return rod([-1.4 + i * 0.95 + 0.25 * sin(time * 1.7 + i * 2), low + 5.3 + u * 1.9, 0.3], size, max(0.01, size), "z"); }),
  ];
};

export const sectors = { construction, healthcare, engineering, hospitality, textile, agriculture, automotive, solar, welding, electrical, elderly, childcare, housekeeper, domestic };
export type Sector = keyof typeof sectors;
