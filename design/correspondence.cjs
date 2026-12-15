// A letter on a chart, seen from above. Coordinates are in a 1600 × 520 crop.
const sharp = require('sharp');
const fs = require('node:fs');
const { join } = require('node:path');
const { PI, sin, cos } = Math;
const A = fs
  .readFileSync(join(__dirname, 'astrmira-society-avatar-full.svg'), 'utf8')
  .match(/<path [^>]*d="([^"]+)"/)[1];
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const circle = (r, stroke, w = 1, a = 1) =>
  `<circle r="${r}" fill="none" stroke="${stroke}" stroke-width="${w}" opacity="${a}"/>`;
const star = (x, y, r, fill) =>
  `<path transform="translate(${x},${y}) scale(${r})" fill="${fill}" d="M0 -1 Q.03 -.16 .12 -.12 L.45 -.42 L.17 -.05 L1 0 Q.13 .04 .12 .12 L.43 .43 L.05 .17 L0 1 Q-.04 .14 -.12 .12 L-.44 .44 L-.15 .05 L-1 0 Q-.17 -.03 -.12 -.12 L-.43 -.43 L-.05 -.17Z"/>`;
function stream(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
function gradient(id, colors, vertical = false) {
  return `<linearGradient id="${id}" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${colors
    .split(' ')
    .map((c, i, all) => '<stop offset="' + i / (all.length - 1) + '" stop-color="#' + c + '"/>')
    .join('')}</linearGradient>`;
}
function ring(count, r, major, ink) {
  return seq(
    count,
    (i) =>
      `<path transform="rotate(${(i * 360) / count})" d="M0 ${r}v${i % major ? 3 : 9}" stroke="${ink}" stroke-width="${i % major ? 0.72 : 1.1}"/>`,
  );
}
function scene(night) {
  const ink = night ? '#98afc3' : '#526f84';
  const light = night ? '#96aec5' : '#ffffff';
  const shade = night ? '#040c18' : '#445666';
  const rand = stream(5312);
  const drops = seq(
    4,
    (i) =>
      `<filter id="blur${i}" x="-40%" y="-60%" width="200%" height="240%"><feGaussianBlur stdDeviation="${[1.2, 3.5, 9, 22][i]}"/></filter>`,
  );
  const flap = 'M-526 -300H526L64 79Q0 129 -64 79Z';
  const folds = 'M-526 300L-86 5Q0 -47 86 5L526 300Z';
  const map = `<g fill="none" stroke="${ink}" opacity=".32">
    ${seq(17, (i) => circle(75 + i * 23, ink, i % 4 ? 0.6 : 1.5, 0.66))}
    ${seq(36, (i) => '<path d="M0 32V-470" stroke-width=".6" opacity=".57" transform="rotate(' + i * 10 + ')"/>')}
    ${ring(360, 351, 10, ink)}${ring(120, 168, 10, ink)}
    <ellipse rx="390" ry="199" transform="rotate(24)" stroke-dasharray="6 4"/>
    <path d="M-295 360Q-110 57 343 -118" stroke="${ink}" stroke-width="1.2"/>
    ${seq(18, (i) => '<text fill="' + ink + '" stroke="none" font-family="Georgia,serif" font-size="11" text-anchor="middle" transform="rotate(' + i * 20 + ') translate(0 -371)">' + i * 20 + '°</text>')}
  </g>${seq(114, () => {
    const d = rand() * PI * 2,
      r = Math.sqrt(rand()) * 340;
    return (
      '<circle fill="' +
      ink +
      '" opacity="' +
      (0.25 + 0.47 * rand()) +
      '" cx="' +
      r * cos(d) +
      '" cy="' +
      r * sin(d) +
      '" r="' +
      (0.6 + 2.2 * rand() ** 4) +
      '"/>'
    );
  })}
  <path fill="none" stroke="${ink}" opacity=".64" d="M-240 -30L-208 -124L-92 -158L18 -71L147 -153L210 -45L155 23L77 110L-54 92L-90 177L31 207"/>
  ${[
    [-240, -30],
    [-208, -124],
    [-92, -158],
    [18, -71],
    [147, -153],
    [210, -45],
    [155, 23],
    [77, 110],
    [-54, 92],
    [-90, 177],
    [31, 207],
  ]
    .map(([x, y], i) => star(x, y, i % 3 ? 7 : 13, ink))
    .join('')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="3200" height="1040" viewBox="0 0 1600 520">
  <defs>
    ${drops}
    ${gradient('stock', night ? '192430 202d3d 192634 14202d' : 'e6e9e9 e3e7ea e4e7e9 e9ecec')}
    ${gradient('side', night ? '2e3d4d 222f3e 1b2837' : 'f7f8f7 eceeed e1e5e7', true)}
    ${gradient('leaf', night ? '1c2939 263545 1e2a39' : 'edf0f2 f2f3f2 e7e9e9', true)}
    ${gradient('fold', night ? '354555 2b3b4b 243343 202e3d' : 'fdfdfc f9faf8 f5f6f4 eeefef', true)}
    <clipPath id="cut"><path d="${flap}"/></clipPath>
  </defs>
  <rect width="1600" height="520" fill="url(#stock)"/>
  <g transform="translate(45 350) rotate(-13)" opacity=".77">${map}</g>
  <g transform="translate(1552 112) rotate(64) scale(1.2)" opacity=".76">${map}</g>
  <g transform="translate(777 223) rotate(-9)">
    <rect x="-517" y="-276" width="1055" height="600" fill="${shade}" opacity=".26" filter="url(#blur3)"/>
    <rect x="-524" y="-295" width="1054" height="602" fill="${shade}" opacity=".27" filter="url(#blur1)"/>
    <rect x="-526" y="-300" width="1052" height="600" rx="3" fill="url(#side)" stroke="${light}" stroke-opacity=".39" stroke-width="1.3"/>
    <path d="${folds}" stroke="${shade}" stroke-opacity=".43" stroke-width="3.2" filter="url(#blur0)"/>
    <path d="${folds}" fill="url(#leaf)" stroke="${light}" stroke-opacity=".48" stroke-width="1.4"/>
    <path d="${flap}" transform="translate(3 12)" fill="${shade}" opacity=".26" filter="url(#blur2)"/>
    <path d="${flap}" transform="translate(0 3.5)" fill="${shade}" opacity=".32" filter="url(#blur0)"/>
    <path d="${flap}" fill="url(#fold)" stroke="${light}" stroke-opacity=".57" stroke-width="1.6"/>
    <g clip-path="url(#cut)">
      <g opacity=".46">
        <g transform="translate(0 82)">
          ${circle(146, ink, 1, 0.56)}${circle(152, ink, 0.8, 0.52)}
        </g>
        ${[244, 261, 265, 356, 401].map((r, i) => circle(r, ink, i === 1 ? 1.35 : 0.9, 0.58)).join('')}
        ${ring(240, 249, 10, ink)}
        <path d="M-430 -202C-142 -274 100 -16 444 -190" fill="none" stroke="${ink}" stroke-width="1.25"/>
        ${[
          [-280, -184, 9],
          [-116, -143, 15],
          [89, -108, 10],
          [255, -124, 13],
          [17, -221, 8],
        ]
          .map((v) => star(...v, ink))
          .join('')}
      </g>
      <path d="${flap}" transform="translate(0 -18)" fill="none" stroke="${ink}" stroke-width="1.2" opacity=".34"/>
    </g>
  </g>
</svg>`;
}

// The die leaves a flat impression. Excess wax forms a soft, uneven lip outside it.
const clamp = (t) => Math.max(0, Math.min(1, t));
const bell = (t) => Math.exp(-t * t);
function edge(x, y) {
  const a = Math.atan2(y, x);
  return (
    68 + 2.4 * sin(2 * a + 0.2) + 2 * cos(3 * a + 1.4) + 1.4 * sin(5 * a + 1.9) +
    0.78 * cos(8 * a - 1) + 0.7 * sin(13 * a) + 0.32 * cos(22 * a + 1) + 0.17 * sin(29 * a)
  );
}
async function seal(data, width, night) {
  const scale = width / 1600;
  const side = 216 * scale;
  const center = side / 2;
  // Seal the overlap, a little above the tip of the flap.
  const start = 3 * ((304 * scale - center) * width + 790 * scale - center);
  const wax = night ? [54, 70, 87] : [195, 202, 205];
  const monogram = night ? [121, 148, 173] : [132, 157, 177];
  const die = `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="-108 -108 216 216">
    <path transform="rotate(-4) scale(.072) translate(-630 -670)" fill-rule="evenodd" d="${A}"/>
  </svg>`;
  const mark = await sharp(Buffer.from(die))
    .blur(0.69 * scale)
    .extractChannel('alpha')
    .raw()
    .toBuffer();
  const height = new Float32Array(side * side);
  for (let i = 0; i < height.length; i++) {
    const x = ((i % side) - center) / scale;
    const y = (Math.floor(i / side) - center) / scale;
    const r = Math.hypot(x, y);
    const lip = edge(x, y);
    const t = clamp((r - 53) / (lip - 53));
    const roll = Math.sqrt(4 * t * (1 - t));
    const rim = 2.4 * clamp((r - 52.4) / 2.8) + 2.65 * roll - 4.9 * t ** 5.5;
    const border = 0.67 * bell((r - 46) / 0.84) - bell((r - 51) / 1.8);
    height[i] = 5 + rim + border + (3.1 * mark[i]) / 255;
  }

  // Tint the raised face, leaving the bevel to catch the same light as the surrounding wax.
  for (let i = side; i < height.length - side; i++) {
    const x = ((i % side) - center) / scale;
    const y = (Math.floor(i / side) - center) / scale;
    const r = Math.hypot(x, y);
    if (r > 100) continue;
    const coverage = clamp((edge(x, y) - r) * scale + 0.5);
    const contact = clamp((edge(x, y - 3) - Math.hypot(x, y - 3) + 4) / 8);
    const shadow = clamp((edge(x - 4, y - 9) - Math.hypot(x - 4, y - 9) + 16) / 32);
    const dx = (height[i + 1] - height[i - 1]) * scale * 0.5;
    const dy = (height[i + side] - height[i - side]) * scale * 0.5;
    const light = (0.45 * dx + 0.72 * dy + 0.53) / Math.hypot(dx, dy, 1);
    const glow = Math.max(0, (0.26 * dx + 0.41 * dy + 0.87) / Math.hypot(dx, dy, 1));
    const shade =
      (light - 0.53) * (night ? 46 : 53) - 0.05 * x - 0.09 * y - 12 * bell((r - 51) / 3.4) +
      21 * glow ** 30;
    const tint = (mark[i] / 255) ** 1.5;
    const p = start + 3 * (Math.floor(i / side) * width + (i % side));
    for (let c = 0; c < 3; c++) {
      const paper = data[p + c] * (1 - 0.31 * contact - 0.13 * shadow ** 2);
      const base = wax[c] + (monogram[c] - wax[c]) * tint;
      const pigment = Math.max(0, Math.min(255, base + shade));
      data[p + c] = Math.round(paper + (pigment - paper) * coverage);
    }
  }
}

async function write(night) {
  const { data, info } = await sharp(Buffer.from(scene(night)))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  await seal(data, info.width, night);
  const random = stream(19351);
  // Short fibres share a little of their luminance with the adjacent pixel.
  let last = 0;
  for (let i = 0; i < data.length; i += 3) {
    const grain = (random() + random() - 1) * 7;
    const level = grain + 0.48 * last;
    for (let ch = 0; ch < 3; ch++)
      data[i + ch] = Math.max(0, Math.min(255, Math.round(data[i + ch] + level)));
    last = grain;
  }
  await sharp(data, { raw: info })
    .resize(2400)
    .webp({ quality: 92, effort: 5 })
    .toFile(join(__dirname, '../public/assets', night ? 'letter-night.webp' : 'letter.webp'));
}
(async () => {
  await write(false);
  await write(true);
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
