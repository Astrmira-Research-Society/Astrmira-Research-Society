const {
  tau,
  sin,
  cos,
  exp,
  PI,
  range,
  many,
  each,
  sample,
  add,
  polar,
  orbit,
  ink,
  gold,
  fine,
  line,
  poly,
  dot,
  dots,
  ring,
  band,
  guide,
  axis,
  target,
  arrow,
  links,
  move,
  fade,
  rotate,
  draw,
} = require('../collection.cjs');

module.exports = {
  // Two sheets of a diamond graph, with crossed matchings over two base edges.
  25270017() {
    const a = [
        [29, 55],
        [84, 23],
        [156, 23],
        [211, 55],
      ],
      b = a.map((p) => add(p, [0, 72]));
    const pts = [...a, ...b];
    const edges = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 5],
      [5, 4],
      [4, 2],
      [6, 7],
      [7, 1],
      [6, 5],
      [6, 0],
    ];
    return (
      each(a, (p, i) => guide(p, b[i])) +
      links(pts, edges, ink, 1.25, 0.87) +
      draw([a[0], a[1], a[2], a[3], b[1], b[0], a[2]], gold, 2.15, 7) +
      dots(pts, 3.5) +
      ring(a[0], 7, gold, 1.2)
    );
  },
  // Spins in a locked block reverse as one. Only the two upper blocks are paired.
  25269881() {
    const cluster = (p, n, sign, phases) => {
      const pts = orbit(p, n === 4 ? 17 : 15, n, n === 4 ? PI / 4 : 0);
      return (
        ring(p, 30, ink, 1, 0.75) +
        ring(p, 26, fine, 0.7, 0.48) +
        each(pts, ([x, y]) =>
          rotate(arrow([x, y + sign * 6], [x, y - sign * 6], ink, 1.45, 4), [x, y], phases, 7),
        )
      );
    };
    return (
      line([97, 44], [143, 44], gold, 1.7) +
      target([120, 44]) +
      cluster([67, 44], 4, 1, [0, 180, 180, 180, 0, 0, 0]) +
      cluster([173, 44], 3, 1, [0, 180, 180, 0, 0, 0, 0]) +
      cluster([120, 107], 4, -1, [0, 0, 180, 180, 180, 0, 0])
    );
  },
  // In the subcritical regime, each fixed rank receives the same translation.
  25270058() {
    const ranks = [40, 79, 110, 137, 161, 183];
    return (
      each(ranks, (x) => guide([x, 22], [x, 129])) +
      many(3, (i) => {
        const y = 36 + i * 39,
          delta = [8, 20, -12][i];
        const marks = each(
          ranks,
          (x) => ring([x, y], 3, fine, 1, 0.72) + line([x, y], [x + delta, y], fine, 0.9, 0.75),
        );
        return (
          axis(19, y, 202) +
          marks +
          move(
            each(ranks, (x) => dot([x + delta, y], 3.65, i === 1 ? gold : ink)),
            [
              [0, 0],
              [-delta, 0],
              [-delta, 0],
              [0, 0],
            ],
            5.4,
          )
        );
      })
    );
  },
  // A common field on a connected lattice with one, then two distinguished sites.
  25269854() {
    const p = range(15, (i) => [36 + 42 * (i % 5), 33 + 42 * Math.floor(i / 5)]);
    return (
      each(
        p,
        ([x, y], i) =>
          (i % 5 < 4 ? line([x, y], p[i + 1], ink, 1.15, 0.75) : '') +
          (i < 10 ? line([x, y], p[i + 5], ink, 1.15, 0.75) : ''),
      ) +
      each(p, (q) => ring(q, 6, fine, 0.8, 0.86)) +
      dots(p, 2.8) +
      target(p[6], gold, 4) +
      ring(p[6], 12, gold, 1.2) +
      each([3, 8, 13], (j, i) =>
        fade(
          ring(p[j], 12, gold, 1.25) + target(p[j], gold, 4),
          [1, 0, 0, 0, 1],
          6,
          -1.5 * i,
          i === 1 ? 1 : 0,
        ),
      )
    );
  },
  // First and second roots as coupling varies. Both markers share one abscissa.
  25269660() {
    const low = (t) => [24 + 192 * t, 116 - 41 * exp(-3 * t)],
      high = (t) => [24 + 192 * t, 45 + 14 * sin(20 * t - 1) * (0.7 + 0.3 * cos(5 * t))];
    const follow = (f) => {
      const pts = sample(f, 40);
      return move(
        dot(pts[0], 3.8, gold),
        [...pts, ...pts.slice(0, -1).reverse()].map(([x, y]) => [x - 24, y - pts[0][1]]),
        8,
        'linear',
      );
    };
    return (
      axis(24, 126, 192, 8) +
      line([24, 126], [24, 19], fine, 1, 0.7) +
      poly(sample(low), ink, 1.6) +
      poly(sample(high, 90), ink, 1.6) +
      move(
        line([24, 19], [24, 126], gold, 1.1),
        [
          [0, 0],
          [192, 0],
          [0, 0],
        ],
        8,
        'linear',
      ) +
      follow(low) +
      follow(high)
    );
  },
  // K₂,ₘ. Both highlighted edges in a matching have distinct endpoints.
  25156221() {
    const a = [34, 75],
      b = [206, 75],
      pts = range(7, (i) => [120, 18 + i * 19]);
    return (
      each(pts, (p) => poly([a, p, b], ink, 1.06, 0.77)) +
      each([1, 3, 5], (j, k) =>
        fade(
          line(a, pts[j], gold, 2.4) + line(b, pts[(j + 3) % 7], gold, 2.4),
          [1, 0.02, 0.02, 1],
          6,
          -k * 2,
          k === 0 ? 1 : 0,
        ),
      ) +
      dots(pts, 3.15) +
      target(a, ink, 3.5) +
      target(b, ink, 3.5)
    );
  },
  // Nearest zero to the origin versus nearest to the real axis.
  25156092() {
    const c = [120, 75],
      p = [140, 39],
      r = Math.hypot(20, 36);
    const pts = [[35, 55], [60, 27], [88, 39], p, [177, 22], [203, 51]];
    const strip =
      band(18, 55, 204, 40) +
      each([55, 95], (y) => line([18, y], [222, y], gold, 1.15)) +
      line([35, 55], [35, 75], gold, 1.7);
    return (
      axis(18, 75, 204, 10) +
      guide([120, 12], [120, 138]) +
      fade(strip, [0.55, 1, 0.22, 0.55], 6) +
      fade(ring(c, r, gold, 1.65) + line(c, p, gold, 1.45), [1, 0.4, 1, 1], 6) +
      dots(pts.concat(pts.map(([x, y]) => [x, 150 - y])), 2.9) +
      dot(c, 2.6) +
      target(p) +
      target([35, 55])
    );
  },
  // The separation of the two lowest levels. Close the interval around the gap.
  25156188() {
    const upper = sample((t) => [26 + 188 * t, 66 - 32 * (Math.hypot(1, (t - 0.5) * 4) - 1)]);
    const lower = upper.map(([x, y]) => [x, 150 - y]);
    return (
      each([0, 1], (k) =>
        poly(
          upper.map(([x, y]) => [x, y - 9 - k * 7]),
          fine,
          0.8,
          0.52,
        ),
      ) +
      poly(upper, ink, 1.55) +
      poly(lower, ink, 1.55) +
      fade(band(82, 66, 76, 18, gold, 0.2), [1, 0.08, 1], 4.8) +
      guide([120, 18], [120, 132]) +
      each(
        [-1, 1],
        (s) =>
          line([105, 75 + s * 9], [135, 75 + s * 9], gold, 1.4) +
          dot([120, 75 + s * 9], 3, gold) +
          move(
            arrow([120, 75 + s * 36], [120, 75 + s * 16], gold, 1.5),
            [
              [0, 0],
              [0, 12 * s],
              [0, 0],
            ],
            4.8,
          ),
      )
    );
  },
  // Conjugate Lee–Yang zeros on a circle. Measure from the positive real axis.
  25156159() {
    const c = [120, 75],
      a = 0.49,
      pt = (t) => polar(c, 51, t);
    const roots = sample((t) => pt(a + (tau - 2 * a) * t), 32);
    return (
      axis(33, 75, 174) +
      ring(c, 51, fine, 1, 0.7) +
      ring(c, 59, fine, 0.7, 0.58) +
      each(roots, (p) => line(c, p, fine, 0.75, 0.44)) +
      dots(roots, 2.1) +
      each([-1, 1], (s) =>
        rotate(
          line(c, pt(s * a), gold, 1.7) + dot(pt(s * a), 3.45, gold),
          c,
          [0, (-s * a * 180) / PI, 0],
          5.6,
        ),
      ) +
      fade(
        poly(
          sample((t) => polar(c, 35, a * (2 * t - 1)), 14),
          gold,
          1.5,
        ),
        [1, 0, 1],
        5.6,
      ) +
      dot(c, 2.1, gold)
    );
  },
  // Fair binomials on a fixed interval. The closest conjugate zeros move out with n.
  25156008() {
    return (
      axis(18, 108, 112) +
      line([184, 15], [184, 135], fine, 1, 0.83) +
      axis(148, 75, 72, 4) +
      each([4, 6, 8], (n, k) => {
        let weight = 1;
        const bars = many(n + 1, (i) => {
          const x = 18 + (112 * i) / n,
            y = 108 - (175 * weight) / 2 ** n;
          weight = (weight * (n - i)) / (i + 1);
          return line([x, 108], [x, y], ink, 1.45) + dot([x, y], 2.9);
        });
        return fade(
          bars +
            each(
              [-1, 1],
              (s) =>
                target([184, 75 + s * n * 6.5]) + line([184, 75], [184, 75 + s * n * 6.5], gold, 1.6),
            ),
          [1, 1, 0, 0, 0, 0, 0, 0, 1, 1],
          7.2,
          -2.4 * k,
          k === 1 ? 1 : 0,
        );
      })
    );
  },
};
