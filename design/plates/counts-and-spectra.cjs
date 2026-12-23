const {
  range, each, many, sample, orbit, polar, mid, sin, cos, tau, exp,
  ink, gold, fine, line, poly, ring, dot, dots, box, band, guide,
  arrow, target, fade, draw, trace, rotate,
} = require('../collection.cjs');

module.exports = {
  // The three directed Hamilton cycles partition the edges of K7.
  25582715() {
    const center = [120, 75];
    const vertices = orbit(center, 59, 7);
    return (
      ring(center, 67, fine, 0.7, 0.5) +
      each([1, 2, 3], (step) => {
        const cycle = range(8, (i) => vertices[(i * step) % 7]);
        const color = step === 2 ? gold : ink;
        return (
          poly(cycle, color, 1.1, step === 3 ? 0.55 : 0.85) +
          many(7, (i) => {
            const point = (t) => mid(cycle[i], cycle[i + 1], t);
            return arrow(point(0.29), point(0.36), color, 1.2, 4);
          }) +
          trace(cycle, 5 + step, 2.8, true)
        );
      }) +
      dots(vertices, 3.5)
    );
  },

  // Annealed potential for L = 512, through the second transition.
  25582737() {
    const ell = (y) => 2 * y + Math.log((1 + 2 * exp(-3 * y)) / 3);
    const curve = (z) =>
      sample((u) => {
        const y = 0.605 * u;
        return [16 + 207 * u, 60 - 15500 * (ell(y) + ell(512 * y) / 512 ** 2 - z * y * y)];
      }, 86);
    const branches = [curve(1.094), curve(1.08)];
    return (
      guide([12, 60], [232, 60]) +
      many(9, (i) => poly(curve(1.0814 + i * 0.0014), fine, 0.8, 0.52)) +
      each(branches, (pts, i) => {
        const peak = pts.reduce((a, b) => (a[1] < b[1] ? a : b));
        return (
          poly(pts, ink, 1.55) +
          guide(peak, [peak[0], 129]) +
          dot(peak, 3) +
          fade(poly(pts, gold, 2) + target(peak), [1, 1, 0, 0, 1], 7, -3.5 * i, i)
        );
      })
    );
  },

  // At s = 1/10 the two shared rows produce the defect in §2 (6).
  25582772() {
    const rows = [[18, 75], [64, 43], [64, 107], [108, 75]];
    const columns = [[43, 75], [85, 75]];
    const q = [2.9 / 4.9];
    for (let j = 0; j < 17; j++) {
      const b = 2 * q[j] - 0.1;
      const h = 3 * q[j] - 0.1;
      q.push(1 / (1 + 2 / (b + 1 / (1 + 1 / b + 1 / h))));
    }
    const values = q.map((y, j) => [134 + j * 5.3, 127 - 168 * y]);
    const defect = [columns[0], rows[1], columns[1], rows[2], columns[0]];
    return (
      many(2, (i) => many(2, (j) => line(rows[1 + i], [43 + j * 42, i ? 132 : 18], fine))) +
      line(rows[0], columns[0]) + line(columns[1], rows[3]) +
      poly(defect, gold, 1.5) + trace(defect, 5, 2.8, true) +
      dots(rows, 3.4) + each(columns, ([x, y]) => box(x - 4, y - 4, 8, 8, gold, 1.4)) +
      guide([129, 122.8], [232, 122.8]) +
      poly(values, ink, 1.3) + dots(values, 1.8) + draw(values, gold, 1.7, 5) +
      target(values.at(-1), gold, 2.6)
    );
  },

  // A path in a symmetric band, then the same path with added modes.
  25582781() {
    const wave = (k) => sample((u) => {
      const t = tau * u;
      const base = 17 * sin(2 * t) + 8 * cos(5 * t) - 6 * sin(7 * t);
      const noise = 20 * sin(3 * t + 1) + 14 * cos(9 * t) + 8 * sin(13 * t);
      return [14 + 212 * u, 75 - base - k * noise];
    }, 130);
    const path = wave(1);
    const outside = path.filter(([, y]) => Math.abs(y - 75) > 32);
    return (
      band(14, 43, 212, 64, ink, 0.06) +
      each([43, 107], (y) => line([10, y], [230, y], fine, 1, 0.8, '3 4')) +
      many(5, (i) => poly(wave((i + 1) / 6), fine, 0.7, 0.44)) +
      poly(wave(0), ink, 1.5) + poly(path, gold, 1.25) +
      fade(dots(outside, 1.65, gold), [0.3, 1, 0.3], 4, 0, 0.84) +
      trace(path, 9, 2.7)
    );
  },

  // Tight rotating ring, with its positive-frequency integrand from Figure 1.
  25582786() {
    const center = [64, 75];
    const curve = sample((u) => {
      const w = 6 * u;
      return [122 + 107 * u, 116 - 129 * 8 * w ** 2 / (Math.PI * (w ** 4 + 4))];
    }, 72);
    const peak = curve[17];
    return (
      many(9, (i) => ring(center, 32 + i * 2, fine, 0.8, 0.65)) +
      ring(center, 40, ink, 1.6) +
      rotate(line(center, [64, 35], gold, 1.4) + target([64, 35]), center, [0, 360], 6, 'linear') +
      dot(center, 2.3) +
      line([121, 116], [231, 116], fine) +
      many(24, (i) => {
        const p = curve[3 * i];
        return line(p, [p[0], 116], fine, 1, 0.56);
      }) +
      poly(curve, ink, 1.55) + draw(curve, gold, 1.8) + dot(peak, 2.8, gold)
    );
  },

  // Four readings of 01 composed with 01. Each 1 takes a step up the ribbon.
  25582794() {
    return many(4, (i) => {
      const block = i % 2 ? '10' : '01';
      const [a, b] = i < 2 ? '01' : '10';
      const word = block + a + block + b + block;
      const x = 12 + i * 55;
      const cells = [[x, 90]];
      for (const bit of word) {
        const [u, v] = cells.at(-1);
        cells.push(bit === '1' ? [u, v - 10] : [u + 10, v]);
      }
      const path = cells.map(([u, v]) => [u + 5, v + 5]);
      return (
        each(cells, ([u, v]) => box(u, v, 10, 10, fine, 0.9)) +
        poly(path, ink, 1.2) + draw(path, gold, 1.9, 6, -0.5 * i) +
        dots([path[2], path[3], path[5], path[6]], 2.1, gold) +
        many(8, (j) => dot([x + 4 + 6 * j, 119], word[j] === '1' ? 2.2 : 1.05, j % 3 === 2 ? gold : ink))
      );
    });
  },

  // Evaluate all 512 sign vectors. Opposite points are antipodes, and
  // the overlapping rank-one update changes the sign of just one pair.
  25582799() {
    const positive = [], negative = [], rescued = [];
    for (let i = 0; i < 512; i++) {
      const signs = range(9, (j) => ((i >> j) & 1 ? 1 : -1));
      const [a, b, c, d, e] = signs;
      const u = a + b + c, v = d + e;
      const x = -2 * u ** 2 + 2 * u * v + v ** 2 + 4;
      const s = signs.reduce((sum, val) => sum + val) - 2 * e;
      const half = a > 0 ? i : 511 - i;
      const r = 13 + 3.3 * (half >> 5);
      const angle = tau * (((half >> 1) & 15) + (a > 0 ? 0 : 16)) / 32;
      const p = polar([120, 75], r * 1.54, angle, r);
      (x > 0 ? positive : 5 * x + s ** 2 - 9 < 0 ? negative : rescued).push(p);
    }
    return (
      dots(positive, 0.85, fine, 0.7) + dots(negative, 1.34, ink) +
      line(...rescued, gold, 0.9, 0.7) +
      each(rescued, (p) => target(p, gold, 2.6) + fade(ring(p, 9, gold), [0, 0.8, 0], 3))
    );
  },
};
