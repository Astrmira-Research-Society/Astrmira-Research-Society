import { clamp, fract, lerp, TAU, type Mesh } from './forms';
import { project, type Frame } from './renderer';
import type { Plate } from './plate';

type Point = [number, number];
export const linksPerPage = 3;

// Keep the small destinations in the margin as the paper turns. A return
// flight uses exactly the same two ports with their roles reversed.
export function port(frame: Frame, n: number, i: number): Point {
  const first = i - i % linksPerPage;
  n = Math.min(linksPerPage, n - first);
  i -= first;
  const a = n === 3 ? [-2.43, -0.68, 0.89][i] : -2.44 + (TAU * i) / n;
  const x = Math.cos(a),
    y = Math.sin(a);
  const W = frame.width,
    H = frame.height;
  return [
    (W * 0.5 - clamp(W * 0.102, 40, 89)) * Math.sign(x) * Math.abs(x) ** 0.57,
    (H * 0.5 - clamp(H * 0.113, 37, 90)) * Math.sign(y) * Math.abs(y) ** 0.64,
  ];
}
export function between(a: Point, b: Point, t: number): Point {
  const lift = t * (1 - t) * 0.73;
  return [lerp(a[0], b[0], t) + (b[1] - a[1]) * lift, lerp(a[1], b[1], t) - (b[0] - a[0]) * lift];
}
type Trail = { index: number; tip: Point; number: Point; arc: Point[]; radius: number };
export function hit(trails: Trail[], x: number, y: number) {
  let best = 1,
    selected = -1;
  trails.forEach(({ index, tip, number, arc, radius }) => {
    const d = ([u, v]: Point) => Math.hypot(x - u, y - v);
    let score = Math.min(d(tip) / radius, d(number) / 18);
    for (const point of arc) score = Math.min(score, d(point) / 10);
    if (score < best) {
      best = score;
      selected = index;
    }
  });
  return selected;
}

function miniature(
  pen: CanvasRenderingContext2D,
  plate: Plate,
  night: boolean,
  x: number,
  y: number,
  r: number,
) {
  for (let i = 0; i < plate.ink.length; i++) {
    const power = plate.ink[i];
    if (!power) continue;
    pen.globalAlpha = clamp(Math.abs(power) * 0.8);
    pen.fillStyle = power < 0 ? (night ? '#ffcf91' : '#8c4408') : night ? '#d7eaff' : '#264f73';
    pen.fillRect(x + plate.xyz[i * 3] * r, y - plate.xyz[i * 3 + 1] * r, 0.91, 0.91);
  }
}

export function routes(
  pen: CanvasRenderingContext2D,
  frame: Frame,
  mesh: Mesh,
  points: number[],
  page: number,
  phase: number,
  alpha: number,
  focus: number,
  strength: number,
  preview?: Plate,
) {
  const { width: w, height: h, night } = frame;
  const cx = w * 0.5,
    cy = h * 0.489;
  const cold = night ? '#b7dcff' : '#184e7d',
    gold = night ? '#ffd69c' : '#96500b';
  const paper = night ? '#0c131d' : '#fcfcfb';
  const size = clamp(w * 0.068, 28, 51);
  const result: Trail[] = [];
  pen.save();
  pen.font = 'italic ' + clamp(w * 0.022, 13, 17) + 'px Georgia,serif';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  mesh.bands.forEach((band, i) => {
    if (Math.floor(i / linksPerPage) !== page) return;
    const sel = focus === i ? strength : 0;
    const [dx, dy] = port(frame, mesh.bands.length, i);
    const tip: Point = [cx + dx, cy + dy];
    // The filament ends at an actual grain near the rim of the diagram.
    const [x, y] = project(frame, points[i]);
    const base: Point = [x, y],
      arc: Point[] = [];
    const tone = sel > 0.3 || band.direction === -1 ? gold : cold;
    const side = dx > 0 ? 1 : -1;
    const grow = preview ? sel : 0;
    const number: Point = [
      clamp(tip[0] + side * (16 + grow * size * 0.68), 14, w - 14),
      clamp(tip[1] + (dy > 0 ? 1 : -1) * (12 + grow * size * 0.39), 13, h - 13),
    ];
    pen.save();
    const opacity = alpha * (1 - (strength - sel) * 0.57);
    pen.strokeStyle = pen.fillStyle = tone;
    for (const sign of band.direction === 0 ? [-1, 1] : [1]) {
      const path = (t: number): Point => {
        const q = between(base, tip, t);
        const shift = band.direction === 0 ? sign * Math.sin(t * TAU) * 3 : 0;
        return [q[0] + shift, q[1] - shift];
      };
      const grad = pen.createLinearGradient(x, y, ...tip);
      grad.addColorStop(0, tone + '00');
      grad.addColorStop(0.56, tone + 'a5');
      grad.addColorStop(1, tone + 'ee');
      pen.strokeStyle = grad;
      pen.globalAlpha = opacity * (0.63 + 0.36 * sel);
      pen.lineWidth = 0.8 + 0.4 * sel;
      pen.beginPath();
      for (let j = 0; j <= 40; j++) {
        const q = path(j / 40);
        pen.lineTo(...q);
        if (j > 10) arc.push(q);
      }
      pen.stroke();
      const progress = fract(0.19 * phase + i * 0.319 + 0.38);
      const t = (band.direction || sign) < 0 ? 1 - progress : progress;
      pen.globalAlpha = opacity * Math.sin(t * Math.PI);
      pen.beginPath();
      pen.arc(...path(t), 1.45 + sel, 0, TAU);
      pen.fill();
    }
    pen.globalAlpha = opacity;
    pen.strokeStyle = paper;
    pen.lineWidth = 3;
    const label = String(i + 1).padStart(2, '0');
    pen.strokeText(label, ...number);
    pen.fillText(label, ...number);
    pen.translate(...tip);
    if (grow && preview) {
      pen.save();
      const glow = pen.createRadialGradient(0, 0, 0, 0, 0, size);
      glow.addColorStop(0, paper);
      glow.addColorStop(0.66, paper + 'ed');
      glow.addColorStop(1, paper + '00');
      pen.fillStyle = glow;
      pen.fillRect(-size, -size, size * 2, size * 2);
      miniature(pen, preview, night, 0, 0, size * grow);
      pen.restore();
    }
    const r = (6.8 + Math.sin(phase * 1.64 + i) * 0.76) * (1 - grow);
    pen.shadowColor = tone;
    pen.shadowBlur = 8;
    pen.beginPath();
    for (let k = 0; k < 4; k++) {
      pen.rotate(TAU / 4);
      pen.lineTo(r, 0);
      pen.quadraticCurveTo(0.11 * r, 0.11 * r, 0, r);
    }
    pen.fill();
    pen.restore();
    result.push({ index: i, tip, number, arc, radius: Math.max(22, grow * size) });
  });
  pen.restore();
  return result;
}

// Stable attachment points, computed only when changing work or layout.
export function anchors(frame: Frame, xyz: Float32Array, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const [x, y] = port(frame, n, i);
    let best = Infinity,
      index = 0;
    const unit = Math.min(frame.width * 0.5, frame.height * 0.512);
    for (let j = 0; j < xyz.length; j += 51) {
      const d = (x / unit - xyz[j]) ** 2 + (y / unit + xyz[j + 1]) ** 2;
      if (d < best) {
        best = d;
        index = j / 3;
      }
    }
    return index;
  });
}
