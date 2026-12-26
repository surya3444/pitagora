const sizes = {
  sky: [2200, 1473, 1000], milan: [2200, 1032, 1000], construction: [1400, 933, 700], engineering: [1400, 980, 700], agriculture: [1400, 1049, 700],
  teachers: [960, 640, 700], materials: [960, 640, 700], corporate: [960, 641, 700], healthcare: [960, 613, 700], hospitality: [960, 563, 700], textile: [960, 640, 700],
} as const;
export type PhotoName = keyof typeof sizes;

/** Stock photographs, all CC0: sources in reference/photos.md. They set a mood and show nobody from Pitagora, so no alt text. */
export function Photo({ name, across, className }: { name: PhotoName; across: string; className?: string }) {
  const [width, height, small] = sizes[name];
  return (
    <img
      src={`/photos/${name}-${width}.avif`} srcSet={`/photos/${name}-${small}.avif ${small}w, /photos/${name}-${width}.avif ${width}w`} sizes={across}
      width={width} height={height} alt="" loading="lazy" decoding="async" className={`photo ${className ?? ""}`}
    />
  );
}
