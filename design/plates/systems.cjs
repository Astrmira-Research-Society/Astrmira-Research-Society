const {
  tau,
  sin,
  cos,
  PI,
  many,
  each,
  sample,
  mid,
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
  box,
  band,
  guide,
  axis,
  target,
  links,
  grid,
  move,
  fade,
  draw,
  trace,
} = require('../collection.cjs');

module.exports = {
  // Three erased offsets 0,97,256. Two residues depend on all three bytes.
  25095456() {
    const offsets = [0, 97, 256],
      x = (i) => 24 + 0.75 * i;
    const bytes = offsets.map((i) => [x(i), 42]);
    const checks = [
      [84, 115],
      [156, 115],
    ];
    return (
      axis(24, 20, 192, 16) +
      many(33, (i) => dot([24 + 6 * i, 42], 1.65, fine, 0.75)) +
      each(
        checks,
        (p, k) =>
          ring(p, 11, ink, 1.05) +
          target(p, ink) +
          each(bytes, (q, i) => {
            const u = mid(q, p, 0.16),
              v = mid(q, p, 0.83);
            return line(u, v, ink, 1, 0.75) + draw([u, v], gold, 1.75, 6, -k * 3);
          }),
      ) +
      each(bytes, (p) => target(p, gold, 3.3))
    );
  },
  // Two result sets with the same row count and a swapped pair of join partners.
  25094848() {
    const left = [38, 24, 50, 30, 43],
      right = [38, 30, 50, 24, 43];
    const table = (x, widths) =>
      each(widths, (w, i) => {
        const y = 31 + 22 * i;
        return (
          line([x, y + 9], [x + 58, y + 9], fine, 0.75, 0.63) +
          dot([x + 3, y], 2.4) +
          line([x + 13, y], [x + 9 + w, y], ink, 2.3)
        );
      });
    const fixed = each([0, 2, 4], (i) => guide([87, 31 + i * 22], [151, 31 + i * 22]));
    const connect = (swap) =>
      each([1, 3], (i) => {
        const a = [87, 31 + i * 22],
          b = [151, 31 + (swap ? 4 - i : i) * 22];
        return line(a, b, swap ? gold : ink, 1.65) + dots([a, b], 2.6, swap ? gold : ink);
      });
    return (
      table(20, left) +
      table(162, right) +
      fixed +
      fade(connect(false), [0, 1, 1, 0, 0], 6) +
      fade(connect(true), [1, 0, 0, 1, 1], 6)
    );
  },
  // One epoch must lie in the intersection of all page validity intervals.
  25095618() {
    const spans = [
      [0, 7],
      [2, 10],
      [4, 8],
      [3, 9],
    ];
    return (
      axis(25, 125, 190, 10) +
      band(101, 16, 57, 98) +
      each(spans, ([a, b], i) => {
        const l = 25 + a * 19,
          r = 25 + b * 19,
          y = 27 + 24 * i;
        return (
          line([l, y], [r, y], ink, 1.5) +
          dots(
            [
              [l, y],
              [r, y],
            ],
            3,
          ) +
          many(b - a - 1, (k) =>
            line([l + 19 * (k + 1), y - 4], [l + 19 * (k + 1), y + 4], fine, 0.9, 0.8),
          )
        );
      }) +
      move(
        line([120, 15], [120, 125], gold, 1.75) + many(4, (i) => dot([120, 27 + i * 24], 3.5, gold)),
        [
          [0, 0],
          [38, 0],
          [-19, 0],
          [0, 0],
        ],
        6.4,
      )
    );
  },
  // Four representations indexed by a common NodeId.
  '2612-11517'() {
    const c = [120, 75];
    const entries = [
      [79, 47],
      [161, 47],
      [161, 103],
      [79, 103],
    ];
    const vec = many(6, (i) =>
      line([26 + i * 8, 58], [26 + i * 8, 58 - [15, 31, 25, 11, 22, 18][i]], ink, 2),
    );
    const graph = [
      [178, 51],
      [198, 26],
      [215, 54],
      [202, 61],
    ];
    const fields = many(
      4,
      (i) =>
        line([188, 93 + 9 * i], [217 - (i % 2) * 9, 93 + 9 * i], ink, 1.6) + dot([179, 93 + 9 * i], 1.7),
    );
    const sparse = many(3, (i) =>
      many(5, (j) =>
        [0, 3, 6, 8, 10, 14].includes(i * 5 + j)
          ? dot([25 + j * 11, 94 + i * 12], 2.5)
          : ring([25 + j * 11, 94 + i * 12], 1.7, fine, 0.9, 0.65),
      ),
    );
    return (
      vec +
      links(
        graph,
        [
          [0, 1],
          [1, 2],
          [2, 3],
          [0, 3],
          [1, 3],
        ],
        ink,
        1.2,
      ) +
      dots(graph, 3) +
      fields +
      sparse +
      each(
        entries,
        (p, i) =>
          line(p, c, ink, 1.1) +
          dot(p, 2.8) +
          fade(line(c, p, gold, 2.2) + ring(p, 6, gold, 1.4), [1, 0.12, 0.12, 0.12, 1], 6, -1.5 * i, 1),
      ) +
      ring(c, 14, ink, 1.05) +
      target(c)
    );
  },
  // Radial hops and shell neighbours in a Poincaré disk. Adjacent geodesics
  // are circular arcs orthogonal to the boundary.
  '2611-22159'() {
    const c = [120, 75],
      R = 61;
    const shells = [
      [21, 6],
      [40, 12],
      [54, 24],
    ];
    const p = (r, n, i) => polar(c, r, (tau * i) / n - PI / 2);
    const geodesic = (r, n, i) => {
      const a = PI / n,
        h = (R * R + r * r) / (2 * r * cos(a));
      const radius = Math.hypot(h - r * cos(a), r * sin(a));
      const b = Math.asin((r * sin(a)) / radius);
      const angle = (2 * i + 1) * a - PI / 2;
      const center = polar(c, h, angle);
      return sample((t) => polar(center, radius, angle + PI + b * (1 - 2 * t)), 8);
    };
    const route = [
      p(21, 6, 4),
      ...geodesic(40, 12, 8),
      ...geodesic(54, 24, 18),
      ...geodesic(54, 24, 19),
    ];
    return (
      ring(c, R, ink, 1.1) +
      each(
        shells,
        ([r, n], k) =>
          many(n, (i) => poly(geodesic(r, n, i), ink, 0.92, 0.82)) +
          many(n / 2, (i) =>
            line(p(r, n, i * 2), p(k ? shells[k - 1][0] : 0, n, i * 2), fine, 0.95, 0.86),
          ) +
          dots(orbit(c, r, n), k === 2 ? 1.95 : 2.4),
      ) +
      dot(c) +
      poly(route, gold, 1.9) +
      trace(route, 5.8, 3.8) +
      target(p(54, 24, 20), gold, 2.5)
    );
  },
  // Several candidates share pages. Coalesce their overlapping read spans.
  24263064() {
    const ranges = [
      [1, 4],
      [3, 6],
      [5, 7],
      [9, 11],
    ];
    const x = (u) => 24 + 16 * u;
    return (
      grid(24, 105, 192, 16, 12, 1) +
      each(ranges, ([a, b], i) => {
        const y = 23 + i * 20;
        return (
          line([x(a), y], [x(b), y], ink, 1.6) +
          dots(
            [
              [x(a), y],
              [x(b), y],
            ],
            2.95,
          ) +
          each([a, b], (j) => guide([x(j), y + 4], [x(j), 104]))
        );
      }) +
      each(
        [
          [1, 7],
          [9, 11],
        ],
        ([a, b], i) =>
          fade(
            band(x(a), 105, x(b - a) - 24, 16, gold, 0.18) + box(x(a), 105, 16 * (b - a), 16, gold, 1.6),
            [1, 0.14, 1],
            4.8,
            -2.4 * i,
            1,
          ),
      )
    );
  },
};
