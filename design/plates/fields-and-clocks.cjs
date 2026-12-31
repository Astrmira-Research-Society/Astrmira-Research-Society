const {
  sqrt, range, each, sample, ink, gold, fine, line, poly, dot, dots, ring, band,
  guide, axis, target, move, fade, trace,
} = require('../collection.cjs');

module.exports = {
  // Single-spin zeros. Lifting the half-integer lattice by a transverse field
  // opens a gap at the origin while the outer spacings approach their old value.
  25834629() {
    const zeros = [-1, 1].flatMap((sign) =>
      range(6, (j) => sample((t) => [
        120 + sign * Math.hypot((j + 0.5) * 17, 52 * t), 24 + 102 * t,
      ], 24)),
    );
    const rows = [0, 0.25, 0.5, 0.75, 1];
    return (
      each(rows, (t) => axis(9, 24 + 102 * t, 222)) +
      guide([120, 14], [120, 136]) +
      each(zeros, (curve, i) => {
        const edge = i % 6 === 0;
        return (
          poly(curve, edge ? gold : ink, edge ? 1.7 : 1, edge ? 1 : 0.65) +
          dots(curve.filter((_, k) => k % 6 === 0), 1.85, ink) +
          dot(curve[0], 3) +
          dot(curve[24], edge ? 3 : 2.2, gold) +
          trace(curve, 6, edge ? 3.6 : 2.6)
        );
      })
    );
  },

  // A change in the hidden bit prompts a burst of checks after a dissenting report.
  25834657() {
    const x = (i) => 15 + 10 * i;
    const bit = [[15, 51], [90, 51], [90, 22], [180, 22], [180, 51], [225, 51]];
    const checks = (times, y, color) =>
      axis(15, y, 210, 21) +
      each(times, (i) => {
        const p = [x(i), y];
        return line([p[0], y - 10], [p[0], y + 10], color, 1.5) + dot(p, 2.9, color);
      });
    return (
      band(100, 12, 40, 126, gold, 0.1) +
      guide([90, 55], [90, 137]) + guide([180, 55], [180, 137]) +
      poly(bit, ink, 1.8) + dots(bit) +
      checks([1, 2, 3, 9, 10, 11, 17, 18, 19], 84, ink) +
      checks([1, 9, 10, 11, 12, 20, 21], 124, gold) +
      each([9, 10, 11, 12], (i) => {
        const p = [x(i), i === 11 ? 51 : 22];
        return guide(p, [x(i), 112]) + dot(p, 3.1, gold);
      }) +
      fade(ring([105, 124], 7, gold), [0.25, 1, 0.25], 3) +
      move(line([15, 12], [15, 138], gold, 1.1, 0.75), [[0, 0], [210, 0], [0, 0]], 10, 'linear')
    );
  },

  // Component masses at fixed chirp mass as q falls from one to one half.
  25834669() {
    const y = (m) => 75 - 85 * (m - 1.5);
    const branch = (chirp, primary) => sample((t) => {
      const q = 1 - t / 2;
      const m = chirp * (1 + q) ** 0.2 / q ** 0.6;
      return [16 + 205 * t, y(primary ? m : q * m)];
    }, 32);
    const upper = branch(1.3, true), lower = branch(1.3, false);
    const offsets = (pts) => [...pts, ...pts.slice(0, -1).reverse()]
      .map(([x, v]) => [x - pts[0][0], v - pts[0][1]]);
    return (
      band(12, 9, 215, y(2) - 9, gold, 0.09) +
      line([12, y(2)], [227, y(2)], gold, 1, 0.8, '4 4') +
      each([1.16, 1.23, 1.37], (m) =>
        poly(branch(m, true), fine, 0.9, 0.62) + poly(branch(m, false), fine, 0.9, 0.62)) +
      each(range(8, (i) => 4 * (i + 1)), (j) => guide(upper[j], lower[j])) +
      poly(upper, gold, 1.9) + poly(lower, ink, 1.9) + dot(upper[0], 3.2) +
      target(upper[32]) + target(lower[32], ink) +
      move(dot(upper[0], 3.7, gold), offsets(upper), 8, 'linear') +
      move(dot(lower[0], 3.7, ink), offsets(lower), 8, 'linear')
    );
  },

  // The projected walk waits at the attachment site during each excursion.
  25834676() {
    const spine = [[14, 80], [43, 72], [76, 86], [107, 66], [137, 76], [168, 61], [197, 79], [226, 68]];
    const arms = [
      [spine[1], [35, 45], [54, 30], [47, 13]],
      [spine[2], [67, 108], [83, 130]],
      [spine[3], [104, 40], [120, 29], [116, 12]],
      [spine[4], [148, 99], [134, 121], [144, 138]],
      [spine[5], [185, 42], [179, 19]],
      [spine[6], [192, 104], [209, 120]],
    ];
    const forks = [
      [arms[0][1], [14, 36]], [arms[0][2], [73, 31]], [arms[1][1], [44, 115], [28, 102]],
      [arms[2][1], [86, 26]], [arms[2][2], [144, 37]], [arms[3][1], [166, 116]],
      [arms[3][2], [112, 125]], [arms[4][1], [209, 34]], [arms[5][1], [179, 128]],
    ];
    const walk = [], projection = [];
    spine.forEach((p, i) => {
      walk.push(p);
      projection.push(p);
      if (i === 1 || i === 4 || i === 5) {
        const [, a, b] = arms[i - 1];
        walk.push(a, b, a, p);
        projection.push(p, p, p, p);
      }
    });
    const steps = (points) => [...points, ...points.slice(0, -1).reverse()]
      .map(([x, y]) => [x - spine[0][0], y - spine[0][1]]);
    return (
      each([...arms, ...forks], (a) => poly(a, ink, 1.15, 0.83) + dots(a.slice(1), 2.2)) +
      poly(spine, gold, 2) + dots(spine, 3, gold) +
      move(ring(spine[0], 6.5, gold, 1.4), steps(projection), 14, 'linear') +
      move(dot(spine[0], 3.7), steps(walk), 14, 'linear')
    );
  },

  // Detuning in units of the coupling. At resonance the two modes mix equally.
  25834685() {
    const mode = (sign) => sample((t) => {
      const detuning = 8 * t - 4;
      return [16 + 208 * t, 75 - 7.2 * (detuning + sign * sqrt(detuning ** 2 + 4))];
    });
    const upper = mode(1), lower = mode(-1);
    return (
      axis(10, 75, 220) + guide([120, 10], [120, 140]) +
      line([16, 132.6], [224, 17.4], fine, 1, 0.85, '4 4') +
      each(range(13, (i) => i * 4), (i) => {
        const share = (1 + (i - 24) / Math.hypot(i - 24, 12)) / 2;
        return dot(upper[i], 1.5 + 2.4 * share) + dot(lower[i], 1.5 + 2.4 * (1 - share));
      }) +
      poly(upper, ink, 1.5) + poly(lower, ink, 1.5) +
      target(upper[24]) + target(lower[24]) +
      trace(upper, 7) + trace([...lower].reverse(), 7)
    );
  },
};
