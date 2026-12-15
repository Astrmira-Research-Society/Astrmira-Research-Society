import { onMotionAllowed, playback } from './playback';
type Point = [number, number];
const { sqrt, exp, hypot, cos, sin, abs, min, max, floor, PI } = Math,
  TAU = 2 * PI;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const bell = (v: number) => exp(-v * v);
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const compact = matchMedia('(max-width:760px)');
const chart = document.querySelector<HTMLCanvasElement>('.atlas canvas')!;
const ct = chart.getContext('2d')!;

function glimmer(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  opacity: number,
  color: string,
) {
  c.save();
  c.translate(x, y);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.75);
  g.addColorStop(0, color);
  g.addColorStop(0.18, color + '5b');
  g.addColorStop(0.5, color + '14');
  g.addColorStop(1, color + '00');
  c.globalAlpha = 0.63 * clamp(opacity);
  c.fillStyle = g;
  c.fillRect(-2 * r, -2 * r, 4 * r, 4 * r);
  c.rotate(0.066);
  c.fillStyle = color;
  c.globalAlpha = clamp(opacity);
  c.beginPath();
  for (let i = 0; i < 4; i++) {
    c.moveTo(0, 0);
    c.lineTo(-r * 0.165, 0);
    c.quadraticCurveTo(-r * 0.041, -r * 0.075, 0, -r * (i % 2 ? 0.8 : 1.22));
    c.quadraticCurveTo(r * 0.041, -r * 0.09, r * 0.165, 0);
    c.closePath();
    c.rotate(PI / 2);
  }
  c.fill();
  c.beginPath();
  c.arc(0, 0, r * 0.118, 0, TAU);
  c.fill();
  c.restore();
}

// The following inverse map places moving ink on the curved paper, including the fold.
const pitch = 0.87,
  roll = 0.188,
  C = cos(roll),
  S = sin(roll),
  fall = sqrt(1 - pitch * pitch);
function profile(u: number) {
  const a = abs(u),
    k = a / 700;
  return 42 * (1 - exp(-a / 56)) + 22 * sin(PI * k) - 31 * k * k + 6 * sin(k * TAU) * (u < 0 ? 1 : -1);
}
const arcMaps = [-1, 1].map((side) => {
  const lengths = new Float32Array(2801);
  for (let j = 1; j <= 2800; j++)
    lengths[j] = lengths[j - 1] + hypot(0.25, profile(side * j * 0.25) - profile(side * (j - 1) * 0.25));
  const inverse = new Float32Array(2801),
    z = new Float32Array(2801);
  let k = 1;
  for (let j = 0; j <= 2800; j++) {
    const x = j * 0.25;
    while (k < 2800 && lengths[k] < x) k++;
    inverse[j] = side * 0.25 * (k - 1 + (x - lengths[k - 1]) / (lengths[k] - lengths[k - 1]));
    z[j] = profile(inverse[j]) * fall;
  }
  return { inverse, z };
});
function project(x: number, y: number, out: Point = [0, 0]): Point {
  const s = abs(x) * 4,
    i = floor(s),
    r = s - i,
    chart = arcMaps[+(x > 0)];
  const a = mix(chart.inverse[i], chart.inverse[i + 1], r);
  const b = y * pitch - mix(chart.z[i], chart.z[i + 1], r);
  out[0] = 753 + a * C + b * S;
  out[1] = 260 - a * S + b * C;
  return out;
}
const polar = (x: number, y: number, r: number, a: number) => project(x + r * cos(a), y + r * sin(a));
const axis = project(314, 86),
  origin = project(-343, -37);
const bez = (a: number, b: number, c: number, d: number, t: number) =>
  a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t * t * t;
const goldTrack: Point[] = [];
for (let j = 0; j <= 1100; j++) {
  const t = j / 1100;
  if (t < 0.25) {
    const f = t / 0.25;
    goldTrack.push(project(bez(-652, -531, -459, -343, f), bez(-240, -272, -94, -37, f)));
  } else if (t < 0.73) {
    const f = (t - 0.25) / 0.48;
    goldTrack.push(project(bez(-343, -135, 74, 314, f), bez(-37, 65, 180, 86, f)));
  } else {
    const f = (t - 0.73) / 0.27;
    goldTrack.push(
      project(mix(mix(314, 476, f), mix(476, 652, f), f), mix(mix(86, 22, f), mix(22, -103, f), f)),
    );
  }
}
const skyLines = [
  [
    [98, -116],
    [118, -59],
    [202, -45],
    [257, -102],
    [333, -84],
    [408, -172],
  ],
  [
    [52, 186],
    [125, 151],
    [216, 162],
    [204, 213],
    [274, 250],
    [355, 205],
    [438, 261],
  ],
  [
    [431, -90],
    [451, -6],
    [553, 37],
    [576, 103],
    [636, 73],
  ],
  [
    [431, -90],
    [522, -48],
    [553, 37],
  ],
  [
    [433, 173],
    [505, 140],
    [515, 219],
    [572, 259],
    [615, 218],
  ],
  [
    [49, 32],
    [115, 42],
    [200, 8],
    [202, -45],
  ],
  [
    [106, -196],
    [229, -231],
    [262, -157],
    [323, -197],
    [390, -213],
  ],
].map((line) => line.map(([x, y]) => project(x, y)));
const marks = [
  [98, -116],
  [333, -84],
  [576, 103],
  [125, 151],
  [515, 219],
  [405, 55],
  [355, 205],
  [288, 150],
].map(([x, y]) => project(x, y));
const divisions = 276;
const basis = Array.from({ length: divisions + 1 }, (_, i) => {
  const a = (i * TAU) / divisions;
  return [cos(a), sin(a), cos(2 * a), sin(2 * a), cos(6 * a), sin(6 * a)];
});
function disk(x: number, y: number, r: number, col: string, a: number) {
  ct.globalAlpha = clamp(a);
  ct.fillStyle = col;
  ct.beginPath();
  ct.arc(x, y, r, 0, TAU);
  ct.fill();
}
function curve(pts: Point[], col: string, a: number, weight: number) {
  if (a < 0.002 || pts.length < 2) return;
  ct.beginPath();
  ct.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ct.lineTo(pts[i][0], pts[i][1]);
  ct.strokeStyle = col;
  ct.lineWidth = weight;
  ct.globalAlpha = clamp(a);
  ct.stroke();
}
function circum(
  x: number,
  y: number,
  r: number,
  start: number,
  end: number,
  alpha: number,
  col: string,
  weight: number,
) {
  const count = 64,
    points = [];
  for (let i = 0; i <= count; i++) points.push(polar(x, y, r, mix(start, end, i / count)));
  curve(points, col, alpha, weight);
}
// All curves reuse the same scratch points, including the highlighted arc.
const line = Array.from({ length: divisions + 1 }, (): Point => [0, 0]);
let strokeStart = -2.9,
  seconds = 0;
function paintChart(t: number, night: boolean) {
  seconds = t;
  const blue = night ? '#a6c7e2' : '#254760',
    gold = night ? '#ffdfa0' : '#945518',
    ice = night ? '#fffae3' : '#fffbdd';
  ct.clearRect(0, 0, 1600, 520);
  ct.lineCap = 'round';
  ct.lineJoin = 'round';
  const local = seconds - strokeStart;
  const beat = local % 14;
  const pathAt = (beat - 1.5) / 6.5,
    atRight = 1.5 + 0.73 * 6.5;
  const impact = bell((beat - atRight - 0.1) / 0.58);
  const passing = bell((beat - 3.12) / 0.65);
  const phase = t * 0.268;
  const narrow = compact.matches;
  const tabs = narrow ? 20 : 32;
  for (let j = 0; j < tabs; j++) {
    const p = (j * TAU) / tabs;
    const a = cos(p + phase),
      b = sin(p + phase),
      c = cos(phase * 0.81 - p),
      d = sin(phase * 0.81 - p);
    const A = 53 + 4 * sin(0.39 * t),
      B = 10 + 1.7 * sin(0.46 * t);
    for (let i = 0; i <= divisions; i++) {
      const [ux, uy, c2, s2, c6, s6] = basis[i];
      const r = 128 + A * (c2 * a - s2 * b) + B * (c6 * c - s6 * d);
      project(-343 + r * ux, -37 + r * uy, line[i]);
    }
    curve(line, blue, night ? 0.67 : 0.69, narrow ? 1.8 : 1.14);
    if (j === 6) {
      const g = (t * 0.119 + 0.18) % 1;
      const first = floor(divisions * g);
      const tail = Array.from({ length: 98 }, (_, k) => line[(first - k + divisions) % divisions]);
      curve(tail, gold, 0.72, 1.6);
      curve(tail.slice(0, 37), gold, 0.88, 2.05);
      disk(...line[first], 3.6, gold, 0.96);
      if (night) glimmer(ct, ...line[first], 7, 0.85, ice);
    }
  }
  circum(-343, -37, 214, phase - 0.81, phase + 0.09, 0.82, gold, 1.42);
  disk(...polar(-343, -37, 214, phase + 0.09), 2.7, gold, 1);
  if (pathAt >= 0 && pathAt <= 1.22) {
    const end = floor(pathAt * 1100);
    const p = goldTrack[min(end, 1100)];
    for (let q = 0; q < 32; q++) {
      const i = end - q * 7;
      if (i < 1 || i > 1100) continue;
      const seg = goldTrack.slice(max(0, i - 7), i + 1),
        light = (1 - q / 32) ** 1.45;
      if (night) curve(seg, gold, light * 0.074, 9);
      curve(seg, night ? '#fff5d1' : '#b46f28', light * 0.94, night ? 2.9 : 3.2);
    }
    if (end <= 1100) {
      const g = smooth(end / 58) * smooth((1100 - end) / 56);
      disk(...p, 4.4, gold, g);
      glimmer(ct, ...p, 10 + 4 * passing, g, ice);
    }
  }
  if (passing > 0.001) glimmer(ct, ...origin, 18, passing, ice);
  const angle = -0.165 * t;
  for (let i = 0; i < 2; i++) {
    const p = angle + i * PI;
    circum(314, 86, 118, p, p + 0.81, 0.74, gold, 1.65);
    disk(...polar(314, 86, 118, p), 2.8, gold, 0.98);
  }
  const follow = beat - atRight;
  if (follow > 0 && follow < 4) {
    const prog = smooth(follow / 4);
    circum(314, 86, 39 + 90 * prog, 0, TAU, 0.54 * (1 - prog) ** 2, gold, 1.4);
  }
  for (let j = 0; j < skyLines.length; j++) {
    const stars = skyLines[j];
    for (let i = 0; i < stars.length; i++) {
      const coord = stars[i],
        d = hypot(axis[0] - coord[0], axis[1] - coord[1]);
      const bright = bell((follow - 0.012 * d) / 0.94);
      if (bright < 0.01) continue;
      if (i) curve([stars[i - 1], coord], night ? '#c4def6' : '#335673', 0.79 * bright, 1.78);
      disk(...coord, 3.7, gold, bright);
      if (night) glimmer(ct, ...coord, 6, bright, ice);
    }
  }
  for (let i = 0; i < marks.length; i++) {
    const f = 0.5 + 0.5 * sin(0.93 * t + i * 4.35);
    if (night) glimmer(ct, ...marks[i], 6 + 4 * f, 0.16 + 0.45 * f, ice);
    else disk(...marks[i], 2.65, gold, 0.09 + 0.6 * f);
  }
  glimmer(
    ct,
    ...axis,
    night ? 24 + 17 * impact : 14 + 14 * impact,
    (night ? 0.68 : 0.42) + impact * 0.55,
    ice,
  );
  ct.globalAlpha = 1;
}
function alignChart() {
  const box = chart.getBoundingClientRect();
  const px = max(box.width / 1600, box.height / 520) * Math.min(2, window.devicePixelRatio || 1);
  const scale = min(2, max(0.5, px < 0.85 ? 2 * px : px));
  chart.width = Math.round(1600 * scale);
  chart.height = Math.round(520 * scale);
  ct.setTransform(chart.width / 1600, 0, 0, chart.height / 520, 0, 0);
}
onMotionAllowed(() => {
  const plate = chart.parentElement!;
  if (!ct) {
    plate.classList.add('static');
    return;
  }
  const trace = plate.querySelector('button')!;
  trace.addEventListener('click', () => {
    strokeStart = seconds - 1.52;
  });
  new ResizeObserver(alignChart).observe(plate);
  alignChart();
  playback(chart, paintChart);
});
