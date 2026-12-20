// Two interleaved, inclined spiral arms, painted once at build-art time.
// Coordinates here are decorative. Paper positions are laid out in the page.
const sharp = require('sharp');
const { join } = require('node:path');
const { exp, sin, cos, log, floor, ceil, abs, PI } = Math;
const width = 3200,
  height = 1220;
const light = new Float32Array(width * height);
const dust = new Float32Array(width * height);
let seed = 52933;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const gaussian = () => (random() + random() + random() + random() - 2) * 1.73;

// Gaussian brush, cutoff beyond three radii.
function dab(x, y, radius, strength, surface = light) {
  const c = -1 / (radius * radius),
    d = 3 * radius;
  const endX = Math.min(width, ceil(x + d)),
    endY = Math.min(height, ceil(y + d));
  for (let j = Math.max(0, floor(y - d)); j < endY; j++) {
    const offset = j * width,
      dy = (j - y) ** 2;
    for (let i = Math.max(0, floor(x - d)); i < endX; i++)
      surface[offset + i] += strength * exp(((i - x) ** 2 + dy) * c);
  }
}
function position(t, arm, strand, jitter = 0) {
  const phi = 2.42 * log(0.87 + 3.03 * t) + arm * PI + 0.39 * strand * (1.2 - t);
  const r = 0.012 + 0.545 * t + jitter;
  const x = 2350 * r * cos(phi),
    y = 1220 * ((0.43 + 0.05 * strand) * r * sin(phi) + 0.028 * strand * t);
  return [width / 2 + 0.943 * x + 0.333 * y, height / 2 - 0.333 * x + 0.943 * y];
}

for (let arm = 0; arm < 2; arm++) {
  // Taper the ends of individual strands and vary their pitch and width.
  for (let i = 0; i < 152; i++) {
    const start = random() ** 2 * 0.81,
      span = 0.13 + random() * 0.97;
    const strand = gaussian() * 0.61,
      radius = 0.52 + random() ** 2 * 1.15;
    const power = (0.003 + 0.043 * random() ** 3) / radius;
    for (let k = 0; k < 2800; k++) {
      const f = k / 2800,
        t = start + f * span;
      const [x, y] = position(t, arm, strand, 0.0017 * sin(8 * f + strand));
      dab(x, y, radius, power * span * sin(PI * f));
    }
  }
  for (let k = 0; k < 65000; k++) {
    const t = random() ** 1.08,
      a = gaussian() * (0.28 + random() * 0.58);
    const [x, y] = position(t, arm, a, gaussian() * (0.002 + 0.023 * random()));
    const spread = random() ** 3 * 80;
    const u = x + gaussian() * spread,
      v = y + gaussian() * spread;
    if (k % 12 === 0) dab(u, v, 7 + random() ** 2 * 34, 0.0047 * (1.18 - t), dust);
    dab(u, v, 0.32 + random() ** 3 * 0.83, 0.023 + 0.36 * random() ** 4);
  }
}
for (let k = 0; k < 11200; k++)
  dab(random() * width, random() * height, 0.39 + random() ** 4 * 1.12, 0.036 + 0.28 * random() ** 3);

// The same engraved plate in silver on ink and in blue on paper.
async function render(night) {
  const rgb = new Uint8ClampedArray(width * height * 3);
  const base = night ? [12, 19, 29] : [252, 252, 251];
  const haze = night ? [45, 89, 138] : [-67, -45, -28];
  const grain = night ? [231, 241, 255] : [-184, -141, -105];
  for (let i = 0; i < light.length; i++) {
    const x = (i % width) - width / 2,
      y = floor(i / width) - height / 2;
    const u = 0.943 * x - 0.333 * y,
      v = 0.333 * x + 0.943 * y;
    const fade = Math.min(1, (width / 2 - abs(x)) / 360, (height / 2 - abs(y)) / 155);
    const halo =
      0.29 * exp(-((u / 874) ** 2 + (v / 234) ** 2)) + 0.22 * exp(-((u / 275) ** 2 + (v / 104) ** 2));
    const fog = 1 - exp(-halo - 1.05 * dust[i]);
    const glint = 1 - exp(-1.15 * light[i]);
    for (let k = 0; k < 3; k++) rgb[i * 3 + k] = base[k] + fade * (haze[k] * fog + grain[k] * glint);
  }
  await sharp(Buffer.from(rgb.buffer), { raw: { width, height, channels: 3 } })
    .webp({ quality: 94, effort: 5 })
    .toFile(join(__dirname, '../public/assets/sky' + (night ? '-night' : '') + '.webp'));
}
Promise.all([render(false), render(true)]).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
