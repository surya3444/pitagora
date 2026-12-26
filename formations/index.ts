// Pure data: every formation places the same 25 tiles. A tile is a unit cube that is
// scaled, rotated (Euler XYZ, radians, same order as three.js) and moved.
// Index is identity: 0-15 are the "Formazione" tiles, 16-24 the "Lavoro" tiles, 24 is the door.
export type Vec3 = readonly [number, number, number];
export type Paint = readonly [r: number, g: number, b: number, amount: number];
export type Tile = {
  position: Vec3; rotation: Vec3; scale: Vec3;
  /** Rounds and tapers the tile. A plain block when absent. See `loft`. */
  form?: readonly number[];
  /** Its own colour instead of the green, and a detail drawn on it: 1 cabin windows, 2 cockpit, 3 turbine. */
  paint?: Paint; kind?: number;
};
export type Formation = readonly Tile[];

const { PI, sin, cos } = Math;
const deg = PI / 180;

export const tile = (position: Vec3, scale: Vec3 = [1, 1, 1], rotation: Vec3 = [0, 0, 0]): Tile => ({ position, scale, rotation });
export const range = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));

type Pair = readonly [y: number, z: number];
/**
 * A tile as a tapered body along its own x axis: relative size at the start and the end, how far
 * the end is moved (in tile sizes), how round it is (0 block, 1 ellipse), and how the size changes on the way:
 * straight (0), quickly at the start (1) or only near the end (-1).
 */
export const loft = (a: Pair, b: Pair, move: Pair = [0, 0], round = 1, curve = 0) => [...a, ...b, ...move, round, curve] as const;

/** Swaps tiles inside each index range until every one has the shortest way from `from`. */
const nearest = (from: Formation, to: Tile[], ...ranges: [number, number][]): Tile[] => {
  const out = [...to];
  const cost = (i: number, t: Tile) => (from[i]!.position[0] - t.position[0]) ** 2 + (from[i]!.position[1] - t.position[1]) ** 2;
  for (let moved = true; moved; ) {
    moved = false;
    for (const [a, b] of ranges)
      for (let i = a; i < b; i++)
        for (let j = i + 1; j < b; j++)
          if (cost(i, out[j]!) + cost(j, out[i]!) < cost(i, out[i]!) + cost(j, out[j]!) - 1e-6) {
            [out[i], out[j]] = [out[j]!, out[i]!];
            moved = true;
          }
  }
  return out;
};

/** n×n grid of tiles, row by row from the top left. */
const grid = (n: number, cx: number, cy: number, size: number, depth: number, angle = 0, gap = 0): Tile[] =>
  range(n * n, (i) => {
    const step = size / n;
    const u = ((i % n) + 0.5) * step - size / 2;
    const v = size / 2 - (Math.floor(i / n) + 0.5) * step;
    return tile(
      [cx + u * cos(angle) - v * sin(angle), cy + u * sin(angle) + v * cos(angle), 0],
      [step - gap, step - gap, depth],
      [0, 0, angle],
    );
  });

/* ---------- Logo: measured from public/pitagora-mark.svg ---------- */

/** SVG units per world unit: the concentric square (145.5) is 5 tiles wide. */
export const LOGO_UNIT = 29.1;
/** Centre of the SVG viewBox. */
export const LOGO_CENTRE = [193.5, 256] as const;
export const LOGO_DEPTH = 0.6;

const lx = (x: number) => (x - LOGO_CENTRE[0]) / LOGO_UNIT;
const ly = (y: number) => (LOGO_CENTRE[1] - y) / LOGO_UNIT;
const bar = (x0: number, y0: number, x1: number, y1: number): Tile =>
  tile([lx((x0 + x1) / 2), ly((y0 + y1) / 2), 0], [(x1 - x0) / LOGO_UNIT, (y1 - y0) / LOGO_UNIT, LOGO_DEPTH]);

// The two solid squares: centre and side fitted to the traced corners.
const squareA = grid(3, lx(116.25), ly(197.375), 112.4 / LOGO_UNIT, LOGO_DEPTH, -35.4 * deg);
const squareB = grid(2, lx(138.875), ly(336.875), 79.55 / LOGO_UNIT, LOGO_DEPTH, -35.4 * deg);
const outerFrame = [
  bar(203.5, 183.5, 267.25, 201.5), bar(267.25, 183.5, 331, 201.5),
  bar(331, 183.5, 349, 247.25), bar(331, 247.25, 349, 311),
  bar(285.25, 311, 349, 329), bar(221.5, 311, 285.25, 329),
  bar(203.5, 265.25, 221.5, 329), bar(203.5, 201.5, 221.5, 265.25),
];
const innerFrame = [
  bar(243.5, 223.5, 291, 242), bar(291, 223.5, 309, 272),
  bar(262, 272, 309, 290), bar(243.5, 242, 262, 290),
];

const logo: Formation = [...squareA, ...outerFrame.slice(0, 7), ...squareB, ...innerFrame, outerFrame[7]!];

// The traced squares are not perfectly square, so at rest each of their tiles is pulled onto
// the exact outline. Per tile: its corners (top left, top right, bottom right, bottom left).
type Point = readonly [number, number];
const pieces = (n: number, [tl, tr, br, bl]: readonly [Point, Point, Point, Point]) => {
  const at = (u: number, v: number): Point => {
    const mix = (k: 0 | 1) => (1 - v) * ((1 - u) * tl[k] + u * tr[k]) + v * ((1 - u) * bl[k] + u * br[k]);
    return [lx(mix(0)), ly(mix(1))];
  };
  return range(n * n, (i) => {
    const c = i % n, r = Math.floor(i / n);
    return [at(c / n, r / n), at((c + 1) / n, r / n), at((c + 1) / n, (r + 1) / n), at(c / n, (r + 1) / n)];
  });
};
const cornersA = pieces(3, [[103.5, 119.5], [195, 184.5], [129, 276], [37.5, 209.5]]);
const cornersB = pieces(2, [[129.5, 281.5], [194.5, 327.5], [148, 392.5], [83.5, 346]]);
/** Exact logo corners by tile index. The frames are already exact. */
export const logoCorners = new Map([...cornersA.map((c, i) => [i, c] as const), ...cornersB.map((c, i) => [i + 16, c] as const)]);

// The same mark with a few tiles raised, so it reads as a set of tiles.
const LIFT = [0, 0, 0, 0.35, 0, 0, 0.8, 0.35, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.4, 0, 0, 0, 0, 0, 0];
const hero: Formation = logo.map((t, i) => ({ ...t, position: [t.position[0], t.position[1], t.position[2] + LIFT[i]!] }));

/* ---------- The theorem: 16 + 9 = 25 ---------- */

const GAP = 0.07;
const equation: Formation = [...grid(4, -2.5, 0, 4, 0.4, 0, GAP), ...grid(3, 2.5, 0, 3, 0.4, 0, GAP)];

const cells = grid(5, 0, 0, 5, 0.4, 0, GAP);
const isRing = (i: number) => i < 5 || i > 19 || i % 5 === 0 || i % 5 === 4;
const ring = cells.filter((_, i) => isRing(i));
const inside = cells.filter((_, i) => !isRing(i));
const door = inside.splice(4, 1)[0]!;

/* ---------- Four nested gateways: 8 + 8 + 4 + 4 tiles, and the open door ---------- */

export const GATE_STEP = 9.2;
const gate = (z: number, perSide: 1 | 2): Tile[] => {
  const T = 0.62, L = 5 - T, seg = L / perSide, D = 0.9;
  return range(4, (side) =>
    range(perSide, (k) => {
      const along = -2.5 + (k + 0.5) * seg, across = 2.5 - T / 2, a = -side * 90 * deg;
      return tile(
        [along * cos(a) - across * sin(a), along * sin(a) + across * cos(a), z],
        side % 2 ? [T, seg, D] : [seg, T, D],
      );
    }),
  ).flat();
};
const gateway: Formation = [
  ...gate(0, 2), ...gate(-GATE_STEP, 2), ...gate(-2 * GATE_STEP, 1), ...gate(-3 * GATE_STEP, 1),
  tile([-1.8, 0, -3 * GATE_STEP - 1.4], [0.12, 3.7, 1.9]),
];

// The square is ordered so that each tile already sits near its place in the gateways.
const square: Formation = nearest(gateway, [...ring, ...inside, door], [0, 16], [16, 24]);
// The door turns on its left edge. The rest of the square waits.
const ajar = (degrees: number): Formation => {
  const a = -degrees * deg, w = 1 - GAP;
  return square.map((t, i) => (i < 24 ? t : tile([-w / 2 + (w / 2) * cos(a), 0, -(w / 2) * sin(a)], t.scale, [0, a, 0])));
};

// The proof: 16 and 9 tiles on the short sides of a 3-4-5 triangle. Its long side is x = 0,
// where the 25 will stand, centred on x = 2.5.
export const SQUARE_AT = 2.5;
const LEG = 36.87 * deg;
const legs: Formation = nearest(
  square.map((t) => tile([t.position[0] + SQUARE_AT, t.position[1], 0])),
  [...grid(4, -2.8, 2.1, 4, 0.4, -LEG, GAP), ...grid(3, -2.1, -2.8, 3, 0.4, -LEG, GAP)],
  [0, 16], [16, 25],
);

/* ---------- The journey: a plane, nose towards +x ---------- */

// A real airliner in 25 parts: nine rings of fuselage, wings, engines and tail, each still a tile.
const WHITE: Paint = [0.95, 0.96, 0.955, 1], GREY: Paint = [0.8, 0.82, 0.825, 1], GREEN: Paint = [0.36, 0.63, 0.22, 1], DARK: Paint = [0.13, 0.14, 0.15, 1];
const plane: Formation = [
  // Fuselage, tail to nose: [start, end, size at both ends, height at both ends, curve]
  ...([[-5.5, -3.95, 0.16, 0.66, 0.36, 0.16, 0.2], [-3.95, -2.5, 0.66, 1, 0.16, 0, 0.55], [-2.5, -1.3], [-1.3, -0.1], [-0.1, 1.1], [1.1, 2.3], [2.3, 3.5],
    [3.5, 4.55, 1, 0.9, 0, -0.03, -0.7], [4.55, 5.45, 0.9, 0.04, -0.03, -0.16, -1]] as const).map(([x0, x1, a = 1, b = 1, y0 = 0, y1 = 0, curve = 0], i): Tile => ({
    ...tile([(x0 + x1) / 2, y0, 0], [x1 - x0, 1.2, 1.2]),
    form: loft([a, a], [b, b], [(y1 - y0) / 1.2, 0], 1, curve), paint: WHITE, kind: i === 8 ? 2 : i > 0 ? 1 : 0,
  })),
  ...([1, -1] as const).flatMap((side): Tile[] => {
    // Along the span outwards; the chord runs towards the tail.
    const span = (z0: number, z1: number, x: number, y: number, thick: number, chord: number, ends: readonly [number, number], back: number, rise: number, paint: Paint): Tile => ({
      ...tile([x, y, (side * (z0 + z1)) / 2], [z1 - z0, thick, chord], [0, -side * 90 * deg, 0]),
      form: loft([1, 1], ends, [rise / thick, (side * back) / chord], 1), paint,
    });
    return [
      span(0.3, 2.4, 0.35, -0.36, 0.34, 2.4, [0.6, 0.58], 0.6, 0.16, GREY),
      span(2.4, 5.05, -0.25, -0.2, 0.2, 1.39, [0.4, 0.38], 0.98, 0.24, GREY),
      { ...tile([-1.42, 0.4, side * 5.1], [0.78, 0.5, 0.07], [side * 14 * deg, 0, 90 * deg]), form: loft([1, 1], [0.5, 0.6], [0.55, 0], 0.8), paint: GREEN },
      { ...tile([1.45, -0.98, side * 1.68], [1.6, 0.74, 0.74]), form: loft([0.5, 0.5], [1, 1], [0, 0], 1, 0.75), paint: GREEN },
      { ...tile([2.24, -0.98, side * 1.68], [0.07, 0.6, 0.6]), form: loft([1, 1], [1, 1], [0, 0], 1), paint: DARK, kind: 3 },
      { ...tile([0.95, -0.55, side * 1.68], [1.3, 0.4, 0.12]), form: loft([1, 1], [0.6, 0.7], [-0.2, 0], 0.6), paint: GREY },
      span(0.12, 1.95, -4.35, 0.3, 0.14, 1.15, [0.55, 0.45], 0.62, 0.1, GREY),
    ];
  }),
  { ...tile([-4.2, 1.35, 0], [1.95, 1.65, 0.17], [0, 0, 90 * deg]), form: loft([1, 1], [0.48, 0.5], [0.46, 0], 0.9), paint: GREEN },
  { ...tile([-3.1, 0.5, 0], [1.5, 0.5, 0.13]), form: loft([1, 1], [0.05, 0.6], [-0.3, 0], 0.7), paint: GREEN },
];

/* ---------- Programmes ---------- */

const ARCH = 11, RADIUS = 7.95, HALF = 58 * deg;
const bridge: Formation = [
  ...range(12, (i) => tile([(i - 5.5) * 1.42, 0.62, 0], [1.36, 0.36, 2.4])),
  ...range(ARCH, (i) => {
    const a = -HALF + (i / (ARCH - 1)) * 2 * HALF;
    return tile([RADIUS * sin(a), RADIUS * cos(a) - RADIUS - 0.06, 0], [1.5, 0.92, 1.9], [0, 0, -a]);
  }),
  tile([-7.9, -2.1, 0], [1.3, 4.9, 2.4]),
  tile([7.9, -2.1, 0], [1.3, 4.9, 2.4]),
];

const bubble = (x: number, y: number, z: number, flip: 1 | -1): Tile[] => [
  ...range(3, (i) => tile([x + (i - 1) * 1.2, y + 0.5, z], [1.14, 0.94, 0.4])),
  ...range(4, (i) => tile([x + (i - 1.5) * 0.9, y - 0.5, z], [0.84, 0.94, 0.4])),
  tile([x + flip * 1.1, y - 1.2, z], [0.62, 0.62, 0.4], [0, 0, 45 * deg]),
];
const speech: Formation = [
  ...bubble(-1.3, 1.75, 0, -1), ...bubble(1.3, 0.3, 0.42, 1), ...bubble(-1.3, -1.15, 0.84, -1),
  tile([0.95, -1.65, 0.84], [0.84, 0.94, 0.4]),
];

// 25 thin pages turning around one spine.
const bookAt = (time: number): Formation => range(25, (i) => {
  // Now and then a gust lifts the pages, one after the other.
  const s = i / 24, gust = sin(PI * Math.min(1, Math.max(0, ((time % 7) - 1 - (1 - s) * 1.6) / 1.5)));
  const a = (10 + 160 * (s + 0.09 * sin(2 * PI * s)) + gust * 13 * sin(PI * s)) * deg;
  return tile([2.05 * cos(a), 2.05 * sin(a), 0], [3.9, 0.07, 5], [0, 0, a]);
});

const book = bookAt(0);

const stepsAt = (time: number): Formation => range(25, (i) => {
  const col = i % 5, row = Math.floor(i / 5), h = 0.7 * (col + 1) + 0.16 * sin(time * 1.5 - col * 0.9 - row * 0.5) * Math.min(1, time);
  return tile([(col - 2) * 1.25, h / 2, (row - 2) * 0.95], [1.2, h, 0.9]);
});
const steps = stepsAt(0);

/** Programmes that keep moving: seconds to a formation. */
export const moving = { book: bookAt, steps: stepsAt };

/* ---------- Sectors: a closed cube, four tiles per face, one inside ---------- */

const cube: Formation = [
  ...range(24, (i) => {
    const axis = Math.floor(i / 8), side = Math.floor(i / 4) % 2 ? 1 : -1;
    // Each pair of faces closes over the edges of the next, so no corner is left open.
    const [su, sv] = [[1.75, 1.75], [1.42, 1.75], [1.42, 1.42]][axis]!;
    const u = ((i % 2) - 0.5) * su!, v = ((Math.floor(i / 2) % 2) - 0.5) * sv!;
    const at = (a: number, b: number, c: number): Vec3 => (axis === 0 ? [a, b, c] : axis === 1 ? [b, a, c] : [b, c, a]);
    return tile(at(side * 1.58, u, v), at(0.32, su! - 0.04, sv! - 0.04));
  }),
  tile([0, 0, 0], [2, 2, 2]),
];

/* ---------- One pattern per partner type ---------- */

const gear: Formation = [
  ...range(16, (i) => {
    const a = (i / 16) * 2 * PI, r = i % 2 ? 2.3 : 2.62;
    return tile([r * cos(a), r * sin(a), 0], [i % 2 ? 0.75 : 1.4, 0.86, 0.6], [0, 0, a]);
  }),
  ...grid(3, 0, 0, 2.3, 0.6, 0, GAP),
];

const temple: Formation = [
  ...range(5, (i) => tile([0, 3.1 + i * 0.32, 0], [6.4 - i * 1.3, 0.3, 1.6])),
  ...range(15, (i) => tile([((i % 5) - 2) * 1.35, 0.5 + Math.floor(i / 5) * 0.96, 0], [0.66, 0.92, 0.66])),
  ...range(5, (i) => tile([(i - 2) * 1.44, -0.2, 0], [1.4, 0.36, 2])),
];

// Sound leaving a mouth: 1 + 3 + 5 + 7 + 9 = 25.
const voice: Formation = range(5, (r) =>
  range(2 * r + 1, (k) => {
    const n = 2 * r + 1, a = n === 1 ? 0 : (-46 + (92 * k) / (n - 1)) * deg, R = r * 1.25;
    return tile([R * cos(a), R * sin(a), 0], [0.72, r ? Math.max(0.5, (R * 92 * deg) / (n - 1) - 0.14) : 0.9, 0.5], [0, 0, a]);
  }),
).flat();

const shelf: Formation = [
  ...range(24, (i) => {
    const h = [2.5, 3.1, 2.8, 3.4, 2.6, 3][(i * 5 + Math.floor(i / 6)) % 6]!;
    return tile([(i - 11.5) * 0.3, h / 2, 0], [0.26, h, 1.9]);
  }),
  tile([0, -0.16, 0], [7.8, 0.28, 2.3]),
];

// Work stands on training: 9 tiles on 16.
const plinth: Formation = [
  ...grid(4, 0, 0, 4, 0.9, 0, GAP), ...grid(3, 0, 0, 3, 0.9, 0, GAP),
].map((t, i) => tile([t.position[0], i < 16 ? 0 : 0.95, -t.position[1]], [t.scale[0], t.scale[2], t.scale[1]]));

export const formations = {
  logo, hero, equation, legs, square, ajar: ajar(55), open: ajar(108), gateway, plane, bridge, speech, book, steps, cube, gear, temple, voice, shelf, plinth,
} satisfies Record<string, Formation>;

/** How the mark is turned in the hero, in degrees. Shared by the still and the 3D scene. */
export const HERO_POSE = { yaw: -26, pitch: 16 };
