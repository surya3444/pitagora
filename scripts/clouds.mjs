// node scripts/clouds.mjs : a strip of drifting cloud that repeats sideways, for the flight.
import sharp from "sharp";

const W = 1600, H = 640, grid = new Map();
const rnd = (x, y, k) => { const id = `${x},${y},${k}`; if (!grid.has(id)) { const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; grid.set(id, s - Math.floor(s)); } return grid.get(id); };
const noise = (u, v, n, k) => {
  const x = u * n, y = v * n * (H / W), i = Math.floor(x), j = Math.floor(y), e = (t) => t * t * t * (t * (t * 6 - 15) + 10), a = e(x - i), b = e(y - j);
  const at = (di, dj) => rnd((i + di) % n, j + dj, k);
  return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b;
};
const data = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const u = x / W, v = y / H;
  let sum = 0, light = 0, gain = 0.5;
  for (let o = 0, n = 5; o < 6; o++, n *= 2, gain *= 0.52) { sum += gain * noise(u, v, n, o); light += gain * noise(u, Math.max(0, v - 0.035), n, o); }
  const body = Math.sin(Math.PI * v) ** 0.8, a = Math.min(1, Math.max(0, (sum * (0.55 + 0.5 * body) - 0.47) * 4.2)), lit = Math.min(1, 0.9 + (sum - light) * 1.6);
  data.set([255 * Math.min(1, lit), 255 * Math.min(1, lit + 0.012), 255 * Math.min(1, lit + 0.03), 255 * a * Math.min(1, body * 2)], (y * W + x) * 4);
}
const { size } = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 60, alphaQuality: 70 }).toFile("public/photos/cloud.webp");
console.log(`cloud.webp ${Math.round(size / 1024)} KB`);
