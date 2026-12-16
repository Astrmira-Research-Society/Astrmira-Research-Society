const {
  exp,
  PI,
  range,
  many,
  each,
  sample,
  add,
  mid,
  polar,
  orbit,
  ink,
  gold,
  fine,
  path,
  line,
  poly,
  loop,
  fill,
  dot,
  dots,
  ring,
  band,
  guide,
  axis,
  target,
  arrow,
  move,
  fade,
  draw,
  trace,
} = require('../collection.cjs');

module.exports = {
  // Weights of atoms on two disjoint intervals, before and after multiplying by 1 + t².
  25095540() {
    const atoms = [
      [-1, 0.52],
      [-0.76, 0.29],
      [-0.45, 0.68],
      [-0.24, 0.41],
      [0.16, 0.75],
      [0.42, 0.39],
      [0.68, 0.56],
      [1, 0.36],
    ];
    return (
      each(
        [20, 130],
        (x) =>
          line([x, 121], [x + 90, 121], ink, 1.25) +
          dots(
            [
              [x, 121],
              [x + 90, 121],
            ],
            2.25,
          ),
      ) +
      poly(
        sample((t) => [20 + 200 * t, 54 - 33 * (2 * t - 1) ** 2]),
        fine,
        1.1,
        0.9,
        '2 3',
      ) +
      each(atoms, ([t, w]) => {
        const x = 120 + 96 * t,
          y = 121 - 81 * w,
          h = 81 * w * t * t;
        return (
          line([x, 121], [x, y], ink, 1.6) +
          dot([x, y], 2.5) +
          fade(line([x, y], [x, y - h], gold, 1.65), [1, 0, 1], 5) +
          move(
            dot([x, y - h], 3.1, gold),
            [
              [0, 0],
              [0, h],
              [0, 0],
            ],
            5,
          )
        );
      })
    );
  },
  // On the central interval, the poles of the rational function lie strictly outside.
  25095431() {
    const x = (t) => 120 + t * 85;
    const p = (t) => [x(t), 119 - 19 / ((1 - t) ** 2 * (1 + t))];
    const interval = sample((t) => p(1.2 * t - 0.6), 60);
    return (
      axis(17, 119, 206) +
      each([-1, 1], (s) => guide([x(s), 14], [x(s), 133]) + target([x(s), 119], ink)) +
      band(69, 115, 102, 8) +
      line([69, 119], [171, 119], gold, 2.1) +
      each([-0.6, 0.6], (u) => guide(p(u), [x(u), 119]) + dot(p(u), 2.8, gold)) +
      poly(
        sample((t) => p(-0.95 + 1.615 * t), 100),
        ink,
        1.45,
      ) +
      poly(interval, gold, 2) +
      trace(interval, 5.8, 3.9)
    );
  },
  // A decreasing survival schedule, with time-ordered noisy reads and exact terminal value.
  25095057() {
    const p = (t) => [24 + 192 * t, 112 - 89 * exp(-2.6 * t)];
    const reads = [0.06, 0.14, 0.25, 0.4, 0.58, 0.76, 1];
    return (
      axis(24, 125, 192) +
      poly(sample(p), ink, 1.55) +
      each(reads, (t, i) => {
        const [x, y] = p(t);
        const err = i === reads.length - 1 ? 0 : 6;
        return (
          guide([x, y], [x, 125]) +
          dot([x, 125], 1.9) +
          dot([x, y], 2.65) +
          fade(
            line([x, y], [x, 125], gold, 1.22, 0.92) +
              target([x, y]) +
              line([x, y - err], [x, y + err], gold, 1.5),
            range(10, (j) => (j > i && j < 9 ? 1 : 0.08)),
            7.2,
            0,
            1,
          )
        );
      })
    );
  },
  // Ordered decay bands give one interval. Coupled losses can leave an interior gap.
  25095184() {
    const top = sample((t) => [26 + 188 * t, 74 - 52 * exp(-1.6 * t)]);
    const bottom = sample((t) => [26 + 188 * t, 74 - 52 * exp(-5 * t)]);
    const span = (l, r, y, c) =>
      line([l, y], [r, y], c, 1.9) +
      dots(
        [
          [l, y],
          [r, y],
        ],
        3,
        c,
      );
    return (
      fill([...top, ...bottom.toReversed()], ink, 0.1) +
      poly(top, ink, 1.2) +
      poly(bottom, ink, 1.2) +
      many(4, (i) =>
        poly(
          sample((t) => [26 + 188 * t, 74 - 52 * exp(-(2.1 + i * 0.77) * t)]),
          fine,
          0.75,
          0.7,
        ),
      ) +
      guide([26, 95], [214, 95]) +
      guide([26, 120], [214, 120]) +
      span(38, 199, 95, ink) +
      span(38, 103, 120, gold) +
      span(139, 199, 120, gold) +
      fade(
        band(103, 86, 36, 43) +
          line([103, 86], [103, 129], gold, 1) +
          line([139, 86], [139, 129], gold, 1),
        [1, 0, 1],
        5,
      ) +
      trace(
        [
          [38, 95],
          [199, 95],
        ],
        5,
      ) +
      trace(
        [
          [103, 120],
          [38, 120],
        ],
        5,
      ) +
      trace(
        [
          [139, 120],
          [199, 120],
        ],
        5,
      )
    );
  },
  // Project a circular section vertically onto a second plane.
  25095500() {
    const c = [120, 51],
      a = [120, 13],
      b = [120, 108];
    return (
      loop(
        [
          [26, 108],
          [97, 80],
          [214, 108],
          [143, 136],
        ],
        fine,
        0.95,
        0.73,
      ) +
      many(5, (i) => ring(mid(a, c, 0.2 + i * 0.2), 12 * (i + 1), ink, 0.85, 0.7, 3.8 * (i + 1))) +
      many(12, (i) => {
        const p = polar(c, 60, (i * PI) / 6, 19);
        return line(a, p, fine, 0.95, 0.86) + guide(p, add(p, [0, 57]));
      }) +
      ring(c, 60, ink, 1.3, 1, 19) +
      ring(b, 60, ink, 1.2, 1, 19) +
      move(
        ring(b, 60, gold, 1.8, 1, 19) + dots(orbit(b, 60, 4, 0, 19), 2.75, gold),
        [
          [0, 0],
          [0, -57],
          [0, -57],
          [0, 0],
        ],
        6.5,
      )
    );
  },
  // Disjoint pulse windows and the anchored prefix measurements reconnecting their endpoints.
  25095128() {
    const edges = [
      [42, 66],
      [90, 114],
      [138, 162],
      [186, 210],
    ];
    return (
      axis(18, 62, 204) +
      dot([18, 62], 3) +
      each(
        edges,
        ([l, r], i) =>
          band(l, 32, r - l, 30, ink) +
          poly(
            [
              [l, 62],
              [l, 32],
              [r, 32],
              [r, 62],
            ],
            ink,
            1.4,
          ) +
          dots(
            [
              [l, 62],
              [r, 62],
            ],
            3,
          ) +
          fade(
            path('M18 62 Q' + (18 + r) / 2 + ' ' + (96 + 23 * i) + ' ' + r + ' 62', gold, 1.6),
            range(7, (j) => (j > i && j < 6 ? 1 : 0.12)),
            6,
            0,
            1,
          ),
      ) +
      path('M18 62 Q120 206 222 62', fine, 1, 0.82, '2 3') +
      dot([222, 62], 3)
    );
  },
  // For a fixed transformed increment, its contribution is weighted by survival at that time.
  24264578() {
    const masses = [0.13, 0.08, 0.23, 0.16, 0.11, 0.22, 0.07];
    const total = range(8, (i) => masses.slice(0, i).reduce((a, v) => a + v, 0));
    const weighted = range(8, (i) =>
      masses.slice(0, i).reduce((a, v, k) => a + v * exp(-0.23 * (k + 1)), 0),
    );
    const stairs = (values) =>
      values.flatMap((v, i) => {
        const x = 26 + 27 * i,
          y = 125 - 101 * v;
        return i
          ? [
              [x, 125 - 101 * values[i - 1]],
              [x, y],
            ]
          : [[x, y]];
      });
    return (
      axis(26, 125, 189, 7) +
      each(total.slice(1), (v, i) => guide([53 + 27 * i, 125 - 101 * v], [53 + 27 * i, 125])) +
      poly(stairs(total), ink, 1.45) +
      poly(stairs(weighted), ink, 1.2) +
      draw(stairs(weighted), gold, 2.1, 6.6) +
      dots(
        stairs(weighted).filter((_, i) => i % 2 === 0),
        2.6,
        gold,
      )
    );
  },
  // Two local models agreeing through second order, yet ranking finite steps oppositely.
  24263537() {
    const p = (t, s) => [30 + 178 * t, 100 - 87 * t + 58 * t * t + s * 48 * t ** 3];
    return (
      axis(22, 130, 196) +
      each([0.55, 1], (t) => guide([p(t, 0)[0], 20], [p(t, 0)[0], 130])) +
      poly(
        sample((t) => p(t, 0)),
        fine,
        0.95,
        0.9,
        '3 4',
      ) +
      each(
        [-1, 1],
        (s) =>
          poly(
            sample((t) => p(t, s)),
            ink,
            1.4,
          ) +
          each([0.55, 1], (t) => dot(p(t, s), 2.9)) +
          fade(
            target(p(s === 1 ? 0.55 : 1, s)) +
              arrow(
                mid(p(0.55, s), p(1, s), s === 1 ? 0.91 : 0.09),
                mid(p(0.55, s), p(1, s), s === 1 ? 0.09 : 0.91),
                gold,
                1.65,
                6,
              ),
            [1, 0.12, 1],
            5,
            s === 1 ? 0 : -2.5,
            1,
          ),
      ) +
      target(p(0, 0), ink)
    );
  },
};
