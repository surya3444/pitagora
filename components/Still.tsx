import { stills, type StillName } from "@/formations/stills";

/**
 * A drawing of the tiles. Always decorative: the text beside it says the same thing.
 * A `scene` also tells the 3D scene where to draw the same formation.
 */
export function Still({ name, className, eager, scene, sector }: { name: StillName; className?: string; eager?: boolean; scene?: string; sector?: string }) {
  const { width, height, across, origin } = stills[name];
  return <img src={`/stills/${name}.svg`} width={width} height={height} alt="" className={`h-auto ${className ?? ""}`} loading={eager ? "eager" : "lazy"} decoding="async" data-sector={sector} {...(scene && { "data-scene": scene, "data-slot": JSON.stringify({ across, origin }) })} />;
}
