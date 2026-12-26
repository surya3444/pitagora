// Draws a formation as a static SVG: used for the page before 3D loads, and when it can't.
import type { Formation, Tile, Vec3 } from "./index.ts";

export type View = {
  yaw?: number;
  pitch?: number;
  /** Eye distance for perspective. Orthographic when absent. */
  eye?: number;
  shadow?: "floor" | "wall";
  /** Draw only these tiles. */
  only?: (index: number) => boolean;
  /** Draw these tiles in a deeper green. */
  deep?: (index: number) => boolean;
  /** Draw these tiles in a paler green. */
  pale?: (index: number) => boolean;
  /** Base colour of a face turned to the viewer. */
  face?: string;
  /** White light behind everything: half-size and depth of the opening. */
  daylight?: readonly [half: number, z: number];
  /** Fixed drawing size in tile units, so several stills can share one scale. */
  frame?: number;
  /** With `frame`: keep the formation's own origin in the middle. */
  centred?: boolean;
};

type P2 = [number, number];
const { sin, cos } = Math;
const rad = Math.PI / 180;
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const unit = (v: Vec3): Vec3 => v.map((c) => c / Math.hypot(...v)) as unknown as Vec3;

const rx = ([x, y, z]: Vec3, a: number): Vec3 => [x, y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)];
const ry = ([x, y, z]: Vec3, a: number): Vec3 => [x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a)];
const rz = ([x, y, z]: Vec3, a: number): Vec3 => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z];

const CORNERS: Vec3[] = [
  [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5],
  [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
];
const FACES = [[0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2], [4, 0, 3, 7], [3, 2, 6, 7], [4, 5, 1, 0]];
const NORMALS: Vec3[] = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];

export const LIGHT = unit([-0.45, 0.85, 0.6]);

const mix = (from: string, to: string, t: number) =>
  "#" + [1, 3, 5].map((i) => {
    const a = parseInt(from.slice(i, i + 2), 16), b = parseInt(to.slice(i, i + 2), 16);
    return Math.round(a + (b - a) * t).toString(16).padStart(2, "0");
  }).join("");

/** A face turned straight to the viewer keeps the exact base colour. */
const shade = (n: Vec3, base: string) => {
  const d = dot(n, LIGHT) - LIGHT[2];
  return d >= 0 ? mix(base, "#ffffff", Math.min(0.32, d)) : mix(base, "#26500f", Math.min(0.8, -d * 0.75));
};

const hull = (pts: P2[]): P2[] => {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: P2[]) => {
    const out: P2[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const a = out[out.length - 2]!, b = out[out.length - 1]!;
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(s), ...half(s.reverse())];
};

export function renderSvg(formation: Formation, view: View = {}) {
  const { yaw = 0, pitch = 0, eye, shadow, only, deep, pale, face = "#6CAF46", daylight, frame, centred } = view;
  const spin = (v: Vec3) => rx(ry(v, yaw * rad), pitch * rad);
  const project = (v: Vec3): P2 => {
    const f = eye ? eye / (eye - v[2]) : 1;
    return [v[0] * f, -v[1] * f];
  };
  const turn = (t: Tile, v: Vec3) => rx(ry(rz(v, t.rotation[2]), t.rotation[1]), t.rotation[0]);

  const boxes = formation.flatMap((t, i) => {
    if (only && !only(i)) return [];
    const world = CORNERS.map((c): Vec3 => {
      const p = turn(t, [c[0] * t.scale[0], c[1] * t.scale[1], c[2] * t.scale[2]]);
      return [p[0] + t.position[0], p[1] + t.position[1], p[2] + t.position[2]];
    });
    const pts = world.map(spin);
    const normals = NORMALS.map((n) => spin(turn(t, n)));
    const flat = pts.map(project);
    const visible = FACES.map((f, k) => {
      const at = pts[f[0]!]!;
      return dot(normals[k]!, eye ? sub([0, 0, eye], at) : [0, 0, 1]) > 1e-6;
    });
    const xs = flat.map((p) => p[0]), ys = flat.map((p) => p[1]);
    return [{
      world, pts, normals, flat, visible,
      base: deep?.(i) ? mix(face, "#26500f", 0.24) : pale?.(i) ? mix(face, "#ffffff", 0.62) : face,
      box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as const,
      depth: spin(t.position)[2],
    }];
  });
  type Box = (typeof boxes)[number];

  // A face plane that puts b on the eye's side of a means a cannot cover b. When that holds
  // both ways neither covers the other, and the order does not matter.
  const outside = (a: Box, b: Box, facing: boolean) =>
    FACES.some((f, k) => a.visible[k] === facing && b.pts.every((p) => dot(a.normals[k]!, sub(p, a.pts[f[0]!]!)) > -1e-4));
  const overlap = (a: Box, b: Box) =>
    a.box[0] < b.box[2] && b.box[0] < a.box[2] && a.box[1] < b.box[3] && b.box[1] < a.box[3];
  const behind = (a: Box, b: Box) => outside(a, b, true) || outside(b, a, false);
  const before = (a: Box, b: Box) => overlap(a, b) && behind(a, b) && !behind(b, a);

  const left = [...boxes].sort((a, b) => a.depth - b.depth);
  const ordered: Box[] = [];
  while (left.length) {
    const next = left.findIndex((b) => left.every((a) => a === b || !before(a, b)));
    ordered.push(...left.splice(Math.max(next, 0), 1));
  }

  const n = (v: number) => +v.toFixed(3);
  const path = (pts: P2[]) => "M" + pts.map((p) => `${n(p[0])} ${n(p[1])}`).join("L") + "Z";
  const bounds = boxes.map((b) => b.box as readonly number[]);
  let out = "";

  if (shadow) {
    const axis = shadow === "floor" ? 1 : 2;
    const plane = Math.min(...boxes.flatMap((b) => b.world.map((p) => p[axis])));
    const d = boxes.map((b) => {
      const cast = hull(b.world.map((p) => {
        const k = ((p[axis] - plane) / LIGHT[axis]) * 0.8;
        return project(spin([p[0] - LIGHT[0] * k, p[1] - LIGHT[1] * k, p[2] - LIGHT[2] * k]));
      }));
      const xs = cast.map((p) => p[0]), ys = cast.map((p) => p[1]);
      bounds.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
      return path(cast);
    }).join("");
    out += `<path fill="#1a2814" fill-opacity=".11" stroke="none" d="${d}"/>`;
  }

  if (daylight) {
    const [r, z] = daylight;
    out += `<path fill="#fff" d="${path([[-r, -r], [r, -r], [r, r], [-r, r]].map(([x, y]) => project(spin([x!, y!, z]))))}"/>`;
  }

  for (const b of ordered)
    FACES.forEach((f, k) => {
      if (!b.visible[k]) return;
      const c = shade(b.normals[k]!, b.base);
      out += `<path fill="${c}" stroke="${c}" d="${path(f.map((i) => b.flat[i]!))}"/>`;
    });

  const pad = 0.04;
  let x = Math.min(...bounds.map((b) => b[0]!)) - pad, y = Math.min(...bounds.map((b) => b[1]!)) - pad;
  let w = Math.max(...bounds.map((b) => b[2]!)) + pad - x, h = Math.max(...bounds.map((b) => b[3]!)) + pad - y;
  if (frame) {
    const bs = boxes.map((b) => b.box);
    x = centred ? -frame / 2 : (Math.min(...bs.map((b) => b[0])) + Math.max(...bs.map((b) => b[2]))) / 2 - frame / 2;
    y = centred ? -frame / 2 : (Math.min(...bs.map((b) => b[1])) + Math.max(...bs.map((b) => b[3]))) / 2 - frame / 2;
    w = h = frame;
  }
  return {
    /** Tiles across the drawing, and where the formation's origin falls in it (0 to 1). */
    across: w,
    origin: [-x / w, -y / h] as const,
    width: Math.round(w * 100),
    height: Math.round(h * 100),
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(x)} ${n(y)} ${n(w)} ${n(h)}" stroke-width=".012" stroke-linejoin="round">${out}</svg>`,
  };
}
