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
} satisfies Record<string, Look>;

/** Sector scenes: the view, the moment used for the still, the level of the ground, and pale tiles. */
export const sectorViews: Record<Sector, View & { still: number; base: number }> = {
  construction: { yaw: -24, pitch: 13, shadow: "floor", still: 7.95, base: -3.02 },
  healthcare: { yaw: -26, pitch: 12, shadow: "wall", still: 0.14, base: -0.6, pale: (i) => i >= 20 },
  engineering: { yaw: -26, pitch: 16, shadow: "wall", still: 0.2, base: -0.72 },
  hospitality: { yaw: -20, pitch: 20, shadow: "floor", still: 2.6, base: -2.51 },
  textile: { yaw: -28, pitch: 24, shadow: "wall", still: 0.4, base: -1.1 },
  agriculture: { yaw: -26, pitch: 17, shadow: "floor", still: 5, base: -3.11 },
  automotive: { yaw: -32, pitch: 13, shadow: "floor", still: 3.6, base: -2.84, pale: (i) => i >= 18 },
  solar: { yaw: -24, pitch: 12, shadow: "floor", still: 1.2, base: -3.08, pale: (i) => i === 24 },
  welding: { yaw: -24, pitch: 18, shadow: "floor", still: 3.7, base: -2.8, pale: (i) => i >= 15 || i === 5 },
  electrical: { yaw: -14, pitch: 10, shadow: "wall", still: 3, base: -2.2, pale: (i) => i >= 12 },
  elderly: { yaw: -34, pitch: 13, shadow: "floor", still: 0.4, base: -3.1, pale: (i) => i >= 23 },
  childcare: { yaw: -18, pitch: 13, shadow: "floor", still: 2.2, base: -2.95, pale: (i) => i >= 18 },
  housekeeper: { yaw: -38, pitch: 26, shadow: "floor", still: 1.7, base: -2.42, pale: (i) => i >= 22 },
  domestic: { yaw: -24, pitch: 13, shadow: "floor", still: 1.4, base: -2.76, pale: (i) => i >= 17 },
};
export const sectorStill = (name: Sector) => sectors[name](sectorViews[name].still);
