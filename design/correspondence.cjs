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
  const ink = night ? '#b6cbda' : '#244660';
  const foil = night ? '#e4bf80' : '#ab8050';
  const light = night ? '#a9c5de' : '#fff';
  const rand = stream(5312);
  const drops = seq(
    4,
    (i) =>
      `<filter id="blur${i}" x="-40%" y="-60%" width="200%" height="240%"><feGaussianBlur stdDeviation="${[2, 5, 11, 23][i]}"/></filter>`,
  );
  const flap = 'M-526 -300H526L64 79Q0 129 -64 79Z';
  const folds = 'M-526 300L-86 5Q0 -47 86 5L526 300Z';
  const edge =
    seq(190, (i) => {
      const a = (i * 2 * PI) / 190,
        r = 83 + 2.5 * sin(3 * a) + 1.45 * cos(7 * a) + 1.3 * sin(15 * a) + rand() * 1.5;
      return (i ? 'L' : 'M') + (cos(a) * r).toFixed(2) + ' ' + (sin(a) * r).toFixed(2);
    }) + 'Z';
  const map = `<g fill="none" stroke="${ink}" opacity=".42">
    ${seq(17, (i) => circle(75 + i * 23, ink, i % 4 ? 0.6 : 1.5, 0.66))}
    ${seq(36, (i) => '<path d="M0 32V-470" stroke-width=".6" opacity=".57" transform="rotate(' + i * 10 + ')"/>')}
    ${ring(360, 351, 10, ink)}${ring(120, 168, 10, ink)}
    <ellipse rx="390" ry="199" transform="rotate(24)" stroke-dasharray="6 4"/>
    <path d="M-295 360Q-110 57 343 -118" stroke="${foil}" stroke-width="2"/>
    ${seq(18, (i) => '<text fill="' + ink + '" stroke="none" font-family="Georgia,serif" font-size="11" text-anchor="middle" transform="rotate(' + i * 20 + ') translate(0 -371)">' + i * 20 + '°</text>')}
  </g>${seq(165, () => {
    const d = rand() * PI * 2,
      r = Math.sqrt(rand()) * 340;
    return (
      '<circle fill="' +
      ink +
      '" opacity="' +
      (0.33 + 0.53 * rand()) +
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
    ${gradient('stock', night ? '142133 25364b 192a41 132236' : 'dbd9d1 e7e5de eceae4 dddcd6')}
    ${gradient('side', night ? '334862 22354b 17263c' : 'faf8f4 e9e6de dad6cc', true)}
    ${gradient('leaf', night ? '1a2a40 293c53 1c2c43' : 'ebe8e1 e8e5df d6d3cb', true)}
    ${gradient('fold', night ? '344960 2c4058 203248 16273d' : 'faf9f4 f3f1eb ece9e2 e1ddd5', true)}
    ${gradient('seam', night ? 'a5bed4 516885 3c5369' : 'ffffff e6e0d5 f7f5f0')}
    ${gradient('silver', '434b52 8b9292 fffcf1 989d9d 575d61 848a90 343741 1a222c 8a9294 dedfd3 484f52')}
    ${gradient('barrel', '10151c 252d3a 667381 313c49 202b3a 1b2433 111927 080f1a 090f19 1b2129 060a0f')}
    ${gradient('brass', '6e563b d9b57c ffecc2 c2955f 7e5c38 ddbb83 ffe9ba 705334')}
    ${gradient('lip', '8193a2 405972 18304b 102137 091729', true)}
    <radialGradient id="seal" cx=".39" cy=".29" r=".75"><stop stop-color="#475f78"/><stop offset=".55" stop-color="#2b425c"/><stop offset=".9" stop-color="#192d47"/><stop offset="1" stop-color="#102035"/></radialGradient>
    <linearGradient id="foil" x2=".65" y2="1"><stop stop-color="#b38959"/><stop offset=".45" stop-color="#f5deb2"/><stop offset=".7" stop-color="#d2aa75"/><stop offset="1" stop-color="#987343"/></linearGradient>
    <clipPath id="cut"><path d="${flap}"/></clipPath>
    <radialGradient id="v"><stop offset=".53" stop-color="#0d131e" stop-opacity="0"/><stop offset="1" stop-color="#050c16" stop-opacity="${night ? 0.32 : 0.085}"/></radialGradient>
  </defs>
  <rect width="1600" height="520" fill="url(#stock)"/>
  <g transform="translate(67 324) rotate(-13)">${map}</g>
  <g transform="translate(1532 1) rotate(23)">${map}</g>
  <g transform="translate(777 211) rotate(-9)">
    <rect x="-511" y="-272" width="1055" height="602" fill="#030c18" opacity=".43" filter="url(#blur3)"/>
    <rect x="-525" y="-292" width="1056" height="605" fill="#070c17" opacity=".49" filter="url(#blur1)"/>
    <rect x="-526" y="-300" width="1052" height="600" rx="3" fill="url(#side)" stroke="${light}" stroke-width="1.4"/>
    <path d="${folds}" stroke="#0d1521" stroke-opacity=".55" stroke-width="4" filter="url(#blur0)"/>
    <path d="${folds}" fill="url(#leaf)" stroke="${light}" stroke-opacity=".61" stroke-width="1.2"/>
    <path d="M-501 282H501" stroke="${ink}" stroke-width=".85" opacity=".45"/>
    <path d="M-501 287H501" stroke="${ink}" stroke-width=".7" opacity=".3"/>
    <path d="${flap}" transform="translate(4 13)" stroke="#040e1c" fill="#040e1c" opacity=".4" filter="url(#blur2)"/>
    <path d="${flap}" transform="translate(1 5)" stroke="#040e1c" fill="#040e1c" opacity=".56" filter="url(#blur0)"/>
    <path d="${flap}" fill="url(#fold)" stroke="url(#seam)" stroke-width="2"/>
    <g clip-path="url(#cut)">
      <g opacity=".75" transform="translate(0 41)">
        ${[149, 155, 263, 282, 286, 378, 421, 428].map((r, i) => circle(r, i % 3 ? ink : foil, i % 3 ? 0.72 : 1.7, 0.57)).join('')}
        ${ring(240, 268, 10, ink)}
        ${seq(14, (i) => '<path transform="rotate(' + (i - 7) * 10 + ')" d="M0 -133V-415" stroke="' + ink + '" stroke-width=".72" stroke-opacity=".24" stroke-dasharray="3 5"/>')}
        <path d="M-430 -240C-142 -312 100 -45 444 -229" fill="none" stroke="${foil}" stroke-width="1.7"/>
        ${[
          [-280, -233, 11],
          [-116, -188, 16],
          [89, -147, 11],
          [255, -162, 13],
          [17, -256, 8],
        ]
          .map((v) => star(...v, foil))
          .join('')}
      </g>
      <path d="${flap}" transform="translate(0 -20)" fill="none" stroke="${foil}" stroke-width="1.8" opacity=".9"/>
      <path d="${flap}" transform="translate(0 -26)" fill="none" stroke="${ink}" opacity=".48"/>
    </g>
    <g transform="translate(0 56) rotate(7)">
      <path d="${edge}" transform="translate(6 13)" filter="url(#blur1)" fill="#07111f" opacity=".6"/>
      <path d="${edge}" transform="translate(0 5)" fill="#0d1728"/>
      <path d="${edge}" fill="url(#lip)" stroke="#121e2c" stroke-width="1"/>
      <circle r="74" fill="url(#seal)" stroke="#566875" stroke-width="1.8"/>
      ${circle(69, '#0d2038', 2)}${circle(66, '#c5d5df', 1, 0.53)}${circle(61, '#d2bc90', 1, 0.91)}${ring(72, 62, 6, '#bda775')}
      <path transform="translate(-54 -58) scale(.085)" fill="url(#foil)" fill-rule="evenodd" d="${A}"/>
    </g>
  </g>
  <g transform="translate(1270 467) rotate(31)">
    <path d="M10 17L-18 -104V-682H44V-96Z" filter="url(#blur2)" opacity=".58" fill="#050b15"/>
    <path d="M0 0Q-12 -27 -26 -45L-15 -87H15L26 -45Q12 -27 0 0" fill="url(#silver)" stroke="#484845"/>
    <path d="M0 0Q-9 -31 -21 -46L-11 -79H11L21 -46Q9 -31 0 0" fill="none" stroke="#d3b27c" stroke-width="2"/>
    <path d="M0 0V-33" stroke="#151c22" stroke-width="1.7"/><circle cy="-33" r="3.2" fill="#171e25"/>
    ${star(0, -55, 11, '#59472f')}
    <path d="M-26 -75Q-20 -132 -31 -209H31Q20 -132 26 -75Z" fill="url(#barrel)"/>
    <rect x="-31" y="-684" width="62" height="489" rx="4" fill="url(#barrel)"/>
    ${[-81, -206, -222].map((y, i) => '<rect x="-32" y="' + y + '" width="64" height="' + (i === 1 ? 15 : 5) + '" rx="2" fill="url(#brass)"/>').join('')}
    <rect x="-31" y="-188" width="62" height="3" fill="url(#silver)"/>
  </g>
  <rect width="1600" height="520" fill="url(#v)"/>
</svg>`;
}
async function write(night) {
  const { data, info } = await sharp(Buffer.from(scene(night)))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const random = stream(19351);
  // Short fibres share a little of their luminance with the adjacent pixel.
  let last = 0;
  for (let i = 0; i < data.length; i += 3) {
    const grain = (random() + random() - 1) * 10;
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
