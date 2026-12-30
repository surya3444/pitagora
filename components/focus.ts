import type { Sector } from "@/formations/sectors";

/** The part of each sector photo that stays in view on narrow screens: 0 to 1 from the left and the top. */
export const FOCUS: Record<Sector, readonly [number, number]> = {
  construction: [0.52, 0.4], healthcare: [0.54, 0.45], engineering: [0.45, 0.5], hospitality: [0.5, 0.45], textile: [0.62, 0.55],
  agriculture: [0.25, 0.6], automotive: [0.62, 0.4], solar: [0.5, 0.5], welding: [0.62, 0.35], electrical: [0.62, 0.45],
  elderly: [0.5, 0.5], childcare: [0.5, 0.55], housekeeper: [0.5, 0.4], domestic: [0.55, 0.5],
};
