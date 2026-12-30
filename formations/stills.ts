import { formations as f, GATE_STEP } from "./index.ts";
import { reliefs } from "./reliefs.ts";
import type { Sector } from "./sectors.ts";
import { renderSvg } from "./svg.ts";
import { lavoro, SECTOR_FRAME, sectorStill, sectorViews, views } from "./views.ts";

const tilt = { yaw: -16, pitch: 12 };
const framed = { frame: SECTOR_FRAME, centred: true };
type Drawing = ReturnType<typeof renderSvg>;
const each = <K extends string, V, P extends string>(o: Record<K, V>, prefix: P, draw: (v: V, k: K) => Drawing) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [prefix + k, draw(v as V, k as K)])) as Record<`${P}${K}`, Drawing>;

export const stills = {
  ...each(views, "", (v) => renderSvg(v.of, v)),
  formazione: renderSvg(f.equation, { ...tilt, only: (i) => !lavoro(i), frame: 4.6, shadow: "wall" }),
  lavoro: renderSvg(f.equation, { ...tilt, only: lavoro, deep: lavoro, frame: 3.6, shadow: "wall" }),
  integrazione: renderSvg(f.square, { ...tilt, deep: lavoro, frame: 5.6, shadow: "wall" }),
  gateway: renderSvg(f.gateway, { eye: 11, face: "#8cc46b", daylight: [2, -3 * GATE_STEP - 2] }),
  cube: renderSvg(f.cube, { yaw: -38, pitch: 26, shadow: "floor", ...framed }),
  ...each(sectorViews, "sector-", (v, name: Sector) => renderSvg(sectorStill(name), { ...v, ...framed })),
  ...reliefs,
};
export type StillName = keyof typeof stills;
