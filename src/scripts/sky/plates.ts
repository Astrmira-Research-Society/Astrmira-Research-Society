import type { Topic } from '../../data/research';

// Normalised plate coordinates: the origin stays fixed across window sizes.
// The engraving is illustrative. Only the foreground stars stand for papers.
export type Point = [number, number];
const { sin, cos, PI, exp, sqrt } = Math;
const tau = 2 * PI;
const polar = (r: number, a: number): Point => [r * cos(a), r * sin(a)];
function sequence(n: number, at: (i: number) => Point) {
  return Array.from({ length: n }, (_, i) => at(i));
}

export function engrave(canvas: HTMLCanvasElement, id: Topic, count: number): Point[] {
  const size = canvas.clientWidth;
  const dimension = Math.round(size * (window.devicePixelRatio || 1));
  const ctx = canvas.getContext('2d')!;
  canvas.width = canvas.height = dimension;
  const style = getComputedStyle(canvas);
  const silver = style.getPropertyValue('--etch');
  const gold = style.getPropertyValue('--brass');
  const ink = style.getPropertyValue('--star');
  const width = 2 / Math.max(360, size);
  ctx.translate(dimension / 2, dimension / 2);
  ctx.scale(dimension / 2, dimension / 2);
  function line(points: Point[], a = 0.44, color = silver, weight = 0.76) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.globalAlpha = a;
    ctx.lineWidth = width * weight;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function curve(fn: (t: number) => Point, opacity?: number, color?: string, weight?: number) {
    line(
      sequence(201, (i) => fn(i / 200)),
      opacity,
      color,
      weight,
    );
  }
  function ring(r: number, a = 0.4) {
    curve((t) => polar(r, t * tau), a);
  }
  function orbit(r = 0.787, phase = -PI / 2) {
    return sequence(count, (i) => polar(r, phase + (tau * i) / count));
  }
  const across = (k: number, n = count) => (n === 1 ? 0.5 : k / (n - 1));
  const origin: Point = [0, 0];
  // The paper is nearly transparent between the engraved lines.
  for (let i = 0; i < 180; i++) {
    const a = (tau * i) / 180;
    line(
      [polar(0.931, a), polar(i % 15 === 0 ? 0.976 : i % 5 === 0 ? 0.954 : 0.941, a)],
      i % 5 === 0 ? 0.65 : 0.32,
    );
  }
  ring(0.903, 0.6);
  const motifs: Record<Topic, () => Point[]> = {
    ising() {
      const gap = 0.246,
        angle = -0.86;
      const theta = (t: number) => gap + (tau - 2 * gap) * t;
      for (let i = 0; i < 84; i++) {
        const a = i / 83;
        curve(
          (t) =>
            polar(
              0.77 * (1 - 0.86 * sin(PI * t) ** 1.08 * sin(PI * a)),
              theta(t) + angle + 1.03 * sin(tau * t) * a,
            ),
          i % 6 ? 0.29 : 0.47,
          i % 6 ? silver : ink,
          0.65,
        );
      }
      curve((t) => polar(0.77, theta(t) + angle), 0.76, ink, 1.05);
      curve((t) => polar(0.635, angle - gap + 2 * gap * t), 0.92, gold, 1);
      for (const e of [-1, 1]) line([origin, polar(0.84, angle + gap * e)], 0.74, gold);
      return sequence(count, (k) => polar(0.77, theta(across(k)) + angle));
    },
    motion() {
      const wave = (t: number, a: number): Point => [
        0.8 * cos(t),
        0.31 * sin(2 * t + 2 * a) + 0.305 * a * sin(t),
      ];
      for (let i = -32; i <= 32; i++) curve((t) => wave(tau * t, i / 32), 0.37);
      curve((t) => wave(tau * t, 0), 1, gold, 1.55);
      return sequence(count, (k) => wave(((k + 0.12) * tau) / count, 0));
    },
    rare() {
      for (let k = 0; k < 76; k++) {
        const a = k / 75;
        curve(
          (t) => [
            -0.63 + t * 1.26 + (a - 0.5) * 0.23,
            0.48 * a -
              0.1 -
              0.095 * t +
              (0.38 * a - 0.63) * exp(-((t - 0.27) ** 2) / (0.0016 + 0.067 * a)) -
              0.33 * exp(-((t - 0.74) ** 2) / 0.024) +
              0.21 * sin(PI * t) * a,
          ],
          k % 15 ? 0.34 : 0.65,
          k % 15 ? silver : ink,
          0.72,
        );
      }
      return sequence(count, (k) => {
        const x = -0.53 + across(k) * 0.85;
        const point: Point = [x, -0.3 - 0.31 / (k + 1)];
        line([point, [x, 0.1 + 0.22 * across(k)]], 0.79, gold, 0.97);
        return point;
      });
    },
    fk() {
      let seed = 50;
      function branch(p: Point, a: number, len: number, depth: number) {
        const q: Point = [p[0] + len * cos(a), p[1] + len * sin(a)];
        line([p, q], 0.38 + depth * 0.065, depth >= 4 ? ink : silver, 0.54 + depth * 0.13);
        if (depth)
          for (const side of [-1, 1]) {
            seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
            branch(q, a + side * (0.36 + (0.45 * seed) / 4294967296), len * 0.713, depth - 1);
          }
      }
      for (let i = 0; i < 5; i++) branch(origin, (i * tau) / 5 - 0.3, 0.243, 7);
      const route: Point[] = [
        [-0.59, 0.34],
        [-0.435, 0.134],
        [-0.221, 0.114],
        origin,
        [0.232, -0.072],
        [0.36, -0.197],
        [0.65, -0.209],
      ];
      line(route, 0.96, gold, 1.34);
      return sequence(count, (k) => route[Math.round(across(k) * (route.length - 1))]);
    },
    geometry() {
      // Three pencils of transversals.
      for (let j = 0; j < 3; j++) {
        const a = (tau * j) / 3 - 0.36;
        for (let k = 0; k <= 34; k++) {
          const t = k / 34;
          line([polar(0.777, a + 0.95 * t), polar(0.777, a + 2.98 - 1.76 * t)], 0.35);
        }
        line([polar(0.777, a), origin, polar(0.777, a + 0.95)], 0.87, gold, 1.1);
      }
      ring(0.777);
      ring(0.32);
      return sequence(count, (k) =>
        polar(0.777, (tau * Math.floor(k / 2)) / Math.ceil(count / 2) - 0.36 + (k % 2) * 0.95),
      );
    },
    fourier() {
      for (let k = 0; k < 54; k++) {
        const a = k / 53;
        curve((t) => {
          const x = t * 2 - 1;
          return [
            0.8 * x,
            (0.66 - 0.27 * a) * cos(PI * (2 * x + 3 * a)) * sqrt(1 - x * x) + 0.18 * (a - 0.5),
          ];
        }, 0.32);
      }
      line(
        [
          [-0.85, 0],
          [0.85, 0],
        ],
        0.54,
      );
      curve((t) => [0.8 * (2 * t - 1), 0.56 * cos(PI * 4 * t) * sin(PI * t)], 1, gold, 1.13);
      return sequence(count, (i) => {
        const t = across(i);
        return [0.8 * (2 * t - 1), 0.56 * cos(PI * 4 * t) * sin(PI * t)];
      });
    },
    orders() {
      for (let j = 0; j < 3; j++) {
        const r = [0.78, 0.51, 0.25][j];
        ring(r);
        for (let i = 0; i < 28; i++)
          line([polar(r, (tau * i) / 28), polar(r, (tau * (i * 3 + 1 + j)) / 28)], 0.31);
      }
      const p = orbit(0.78);
      line([...p, p[0]], 0.93, gold, 1.1);
      return p;
    },
    recovery() {
      for (let k = 0; k < 56; k++) {
        const t = k / 55;
        curve((u) => [1.52 * u - 0.76, 0.56 * (2 * u ** (0.18 + 4 * t) - 1) * sin(PI * u)], 0.34);
      }
      const p = sequence(count, (i) => {
        const x = across(i) * 1.48 - 0.74;
        return [x, 0.45 * sin(4 * x) * cos(1.65 * x)];
      });
      p.forEach(([x, y]) =>
        line(
          [
            [x, y],
            [x, -y],
          ],
          0.67,
        ),
      );
      line(p, 0.93, gold, 1.3);
      return p;
    },
    graphs() {
      const p = orbit(0.75);
      for (const v of p) for (let i = 0; i < 12; i++) line([v, polar(0.427, (tau * i) / 12)], 0.33);
      ring(0.75);
      ring(0.427);
      ring(0.19);
      for (let i = 0; i < 12; i++) line([origin, polar(0.427, (tau * i) / 12)], 0.75, gold);
      return p;
    },
    logic() {
      for (let j = 0; j < 3; j++) {
        const a = (tau * j) / 3 - PI / 2;
        for (let k = 0; k < 22; k++) {
          const d = 0.009 * k;
          curve((t) => polar(0.467 + (0.32 - d) * cos(tau * t), a + (0.65 - d) * sin(tau * t)), 0.39);
        }
        line([polar(0.78, a), origin], 0.83, gold, 1.06);
      }
      return sequence(count, (k) => {
        const a = (tau * (k % 3)) / 3;
        return polar(
          0.467 + 0.32 * cos(a),
          (tau * Math.floor(k / 3)) / Math.ceil(count / 3) - PI / 2 + 0.65 * sin(a),
        );
      });
    },
    systems() {
      for (let j = -4; j <= 4; j++) {
        for (let k = 0; k < 6; k++) {
          const y = j * 0.131 + k * 0.014 - 0.035;
          line(
            [
              [-0.67, y * 0.57],
              [-0.33, y],
              [0.33, y],
              [0.67, y * 0.57],
            ],
            0.45,
          );
        }
      }
      const p = sequence(count, (i) => [-0.554 + across(i) * 1.108, 0.38 * cos(((i + 1) * PI) / 2)]);
      line(p, 0.94, gold, 1.4);
      for (const [x] of p)
        line(
          [
            [x, -0.56],
            [x, 0.56],
          ],
          0.76,
        );
      return p;
    },
    regret() {
      for (let i = 0; i <= 48; i++) {
        const a = (tau * i) / 192;
        line(
          [0, 1, 2, 3, 4].map((k) => polar(0.78, a + (PI / 2) * k)),
          0.33,
        );
      }
      const p = orbit(0.78, -0.41);
      line([...p, p[0]], 0.95, gold, 1.2);
      return p;
    },
    quant() {
      const staircase: Point[] = [];
      for (let i = 0; i < 6; i++) {
        const x = 0.205 * (i - 3),
          y = 0.48 - 0.192 * i;
        staircase.push([x, y], [x + 0.205, y]);
        for (let j = 0; j < 10; j++) {
          const dx = j * 0.02;
          line(
            [
              [x + dx, y + 0.21],
              [x + dx, y - 0.21],
            ],
            0.53,
          );
        }
      }
      line(staircase, 0.94, gold, 1.43);
      curve((t) => [1.38 * t - 0.69, 0.6 * cos(t * PI)], 0.81);
      return sequence(count, (i) => {
        const x = across(i) * 1.02 - 0.51;
        return [x, 0.48 - 0.192 * Math.round((x + 0.51) / 0.205)];
      });
    },
    astro() {
      for (let i = 0; i < 55; i++) {
        const a = 0.042 * i - 0.3;
        curve((t) => {
          const x = 0.77 * cos(tau * t),
            y = 0.216 * sin(tau * t);
          return [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)];
        }, 0.34);
      }
      curve(
        (t) => [0.65 * cos(tau * t) + 0.103 * sin(tau * t), -0.413 * cos(tau * t) + 0.17 * sin(tau * t)],
        0.98,
        gold,
        1.35,
      );
      return sequence(count, (i) => {
        const a = (tau * i) / count;
        return [0.65 * cos(a) + 0.103 * sin(a), -0.413 * cos(a) + 0.17 * sin(a)];
      });
    },
    correspondence() {
      for (let i = 0; i < 31; i++) {
        const x = (i - 15) * 0.048;
        const h = 0.22 + 0.23 * cos(x * 5);
        line(
          [
            [x, -0.16 - h * 0.68],
            [x, 0.16 + h * 0.68],
          ],
          0.43,
        );
        line(
          [
            [x, -0.16 - h * 0.68],
            [-x, 0.16 + h * 0.68],
          ],
          0.21,
        );
      }
      const p: Point[] = [];
      for (const sign of [-1, 1]) {
        const n = sign === -1 ? Math.ceil(count / 2) : Math.floor(count / 2);
        const row = sequence(n, (i) => {
          const x = 1.44 * across(i, n) - 0.72;
          return [x, sign * (0.16 + 0.68 * (0.22 + 0.23 * cos(x * 5)))];
        });
        line(row, 0.9, gold, 1.3);
        p.push(...row);
      }
      return p;
    },
    groups() {
      function branch(a: number, span: number, depth: number) {
        const r = [0.78, 0.63, 0.35, 0][depth];
        const q = polar(r, a);
        for (const side of [-1, 1]) {
          const b = a + side * span;
          const u = polar(depth ? [0.78, 0.63, 0.35][depth - 1] : 0.823, b);
          line([q, u], 0.48 + depth * 0.1, depth === 3 ? gold : silver, 0.65 + 0.24 * depth);
          if (depth > 0) branch(b, span * 0.5, depth - 1);
        }
      }
      for (let k = 0; k < 3; k++) branch((k * tau) / 3, 0.508, 3);
      ring(0.823);
      return orbit(0.823, PI / 12);
    },
    adic() {
      function split(a: number, b: number, depth: number) {
        const r = 0.782 - depth * 0.103;
        curve((t) => polar(r, a + (b - a) * t), 0.72, depth === 0 ? gold : silver, 1.33);
        for (const f of [0, 1 / 3, 2 / 3, 1]) {
          const t = a + (b - a) * f;
          line([polar(r, t), polar(r + 0.103, t)], 0.48);
        }
        if (depth > 0) {
          split(a, a + (b - a) / 3, depth - 1);
          split(b - (b - a) / 3, b, depth - 1);
        }
      }
      for (const a of [-1.35, PI - 1.35]) split(a, a + 2.7, 5);
      return orbit(0.782, 0.22);
    },
  };
  const points = motifs[id]();
  // An illustration can gain more papers than it has distinct vertices.
  // In that case use the outer ring, keeping every work individually reachable.
  const crowded = points.some(([x, y], i) =>
    points.some(([a, b], j) => j < i && Math.hypot(x - a, y - b) < 0.135),
  );
  return crowded ? orbit(0.855) : points;
}
