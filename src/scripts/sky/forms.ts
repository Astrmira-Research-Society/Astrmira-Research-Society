// Every view uses the same ordering of strands and angular samples so an
// interrupted morph can continue from the exact positions on screen.
export type Vec = [number, number, number];
export type Band = { label: string; titles: string[]; figure?: string; direction?: -1 | 0 | 1 };
export const samples = 288;
export const TAU = Math.PI * 2;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
export const fract = (v: number) => v - Math.floor(v);
const { sin, cos, exp, pow, PI, min, max } = Math;
const ring = (r: number, a: number, z: number): Vec => [r * cos(a), r * sin(a), z];
export function rotate(v: Vec, rx: number, ry: number, rz: number): Vec {
  let [x, y, z] = v;
  const Y = y * cos(rx) - z * sin(rx),
    Z = z * cos(rx) + y * sin(rx);
  const X = x * cos(ry) + Z * sin(ry);
  return [X * cos(rz) - Y * sin(rz), Y * cos(rz) + X * sin(rz), Z * cos(ry) - x * sin(ry)];
}
function rose(a: number, u: number, b = 3) {
  const e = TAU * u,
    m = a * b + e * 0.25;
  const r = 0.66 + 0.22 * cos(m) + 0.065 * cos(2 * a);
  return ring(r, a, 0.37 * sin(m) + 0.4 * (u - 0.5));
}
function torus(a: number, u: number, p: number, q: number, w = 0.22) {
  const b = q * a + TAU * u,
    r = 0.68 + w * cos(b);
  return ring(r, p * a, 0.36 * sin(b));
}
function form(
  code: string,
  a: number,
  u: number,
  harmonic: number,
): Vec {
  const b = TAU * u,
    x = 2 * u - 1,
    s = sin(a),
    c = cos(a);
  switch (code) {
    case 'all': {
      return ring(
        0.67 + 0.29 * cos(a * 3 + 0.74 * x) + 0.21 * x,
        2 * a,
        0.4 * sin(3 * a + 0.74 * x) + 0.13 * sin(b),
      );
    }
    case 'physics': {
      const v = 0.5 + 0.5 * cos(a),
        theta = b + 0.8 * s;
      const r = 0.115 + 0.685 * v;
      return [r * cos(theta), 0.59 * s + 0.1 * sin(theta * 2), r * sin(theta)];
    }
    case 'maths': {
      const t = 3 * a,
        beta = b + 0.55 * sin(t);
      const r = 0.64 + 0.25 * cos(t) + 0.14 * cos(beta);
      return [r * cos(2 * a), r * sin(2 * a), 0.39 * sin(t) + 0.16 * sin(beta)];
    }
    case 'cs': {
      const ang = (a - PI) * 0.78,
        h = ang * 1.32 + b * 0.35;
      const p = (cos(h) + 0.025 * cos(3 * h)) * 0.71;
      const v = (sin(h) + 0.025 * sin(3 * h)) * 0.71;
      const soft = (z: number) => Math.tanh(3.1 * z) / Math.tanh(3.1);
      return [0.86 * soft(p) + 0.09 * x, 0.61 * soft(v) + 0.06 * sin(b), x * 0.79 + 0.05 * sin(a * 6 + b)];
    }
    case 'astro': {
      const t = (u * 2) % 1,
        q = u < 0.5 ? 1 : -1,
        f = (t - 0.5) * 0.96;
      const v = rotate(
        [0.56 * c, 0.27 * s, 0.21 * s],
        f + 0.27 * q,
        0.5 * f - 0.18 * q,
        q * 0.53 + f * 0.86,
      );
      return [v[0] + q * 0.41, v[1] + 0.033 * q, v[2] + 0.07 * sin(f * 6)];
    }
    case 'particle': {
      const radius = 0.52 + 0.32 * x;
      return rotate([radius * c, radius * s, 0.14 * x], 0.75, 0.5 * x, b);
    }
    case 'quantum': {
      const radius = 0.52 + 0.18 * x;
      const side = u < 0.5 ? -1 : 1;
      return rotate([radius * c + 0.32 * side, radius * s, 0.07 * sin(3 * a + b)], side * 0.86, 0.18 * x, -0.22);
    }
    case 'channels':
      return torus(a, u, 2, 3, 0.18);
    case 'learning':
      return [0.86 * (a / PI - 1), 0.39 * sin(a * 1.5 + x) + 0.2 * x, 0.54 * x + 0.17 * cos(2 * a + b)];
    case 'neutrinos':
      return [0.9 * c, 0.47 * s * cos(b), 0.47 * s * sin(b) + 0.16 * cos(2 * a)];
    case 'motion':
      return [0.86 * c, 0.33 * sin(a * 2 + 1.5 * x) + 0.32 * s * x, 0.5 * s + 0.4 * sin(b + 0.7 * c)];
    case 'kinetics': {
      const drift = 0.39 + 0.15 * x;
      const width = 0.16 + 0.09 * x;
      const left = exp(-(((c + drift) / width) ** 2));
      const right = exp(-(((c - drift) / (1.3 * width)) ** 2));
      return [0.88 * c, 0.82 * left + 0.56 * right - 0.31, 0.48 * x + 0.08 * s];
    }
    case 'ising': {
      const angle = 0.265 + ((TAU - 0.53) * a) / TAU,
        shrink = sin(angle * 0.5);
      const r = 0.87 - 0.64 * shrink * shrink * sin(u * PI);
      return ring(r, angle + 0.89 * u * sin(angle), 0.4 * shrink * sin(b) + 0.32 * cos(angle));
    }
    case 'rare': {
      const t = a / PI - 1,
        z = x * 0.66;
      return [
        0.86 * t,
        0.9 * exp(-((t + 0.46 - 0.26 * x) ** 2) / (0.008 + 0.07 * u)) +
          0.68 * exp(-((t - 0.47) ** 2) / 0.076) -
          0.48 +
          0.065 * cos(16 * t + b),
        z,
      ];
    }
    case 'fk': {
      const j = u < 0.5 ? -1 : 1,
        m = (u * 2) % 1,
        v = Math.floor(m * 60),
        theta = m * TAU;
      const t = a / TAU;
      let px = 0,
        py = 0,
        pz = 0;
      for (let l = 0; l < 5; l++) {
        const g = clamp(t * 5 - l),
          angle = (TAU * Math.floor(v / (16 >> l)) * (16 >> l)) / 60 - 0.55;
        px += g * cos(angle) * 0.19;
        py += g * sin(angle) * 0.15;
        pz += g * sin(angle * 3) * 0.1;
      }
      return [px * 0.73 + j * 0.31, py + 0.12 * j, pz + 0.21 * j + 0.016 * cos(theta)];
    }
    case 'geometry': {
      const v = Math.floor((a / TAU) * 3),
        t = fract((a / TAU) * 3),
        q = (TAU * v) / 3 + 0.85 * u;
      return rotate(
        [0.85 * lerp(cos(q), cos(q + TAU / 3), t), 0.85 * lerp(sin(q), sin(q + TAU / 3), t), x * 0.48],
        0.67 * x,
        0.1,
        0.14,
      );
    }
    case 'fourier':
      return [
        0.85 * (a / PI - 1),
        0.42 * cos(3 * a + 2.6 * x) * sin(a / 2) + 0.33 * x,
        0.23 * sin(4 * a + b) + 0.32 * cos(0.5 * a + b),
      ];
    case 'orders':
      return ring(0.59 + 0.25 * cos(5 * a + b), 2 * a + 0.11 * x, 0.39 * sin(5 * a + b));
    case 'recovery': {
      const t = a / PI - 1;
      return [
        0.82 * t,
        0.8 * sin(a / 2) * (2 * pow(a / TAU, 0.1 + 4 * u) - 1),
        0.42 * x + 0.2 * sin(2 * a),
      ];
    }
    case 'graphs': {
      const v = TAU / 7,
        alpha = Math.floor(a / v) * v + 0.7 * x,
        t = fract(a / v);
      return [
        0.85 * lerp(cos(alpha), cos(alpha + 3 * v), t),
        0.85 * lerp(sin(alpha), sin(alpha + 3 * v), t),
        0.42 * x + 0.13 * sin(7 * a),
      ];
    }
    case 'groups':
      return torus(a, u, 3, 4, 0.225);
    case 'symbolic': {
      // Two interleaved readings of a closed orbit, offset by half a period.
      const phase = 5 * a + (u < 0.5 ? 0 : PI);
      const width = 2 * fract(2 * u) - 1;
      return ring(0.65 + 0.15 * cos(phase) + 0.13 * width, a, 0.29 * sin(phase) + 0.1 * width);
    }
    case 'adic': {
      let r = 0,
        v = u;
      for (let j = 0; j < 4; j++) {
        r += (v >= 0.5 ? 2 : 0) / pow(3, j + 1);
        v = fract(v * 2);
      }
      return ring(0.27 + 0.62 * r, a, 0.33 * sin(2 * a + b) + 0.13 * x);
    }
    case 'logic':
      return rose(a, u, 3);
    case 'systems': {
      const y = 0.58 * (Math.floor(u * 7) / 3 - 1);
      return [0.85 * (a / PI - 1), y + 0.13 * sin(3 * a + b), 0.52 * cos(a + b)];
    }
    case 'regret': {
      const q = PI / 2,
        l = Math.floor(a / q) * q + 1.72 * u,
        t = fract(a / q);
      return [0.85 * lerp(cos(l), cos(l + q), t), 0.85 * lerp(sin(l), sin(l + q), t), 0.52 * x];
    }
    case 'quant': {
      const q = (t: number) => Math.tanh(9 * sin(t));
      return [0.8 * (a / PI - 1), 0.19 * q(4 * a + b * 0.25) + 0.36 * (a / PI - 1) + x * 0.23, 0.65 * x];
    }
    case 'correspondence': {
      const j = u < 0.5 ? 1 : -1,
        m = (u * 2) % 1;
      return [
        0.83 * (a / PI - 1),
        j * (0.16 + 0.16 * cos(2 * a) + 0.27 * m),
        j * 0.28 * sin(2 * a + 0.5) + 0.46 * (m - 0.5),
      ];
    }
    case 'lenses':
      return rotate(
        [0.88 * c, 0.22 * s + 0.2 * cos(b), 0.37 * sin(b)],
        0.1,
        b * 0.27 + 0.42,
        b * 0.38 - 1.32,
      );
  }
  return rose(a, u, harmonic);
}
const orientations: Record<string, Vec> = {
  all: [0.45, -0.11, 0.52],
  physics: [0.31, 0.18, -0.51],
  maths: [0.31, -0.12, -0.31],
  cs: [-0.45, 0.57, 0.15],
  astro: [0.11, 0.22, 0.29],
  particle: [0.2, -0.18, 0.21],
  neutrinos: [0.46, 0.52, -0.27],
  motion: [0.15, -0.08, -0.15],
  ising: [0.19, -0.41, 0.67],
  rare: [0.61, -0.44, -0.1],
  fk: [-0.2, 0.17, 0.21],
  geometry: [0.46, -0.11, 0.3],
  fourier: [0.32, -0.19, 0.09],
  orders: [0.4, -0.32, 0.17],
  recovery: [0.41, -0.45, 0.18],
  graphs: [0.12, 0.54, -0.2],
  groups: [-0.6, 0.26, 0.54],
  symbolic: [0.48, -0.24, 0.17],
  adic: [0.56, -0.45, 0.37],
  logic: [0.74, 0.21, -0.29],
  systems: [0.53, -0.39, -0.1],
  regret: [0.56, -0.22, 0.22],
  quant: [0.43, -0.5, 0.34],
  correspondence: [0.33, -0.35, 0.22],
  lenses: [0.5, -0.52, -0.2],
};

function surface(code: string) {
  const seed = Array.from(code).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0);
  const turn = orientations[code] ?? [0.46, 0.24, (seed % 41) / 30];
  const harmonic = 2 + (seed % 4);
  return (angle: number, u: number) => rotate(form(code, angle, u, harmonic), ...turn);
}

export function sculpt(code: string, bands: Band[], count: number) {
  const point = surface(code);
  const xyz = new Float32Array(count * samples * 3);
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  // In the overview each paper supplies one strand. At closer scales
  // successors inherit that same resolution, in proportion to their size.
  const total = bands.reduce((n, b) => n + b.titles.length, 0);
  const rows: { group: number; title: string }[] = [];
  let start = 0;
  const ranges = bands.map((band, group) => {
    const first = rows.length,
      end = start + band.titles.length;
    const last = Math.round((count * end) / total);
    for (let row = first; row < last; row++) {
      const u = (row + 0.5) / count,
        offset = (row - first + 0.5) / (last - first);
      rows.push({ group, title: band.titles[Math.floor(offset * band.titles.length)] });
      for (let i = 0; i < samples; i++) {
        const v = point((TAU * i) / (samples - 1), u);
        for (let k = 0; k < 3; k++) {
          xyz[3 * (row * samples + i) + k] = v[k];
          lo[k] = min(lo[k], v[k]);
          hi[k] = max(hi[k], v[k]);
        }
      }
    }
    start = end;
    return { first, last };
  });
  const pivot = lo.map((v, i) => (v + hi[i]) / 2);
  const factor = min(1.66 / (hi[0] - lo[0]), 1.49 / (hi[1] - lo[1]), 1.24);
  for (let j = 0; j < xyz.length; j++) xyz[j] = (xyz[j] - pivot[j % 3]) * factor;
  return { xyz, rows, ranges, code, bands };
}
export type Mesh = ReturnType<typeof sculpt>;

// The miniature next to each label is a projection of its destination.
export function glyph(canvas: HTMLCanvasElement, code: string, night: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = (canvas.width = canvas.height = 112);
  const point = surface(code);
  ctx.translate(w / 2, w / 2);
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 11; i++) {
    const u = (i + 0.49) / 11;
    ctx.beginPath();
    for (let k = 0; k <= 90; k++) {
      const p = point((TAU * k) / 90, u);
      ctx.lineTo(p[0] * 50, -p[1] * 50);
    }
    ctx.strokeStyle = i === 5 ? (night ? '#f8d197' : '#9e672d') : night ? '#b7d9f8' : '#214866';
    ctx.globalAlpha = i === 5 ? 0.94 : 0.69;
    ctx.stroke();
  }
}
