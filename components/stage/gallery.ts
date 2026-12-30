import { LinearMipmapLinearFilter, Texture, type Vector2, type Vector4 } from "three";
import { range, tile, type Formation } from "@/formations";
import type { Sector } from "@/formations/sectors";
import { FOCUS } from "../focus";
import { clamp, smooth } from "./world";

const { exp, hypot, max, min, PI, sin } = Math;
type Picture = { name: Sector; map: Texture; depth: Texture; seen: number };
export type Box = { left: number; top: number; width: number; height: number };

const TURN = 0.95, SPREAD = 0.09, ALL = TURN + SPREAD * 7.2; // seconds
const KEEP = 4; // photos kept on the graphics card
const RATIO = 1.5; // every photo is 3:2

const load = async (url: string) => {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${answer.status} ${url}`);
  const texture = new Texture(await createImageBitmap(await answer.blob()));
  texture.flipY = false;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
};

/**
 * Photographs carried by the 25 tiles: five rows of five. The front of the tiles shows one photo.
 * A choice puts the next one on their back, and they turn over in a wave.
 */
export function createGallery() {
  const pictures = new Map<Sector, Promise<Picture | undefined>>();
  let goal: Sector = "construction", front: Picture | undefined, back: Picture | undefined, waiting: Sector | undefined;
  let age = 0, open = 0, large = false, from: readonly [number, number] = [-1, 2], gone = false;
  const touch = { x: 2, y: 2, on: 0 };

  const drop = (p: Promise<Picture | undefined>) => void p.then((x) => { x?.map.dispose(); x?.depth.dispose(); });
  const want = (name: Sector) => {
    let p = pictures.get(name);
    if (p) pictures.delete(name); // moves to the end: the last ones used stay
    else p = Promise.all([load(`/photos/${name}-${large ? 2880 : 1440}.avif`), load(`/photos/${name}-depth.webp`)])
      .then(([map, depth]) => ({ name, map, depth, seen: 0 }), () => void pictures.delete(name)); // offline, or no AVIF: the page shows its own photo
    pictures.set(name, p);
    for (const [other, q] of pictures) {
      if (pictures.size <= KEEP) break;
      if (other === name || other === goal || other === front?.name || other === back?.name) continue;
      pictures.delete(other);
      drop(q);
    }
    return p;
  };
  const call = () => {
    const name = goal;
    if (waiting === name) return;
    waiting = name;
    void want(name).then((p) => {
      if (waiting === name) waiting = undefined;
      if (gone || name !== goal) return;
      if (!p) { front = back = undefined; failed = name; return; }
      p.seen = 0;
      if (front) { back = p; age = 0; } else front = p;
    });
  };
  let failed: Sector | undefined;

  return {
    want,
    /** `start` is the place on the page the wave comes from. */
    choose(name: Sector, box: Box, start?: { x: number; y: number }) {
      goal = name;
      failed = undefined;
      if (start) from = [clamp((start.x - box.left) / box.width) * 5 - 0.5, clamp((start.y - box.top) / box.height) * 5 - 0.5];
    },
    /** Moves everything on; true while something changes by itself. */
    tick(dt: number, box: Box, sharp: number, pointer: { x: number; y: number; inside: boolean }) {
      large = max(box.width, box.height * RATIO) * sharp > 1500;
      if (!back && front?.name !== goal && failed !== goal) call();
      if (front) front.seen += dt;
      if (back) {
        back.seen += dt;
        age += dt * (goal === back.name ? 1 : 2.4); // somebody is in a hurry
        if (age >= ALL) { front = back; back = undefined; age = 0; }
      }
      const to = front ? 1 : 0, opening = open !== to;
      open = to ? min(1, open + dt / 0.5) : 0;
      const x = ((pointer.x - box.left) / box.width) * 5 - 0.5, y = ((pointer.y - box.top) / box.height) * 5 - 0.5, over = pointer.inside && x > -0.5 && x < 4.5 && y > -0.5 && y < 4.5;
      const k = 1 - exp(-dt * 7);
      if (over) { touch.x += (x - touch.x) * k; touch.y += (y - touch.y) * k; }
      touch.on += ((over ? 1 : 0) - touch.on) * k;
      return !!back || opening || touch.on > 0.002;
    },
    get open() { return open; },
    /** The tiles, one wide each. `clock` is the ambient time: now and then a breath goes over them. */
    formation(box: Box, clock: number): Formation {
      const tall = (box.height / box.width), grow = max(0.001, smooth(open));
      return range(25, (i) => {
        const c = i % 5, r = Math.floor(i / 5), u = back ? smooth((age - hypot(c - from[0], r - from[1]) * SPREAD) / TURN) : 0;
        const dx = c - touch.x, dy = r - touch.y, near = touch.on * exp(-(dx * dx + dy * dy) / 1.5);
        const breath = exp(-(((clock % 9) - 5 - (c + r) * 0.17) ** 2) * 5) * min(1, clock / 9);
        return tile([c - 2, (2 - r) * tall, 0.62 * sin(PI * u) + 0.02 * near + 0.02 * breath], [grow, tall * grow, 0.045], [dy * 0.05 * near, u * PI + dx * 0.05 * near + 0.06 * breath, 0]);
      });
    },
    /** Hands the photos to the material. `lean` moves the near parts against the far ones. */
    dress(tile: Record<string, { value: unknown }>, box: Box, lean: readonly [number, number]) {
      const aspect = box.width / box.height;
      const crop = (into: Vector4, p: Picture) => {
        const zoom = 0.96 - 0.05 * (1 - exp(-p.seen / 7)), w = min(1, aspect / RATIO) * zoom, h = min(1, RATIO / aspect) * zoom, [x, y] = FOCUS[p.name];
        into.set((1 - w) * x, (1 - h) * y, w, h);
      };
      (tile.lean!.value as Vector2).set(...lean);
      for (const [side, p] of [["A", front], ["B", back]] as const) {
        if (!p) continue;
        tile[`photo${side}`]!.value = p.map;
        tile[`depth${side}`]!.value = p.depth;
        crop(tile[`crop${side}`]!.value as Vector4, p);
      }
    },
    dispose() { gone = true; for (const p of pictures.values()) drop(p); pictures.clear(); },
  };
}
