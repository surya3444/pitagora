import { Euler, Quaternion, Vector3 } from "three";
import type { Formation, Vec3 } from "@/formations";
import { COUNT } from "./tiles";

const RAD = Math.PI / 180;
const { abs, cos, min, max, PI, sin } = Math;
export const clamp = (t: number) => min(1, max(0, t));
export const smooth = (t: number) => { const c = clamp(t); return c * c * (3 - 2 * c); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Everything the renderer needs for one frame, in CSS pixels around the screen centre. */
export type World = {
  p: Float32Array; q: Float32Array; s: Float32Array; tone: Float32Array;
  /** Shape (two vec4 per tile, see `loft`), colour, and the detail drawn on it. */
  form: Float32Array; paint: Float32Array; kind: Float32Array;
  /** How much of its piece of a photograph a tile shows. */
  photo: Float32Array;
  up: Vector3; ground: Vector3;
  /** The point on the page the lens is centred on, and the colour of the light. */
  eye: Vector3; tint: Vector3;
  /** Shadow strength, edge size, logo corner pull, solidity, lens in degrees, green flood. */
  shade: number; bevel: number; pull: number; body: number; fov: number; flood: number; unit: number;
  /** 1 when shadows end at the edge of the photo the tiles are in. */
  fence: number;
};
export const createWorld = (): World => ({
  p: new Float32Array(COUNT * 3), q: new Float32Array(COUNT * 4), s: new Float32Array(COUNT * 3), tone: new Float32Array(COUNT),
  form: new Float32Array(COUNT * 8), paint: new Float32Array(COUNT * 4), kind: new Float32Array(COUNT), photo: new Float32Array(COUNT),
  up: new Vector3(0, 0, 1), ground: new Vector3(), eye: new Vector3(), tint: new Vector3(1, 1, 1), shade: 0, bevel: 0, pull: 0, body: 0, fov: 2, flood: 0, unit: 1, fence: 0,
});

export type Pose = {
  /** Pixels per tile, and where the formation's origin is on screen. */
  unit: number; x: number; y: number; z?: number;
  yaw?: number; pitch?: number; roll?: number;
  /** Turn around the model's own x axis: how a plane leans. */
  bank?: number;
  /** 0 is the flat logo, 1 the full model. */
  depth?: number;
  /** Stretches z only. */
  stretch?: number;
  shift?: Vec3;
  /** Extra height per tile, in tiles. */
  lift?: (i: number) => number;
  tone?: (i: number) => number;
  plane?: "wall" | "floor";
  /** Level of the wall or floor in tiles. Found from the tiles when absent. */
  base?: number;
  shade?: number; fov?: number; flood?: number;
  eye?: readonly [number, number]; tint?: Vec3; fence?: number;
  /** 1 when the tiles carry the photo of the gallery; their edges are then sharp. */
  photo?: number;
};

const WHITE: Vec3 = [1, 1, 1];
const BLOCK = [1, 1, 1, 1, 0, 0, 0, 0];
const pose = new Quaternion(), q = new Quaternion(), r = new Quaternion(), e = new Euler(), v = new Vector3(), axis = new Vector3();

/** Places a formation on the page. */
export function compose(out: World, tiles: Formation, o: Pose): World {
  const { unit, x, y, z = 0, depth = 1, stretch = 1, shift = [0, 0, 0] } = o;
  const zs = unit * stretch * depth;
  pose.setFromEuler(e.set((o.pitch ?? 0) * RAD, (o.yaw ?? 0) * RAD, (o.roll ?? 0) * RAD));
  if (o.bank) pose.multiply(r.setFromAxisAngle(axis.set(1, 0, 0), o.bank * RAD));
  out.up.set(0, o.plane === "floor" ? 1 : 0, o.plane === "floor" ? 0 : 1).applyQuaternion(pose);
  let low = Infinity;
  for (let i = 0; i < COUNT; i++) {
    const t = tiles[i]!;
    v.set((t.position[0] + shift[0]) * unit, (t.position[1] + shift[1]) * unit, (t.position[2] + shift[2] + (o.lift?.(i) ?? 0)) * zs).applyQuaternion(pose);
    q.setFromEuler(e.set(...t.rotation)).premultiply(pose);
    const sx = t.scale[0] * unit, sy = t.scale[1] * unit, sz = t.scale[2] * zs;
    if (o.base === undefined) {
      const reach = (ax: number, ay: number, az: number, size: number) => abs(axis.set(ax, ay, az).applyQuaternion(q).dot(out.up)) * size;
      low = min(low, v.dot(out.up) - (reach(1, 0, 0, sx) + reach(0, 1, 0, sy) + reach(0, 0, 1, sz)) / 2);
    }
    out.p.set([v.x + x, v.y + y, v.z + z], i * 3);
    out.q.set([q.x, q.y, q.z, q.w], i * 4);
    out.s.set([sx, sy, sz], i * 3);
    out.tone[i] = o.tone?.(i) ?? 0;
    out.form.set(t.form ?? BLOCK, i * 8);
    if (t.paint) out.paint.set(t.paint, i * 4); else out.paint[i * 4 + 3] = 0;
    out.kind[i] = t.kind ?? 0;
  }
  out.ground.copy(out.up).multiplyScalar(o.base === undefined ? low : o.base * unit).add(v.set(x, y, z));
  out.shade = o.plane ? (o.shade ?? 1) * min(1, depth * 1.5) : 0;
  out.photo.fill(o.photo ?? 0);
  out.bevel = o.photo ? 0 : 0.045 * unit * depth;
  out.pull = unit * max(0, 1 - depth * 4);
  out.body = depth;
  out.fov = o.fov ?? 2;
  out.flood = o.flood ?? 0;
  out.fence = o.fence ?? 0;
  out.eye.set(o.eye?.[0] ?? 0, o.eye?.[1] ?? 0, 0);
  out.tint.set(...(o.tint ?? WHITE));
  out.unit = unit;
  return out;
}

export type Flight = {
  /** When each tile leaves, 0 to 1, and how much of the time one tile needs. */
  delay: (i: number) => number; span: number;
  /** Height of the arc towards the viewer, in tiles. */
  arc: number;
  spin?: boolean;
  /** How much smaller a tile gets halfway, so a crowd in the air stays airy. */
  shrink?: number;
};
/** A fixed scatter, the same on every visit. */
const scatter = Array.from({ length: COUNT }, (_, i) => (i * 7 + 3) % COUNT / (COUNT - 1));
export const loose: Flight = { delay: (i) => scatter[i]!, span: 0.55, arc: 1.6, spin: true, shrink: 0.45 };

/** Flies every tile from one placed formation to another. Runs the same backwards. */
export function fly(out: World, a: World, b: World, t: number, how: Flight): World {
  const unit = lerp(a.unit, b.unit, t);
  for (let i = 0; i < COUNT; i++) {
    const u = clamp((t - how.delay(i) * (1 - how.span)) / how.span);
    const go = smooth(u) + 0.3 * sin(PI * u) * u * u; // slightly past the mark, then settle
    const j = i * 3, k = i * 4;
    const small = 1 - (how.shrink ?? 0) * sin(PI * u);
    for (let c = 0; c < 3; c++) {
      out.p[j + c] = lerp(a.p[j + c]!, b.p[j + c]!, go);
      out.s[j + c] = max(0.01, lerp(a.s[j + c]!, b.s[j + c]!, smooth(u)) * small);
    }
    out.p[j + 2]! += sin(PI * u) * how.arc * (0.6 + scatter[i]! * 0.8) * unit;
    q.fromArray(a.q, k).slerp(r.fromArray(b.q, k), clamp(go));
    if (how.spin && u > 0 && u < 1) {
      axis.set(i % 2 ? 1 : 0.3, i % 2 ? 0.3 : 1, 0).normalize();
      q.premultiply(r.setFromAxisAngle(axis, smooth(u) * 2 * PI * (i % 3 ? 1 : -1)));
    }
    q.toArray(out.q, k);
    out.tone[i] = lerp(a.tone[i]!, b.tone[i]!, smooth(u));
    for (let c = i * 8; c < i * 8 + 8; c++) out.form[c] = lerp(a.form[c]!, b.form[c]!, smooth(u));
    // A colour fades in or out; it never travels through an unset one.
    const tinted = a.paint[k + 3]! > 0 ? a : b;
    for (let c = 0; c < 3; c++) out.paint[k + c] = a.paint[k + 3]! > 0 && b.paint[k + 3]! > 0 ? lerp(a.paint[k + c]!, b.paint[k + c]!, smooth((u - 0.5) * 2)) : tinted.paint[k + c]!;
    out.paint[k + 3] = lerp(a.paint[k + 3]!, b.paint[k + 3]!, smooth(u));
    out.photo[i] = lerp(a.photo[i]!, b.photo[i]!, smooth((u - 0.3) / 0.6));
    out.kind[i] = (b.paint[k + 3]! > 0 && u > 0.5 ? b : tinted).kind[i]!;
  }
  out.up.copy(a.up).lerp(b.up, smooth(t)).normalize();
  out.ground.copy(a.ground).lerp(b.ground, smooth(t));
  out.eye.copy(a.eye).lerp(b.eye, t);
  out.tint.copy(a.tint).lerp(b.tint, t);
  out.shade = lerp(a.shade, b.shade, t) * (1 - 0.7 * sin(PI * t));
  for (const key of ["bevel", "pull", "body", "fov", "flood", "fence"] as const) out[key] = lerp(a[key], b[key], t);
  out.unit = unit;
  return out;
}

export function copyWorld(out: World, a: World) {
  out.p.set(a.p); out.q.set(a.q); out.s.set(a.s); out.tone.set(a.tone);
  out.form.set(a.form); out.paint.set(a.paint); out.kind.set(a.kind); out.photo.set(a.photo);
  out.up.copy(a.up); out.ground.copy(a.ground); out.eye.copy(a.eye); out.tint.copy(a.tint);
  const { shade, bevel, pull, body, fov, flood, unit, fence } = a;
  return Object.assign(out, { shade, bevel, pull, body, fov, flood, unit, fence });
}
