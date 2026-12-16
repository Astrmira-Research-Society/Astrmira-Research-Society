const {
  tau,
  sqrt,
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
  loop,
  fill,
  dots,
  ring,
  axis,
  target,
  links,
  move,
  fade,
  rotate,
  draw,
  trace,
} = require('../collection.cjs');

module.exports = {
  // Several aspect ratios, all hit by points selected from the original sample.
  25242533() {
    const pts = range(35, (i) => [30 + (i % 7) * 30, 27 + Math.floor(i / 7) * 24]);
    const regions = [
      [[90, 51], 66, 22],
      [[90, 75], 34, 54],
      [[150, 75], 57, 43],
      [[150, 99], 68, 18],
    ];
    return (
      each(
        regions,
        ([p, x, y], i) =>
          ring(p, x, ink, 1, 0.77, y) +
          fade(ring(p, x, gold, 2, 1, y), [1, 0, 0, 0, 1], 7, -1.75 * i, i === 1 ? 1 : 0),
      ) +
      dots(pts, 2.04) +
      target([90, 51]) +
      target([150, 99])
    );
  },
  // Lower envelope in a coordinate system with the vertical axis pointing up.
  25162261() {
    const cubics = [
      (x) => 0.32 * x ** 3 - 0.11 * x ** 2 - 0.34 * x + 0.08,
      (x) => -0.46 * x ** 3 + 0.45 * x + 0.03,
      (x) => 0.62 * x ** 3 + 0.54 * x ** 2 - 0.5 * x - 0.07,
      (x) => -0.32 * x ** 3 + 0.54 * x ** 2 + 0.18 * x - 0.12,
    ];
    const at = (t, f) => [20 + 200 * t, 87 - 97 * f(2 * t - 1)];
    const bottom = sample((t) => at(t, (x) => Math.min(...cubics.map((f) => f(x)))), 100);
    return (
      axis(20, 124, 200, 10) +
      each(cubics, (f) =>
        poly(
          sample((t) => at(t, f), 64),
          ink,
          1.08,
          0.84,
        ),
      ) +
      poly(bottom, gold, 2.15) +
      trace(bottom, 6.6, 4.2) +
      dots(
        bottom.filter((p, i) => i % 20 === 0),
        2.4,
        gold,
      )
    );
  },
  // Projection of a 4-cross-polytope. A pair of antipodes hits every tetrahedral facet.
  25162227() {
    const c = [120, 75],
      axes = [
        [90, 13],
        [38, 55],
        [-51, 42],
        [-24, -22],
      ];
    const pts = [...axes, ...axes.map(([x, y]) => [-x, -y])].map((v) => add(c, v));
    const edges = pts.flatMap((_, i) =>
      range(i)
        .filter((j) => i - j !== 4)
        .map((j) => [i, j]),
    );
    return (
      links(pts, edges, fine, 0.95, 0.82) +
      each(
        [
          [0, 1, 2, 3],
          [4, 1, 2, 3],
          [4, 5, 2, 7],
        ],
        (indices, i) => {
          const tetra = indices.map((j) => pts[j]);
          return fade(
            fill(tetra, gold, 0.1) +
              links(
                tetra,
                [
                  [0, 1],
                  [1, 2],
                  [2, 0],
                  [3, 0],
                  [3, 1],
                  [3, 2],
                ],
                gold,
                1.55,
              ),
            [1, 0.03, 0.03, 1],
            7.5,
            -2.5 * i,
            i === 0 ? 1 : 0,
          );
        },
      ) +
      dots(pts, 3) +
      target(pts[0]) +
      target(pts[4])
    );
  },
  // A halfspace and a ball on a common sample. Gold marks are sample sites.
  25162252() {
    const pts = range(53, (i) => polar([120, 75], 94 * sqrt(i / 53), i * 2.4, 54 * sqrt(i / 53)));
    const a = pts[15],
      b = pts[21];
    return (
      dots(pts, 2.05, ink, 0.9) +
      rotate(line([20, 108], [220, 42], ink, 1.4), [120, 75], [0, 18, -9, 0], 7.5) +
      move(
        ring(b, 34, gold, 1.5),
        [
          [0, 0],
          [-16, -9],
          [-20, 6],
          [0, 0],
        ],
        7.5,
      ) +
      target(a) +
      target(b)
    );
  },
  // Greedy routes along a ring. Every step reduces Euclidean distance to the destination.
  25162256() {
    const c = [120, 75],
      pts = orbit(c, 52, 10, -PI / 2);
    const routes = [
      [7, 8, 9, 0, 1, 2],
      [7, 6, 5, 4, 3, 2],
    ];
    return (
      ring(c, 61, fine, 0.8, 0.7) +
      many(50, (i) =>
        line(polar(c, 61, (tau * i) / 50), polar(c, i % 5 ? 59 : 56, (tau * i) / 50), fine, 0.85, 0.8),
      ) +
      loop(pts, ink, 1.3) +
      many(5, (i) => line(pts[i], pts[i + 5], fine, 0.8, 0.7)) +
      each(routes, (ids, i) =>
        draw(
          ids.map((j) => pts[j]),
          gold,
          2.35,
          6,
          -i * 3,
        ),
      ) +
      dots(pts, 2.9) +
      target(pts[2]) +
      target(pts[7], ink)
    );
  },
};
