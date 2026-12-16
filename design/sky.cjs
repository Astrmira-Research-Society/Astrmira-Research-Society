// A faint, fixed wash behind the interactive SVG. Both editions use the same sky.
// Run with node design/sky.cjs. No textures, external assets or runtime canvas.
const sharp = require('sharp');
const { join } = require('node:path');
const { exp, sin, floor, max } = Math;
const scale = 2,
  width = 1000 * scale,
  height = 640 * scale;
let seed = 52933;
const random = () => (seed = (16807 * seed) % 2147483647) / 2147483647;
const grid = Float32Array.from({ length: 256 * 256 }, () => random() - 0.5);
const smooth = (v) => v * v * (3 - 2 * v);
const bell = (v) => exp(-v * v);
function noise(x, y) {
  const i = floor(x),
    j = floor(y),
    a = smooth(x - i),
    b = smooth(y - j);
  const row = (k) =>
    grid[(k & 255) * 256 + (i & 255)] * (1 - a) + grid[(k & 255) * 256 + ((i + 1) & 255)] * a;
  return row(j) * (1 - b) + row(j + 1) * b;
}
function mist(x, y) {
  let sum = 0,
    amp = 1;
  for (let i = 0; i < 7; i++) {
    sum += amp * noise(x, y);
    [x, y] = [1.72 * x + 1.21 * y, -1.21 * x + 1.72 * y];
    amp *= 0.59;
  }
  return sum;
}
const wash = new Float32Array(width * height);
const gold = new Float32Array(wash.length);
function center(x) {
  return 325 - 0.33 * (x - 500) - 44 * sin((x - 500) / 162);
}
for (let j = 0; j < height; j++)
  for (let i = 0; i < width; i++) {
    const x = i / scale,
      y = j / scale,
      at = j * width + i;
    const v = y - center(x);
    const broad = bell(v / 130) * bell((x - 508) / 450);
    if (broad < 0.0001) continue;
    const n = mist(x / 107, y / 68),
      fine = mist(x / 36 + 5, y / 17);
    const d = v + 27 * n + 12 * fine;
    const cloud = bell(d / 50) * max(0, 0.59 + 0.78 * n + 0.36 * fine);
    const rift = bell((d + 5 - 16 * sin(x / 60)) / 10);
    const grain = random() - 0.5;
    wash[at] = max(0, broad * (0.24 + 0.22 * n + cloud * (0.9 - 0.62 * rift) + grain * 0.11));
    gold[at] = bell((x - 506) / 158) * bell((d - 6) / 31) * max(0, 0.38 + n * 0.42 + fine * 0.18);
  }
// Fine granulation is decorative and stays much smaller than a paper marker.
for (let i = 0; i < 18600; i++) {
  const u = random(),
    x = random() * 1000;
  const y = u < 0.32 ? random() * 640 : center(x) + (random() + random() + random() - 1.5) * 131;
  const r = (0.22 + 0.71 * random() ** 5) * scale;
  const light = (0.12 + 1.23 * random() ** 4) * (u < 0.32 ? 0.76 : 1);
  for (let j = floor(y * scale) - 3; j <= y * scale + 3; j++)
    for (let k = floor(x * scale) - 3; k <= x * scale + 3; k++) {
      if (k < 0 || k >= width || j < 0 || j >= height) continue;
      const d2 = ((k - x * scale) ** 2 + (j - y * scale) ** 2) / (r * r);
      wash[j * width + k] += light * exp(-d2);
    }
}
async function render(night) {
  const rgb = new Uint8ClampedArray(width * height * 3);
  const base = night ? [12, 19, 29] : [252, 252, 251];
  const ink = night ? [42, 63, 83] : [-51, -40, -29];
  const tint = night ? [60, 37, 14] : [18, 4, -22];
  for (let i = 0; i < wash.length; i++) {
    for (let k = 0; k < 3; k++) rgb[3 * i + k] = base[k] + ink[k] * wash[i] + tint[k] * gold[i];
  }
  await sharp(Buffer.from(rgb.buffer), { raw: { width, height, channels: 3 } })
    .webp({ quality: 93, effort: 5 })
    .toFile(join(__dirname, '../public/assets/sky' + (night ? '-night' : '') + '.webp'));
}
Promise.all([render(false), render(true)]).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
