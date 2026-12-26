// How each formation is looked at. Shared by the SVG stills and the 3D scene.
import { formations as f, HERO_POSE, type Formation } from "./index.ts";
import { sectors, type Sector } from "./sectors.ts";
import type { View } from "./svg.ts";

export const lavoro = (i: number) => i >= 16;
/** Tiles across the frame every sector is drawn in. */
export const SECTOR_FRAME = 10.6;

type Look = View & { of: Formation };
const at = (of: Formation, view: View): Look => ({ of, ...view });

export const views = {
  hero: at(f.hero, { ...HERO_POSE, shadow: "wall" }),
  plane: at(f.plane, { yaw: -34, pitch: 34 }),
  bridge: at(f.bridge, { yaw: -24, pitch: 16, shadow: "floor" }),
  speech: at(f.speech, { yaw: -24, pitch: 14, shadow: "wall" }),
  book: at(f.book, { yaw: -28, pitch: 32, shadow: "floor" }),
  steps: at(f.steps, { yaw: -34, pitch: 24, shadow: "floor" }),
  gear: at(f.gear, { yaw: -22, pitch: 16, shadow: "wall" }),
  temple: at(f.temple, { yaw: -26, pitch: 14, shadow: "floor" }),
  voice: at(f.voice, { yaw: -22, pitch: 16, shadow: "wall" }),
  shelf: at(f.shelf, { yaw: -28, pitch: 18, shadow: "floor" }),
  plinth: at(f.plinth, { yaw: -34, pitch: 28, shadow: "floor", deep: lavoro }),
} satisfies Record<string, Look>;

/** Sector scenes: the view, the moment used for the still, the level of the ground, and pale tiles. */
export const sectorViews: Record<Sector, View & { still: number; base: number }> = {
  construction: { yaw: -24, pitch: 13, shadow: "floor", still: 7.95, base: -3.02 },
  healthcare: { yaw: -26, pitch: 12, shadow: "wall", still: 0.14, base: -0.6, pale: (i) => i >= 20 },
  engineering: { yaw: -26, pitch: 16, shadow: "wall", still: 0.2, base: -0.72 },
  hospitality: { yaw: -20, pitch: 20, shadow: "floor", still: 2.6, base: -2.51 },
  textile: { yaw: -28, pitch: 24, shadow: "wall", still: 0.4, base: -1.1 },
  agriculture: { yaw: -26, pitch: 17, shadow: "floor", still: 5, base: -3.11 },
};
export const cubeView: View = { yaw: -38, pitch: 26, shadow: "floor" };
export const sectorStill = (name: Sector) => sectors[name](sectorViews[name].still);
