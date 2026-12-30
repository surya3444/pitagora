// One face per sector and profession: shallow reliefs built only from geometric forms.
const { PI, sin, cos } = Math;
const range = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));

/** A raised form: light on the top-left edge, shade on the bottom-right. */
const raise = (d: string) =>
  `<path fill="#3f7a26" transform="translate(1.1 1.1)" d="${d}"/><path fill="#a3d184" transform="translate(-.7 -.7)" d="${d}"/><path fill="#6CAF46" d="${d}"/>`;
const rect = (x: number, y: number, w: number, h: number) => raise(`M${x} ${y}h${w}v${h}h${-w}Z`);

const bricks = range(6, (r) =>
  range(4, (c) => {
    const x0 = Math.max(5, 5 + c * 30 - (r % 2) * 15), x1 = Math.min(95, 5 + (c + 1) * 30 - (r % 2) * 15 - 3);
    return x1 - x0 > 4 ? rect(x0, 6 + r * 15, x1 - x0, 12) : "";
  }).join(""),
).join("");

const cross = [[0, -1], [-1, 0], [1, 0], [0, 1]].map(([x, y]) => rect(39 + x! * 24, 39 + y! * 24, 22, 22)).join("") +
  raise("M39 39h22v22h-22ZM45 45v10h10v-10Z").replaceAll("<path", '<path fill-rule="evenodd"');

const cog = (cx: number, cy: number, r: number, teeth: number, turn = 0) => {
  const pts = range(teeth * 4, (i) => {
    const a = turn + ((i + 0.5) / (teeth * 4)) * 2 * PI, R = i % 4 < 2 ? r : r * 0.8;
    return `${(cx + R * cos(a)).toFixed(1)} ${(cy + R * sin(a)).toFixed(1)}`;
  });
  const q = r * 0.3;
  return raise(`M${pts.join("L")}ZM${cx - q} ${cy}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0Z`)
    .replaceAll("<path", '<path fill-rule="evenodd"');
};
const cogs = cog(38, 40, 31, 12) + cog(74, 75, 19.5, 8, 0.2);

const arches = range(2, (r) => range(3, (c) => {
  const x = 8 + c * 29.5, y = 8 + r * 44;
  return raise(`M${x} ${y + 38}V${y + 12.5}a12.5 12.5 0 0 1 25 0V${y + 38}Z`);
}).join("")).join("");

const weave = range(5, (r) => range(5, (c) => {
  const x = 6 + c * 18, y = 6 + r * 18;
  return (r + c) % 2 ? rect(x - 1.5, y + 3, 19, 10) : rect(x + 3, y - 1.5, 10, 19);
}).join("")).join("");

const furrows = range(7, (i) => {
  const at = (s: number) => [50 + (s - 3.5) * 5, 50 + (s - 3.5) * 13.2] as const;
  const [a0, b0] = at(i + 0.13), [a1, b1] = at(i + 0.87);
  return raise(`M${a0} 30L${a1} 30L${b1} 95L${b0} 95Z`);
}).join("") + rect(5, 6, 90, 7) + rect(5, 17, 90, 7);

const disc = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const pierced = (d: string) => raise(d).replaceAll("<path", '<path fill-rule="evenodd"');
const car = raise("M5 66V50l15-4 14-18h32l15 18 14 5v15Z") + pierced(disc(28, 67, 13) + disc(28, 67, 5)) + pierced(disc(73, 67, 13) + disc(73, 67, 5));
const panels = raise(disc(80, 19, 12)) + range(3, (r) => range(3, (c) => {
  const x = 6 + c * 25 + (2 - r) * 5, y = 34 + r * 20;
  return raise(`M${x + 5} ${y}h22l-5 17h-22Z`);
}).join("")).join("");
const spark = raise(`M${range(16, (i) => { const a = (i / 16) * 2 * PI, R = i % 2 ? 13 : i % 4 ? 26 : 38; return `${(50 + R * cos(a)).toFixed(1)} ${(44 + R * sin(a)).toFixed(1)}`; }).join("L")}Z`) + rect(5, 82, 43, 11) + rect(52, 82, 43, 11);
const bolt = raise("M58 6L20 56h24l-6 38 42-52H54Z");
const care = raise("M39 84C6 58 4 32 21 26c8-3 15 2 18 9 3-7 10-12 18-9 17 6 15 32-18 58Z") + raise("M70 92V38a12 12 0 0 1 24 0v5h-8v-5a4 4 0 0 0-8 0v54Z");
const teddy = raise(disc(23, 25, 14)) + raise(disc(77, 25, 14)) + raise(disc(50, 55, 37)) + raise(disc(50, 69, 15)) + raise(disc(35, 47, 4.5)) + raise(disc(65, 47, 4.5));
const key = pierced(disc(31, 31, 24) + disc(31, 31, 10)) + raise("M53 43L92 82v11H79l-6-6v-8h-8v-8h-8L43 53Z");
const washer = pierced(`M12 6h76v88h-76Z${disc(50, 58, 27)}`) + pierced(disc(50, 58, 23) + disc(50, 58, 13)) + raise(disc(27, 20, 6)) + rect(44, 16, 34, 8);

const face = (body: string) => ({
  across: 100, origin: [0, 0] as const, width: 100, height: 100,
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="#5b9a39" d="M0 0h100v100H0Z"/>${body}</svg>`,
});

export const reliefs = {
  construction: face(bricks), healthcare: face(cross), engineering: face(cogs),
  hospitality: face(arches), textile: face(weave), agriculture: face(furrows),
  automotive: face(car), solar: face(panels), welding: face(spark), electrical: face(bolt), elderly: face(care), childcare: face(teddy), housekeeper: face(key), domestic: face(washer),
};
