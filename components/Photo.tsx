/** A photograph in two sizes. Sources and licences in reference/photos.md. They set a mood and show nobody from Pitagora, so no alt text. */
export function Photo({ name, across, size = [1500, 1000, 750], className = "photo", style, sector }: { name: string; across: string; size?: readonly [number, number, number]; className?: string; style?: React.CSSProperties; sector?: string }) {
  const [width, height, small] = size;
  return (
    <img
      src={`/photos/${name}-${width}.avif`} srcSet={`/photos/${name}-${small}.avif ${small}w, /photos/${name}-${width}.avif ${width}w`} sizes={across}
      width={width} height={height} alt="" loading="lazy" decoding="async" className={className} style={style} data-sector={sector}
    />
  );
}
