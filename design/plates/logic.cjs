const {
  sin,
  exp,
  abs,
  range,
  many,
  each,
  sample,
  add,
  ink,
  gold,
  fine,
  line,
  poly,
  loop,
  dot,
  dots,
  ring,
  box,
  band,
  guide,
  axis,
  target,
  orbit,
  polar,
  fill,
  rotate,
  move,
  fade,
  scaleY,
  draw,
} = require('../collection.cjs');

module.exports = {
  // Five states and the direction test of Figure 2, modulo a half-turn.
  25327137() {
    const center = [59, 75], states = orbit(center, 46, 5, 0);
    const origin = [133, 122], quarter = Math.PI / 2;
    const at = (r, angle) => polar(origin, r, -angle);
    const arc = (r, from, to) => sample(t => at(r, from + (to - from) * t));
    const lower = Math.PI / 4, upper = Math.atan(2), step = Math.atan2(7, 24);
    const direction = j => at(88, quarter - j * step);
    const angle = step * 180 / Math.PI;
    return (
      ring(center, 46, fine, .9, .65) +
      each(states, (p, i) => many(i, j => line(states[j], p, ink, 1, .58))) +
      each(states, (p, i) => target(p, i ? ink : gold, i ? 3.2 : 4.7)) +
      guide(states[0], origin) +
      line(origin, at(100, 0), fine) + line(origin, at(100, quarter), fine) +
      poly(arc(88, 0, quarter), ink, 1, .65) +
      fill([origin, ...arc(99, lower, upper)], gold, .15) +
      each([lower, upper], a => line(origin, at(99, a), gold, 1, .8, '3 3')) +
      many(4, j => line(origin, direction(j), ink, 1, .7) + dot(direction(j), 3)) +
      rotate(line(origin, direction(2), gold, 2) + dot(direction(2), 4.1, gold),
        origin, [-2*angle, -angle, 0, 0, angle, 0, 0, -angle, -2*angle], 8) +
      ring(direction(2), 7.2, gold, 1.35) + dot(origin, 2.8, ink)
    );
  },

  // (001,0), (10,0), (001,110001) concatenate to 00110001 on both
  // lines. The unmatched suffix grows, then disappears on the last tile.
  25297734() {
    const words = ['00110001', '00110001'];
    const bounds = [
      [0, 3, 5, 8],
      [0, 1, 2, 8],
    ];
    const lengths = [
      [3, 1],
      [5, 2],
      [8, 8],
    ];
    const x = (i) => 24 + 24 * i;
    const row = (i, count) => {
      const y = i ? 103 : 47;
      return (
        each(bounds[i].slice(0, count), (j, k) =>
          box(x(j) + 1, y - 16, 24 * (bounds[i][k + 1] - j) - 2, 32, gold, 1.55),
        ) + many(bounds[i][count], (j) => dot([x(j + 0.5), y], words[i][j] === '1' ? 3.8 : 1.85, gold))
      );
    };
    return (
      many(8, (j) => guide([x(j + 0.5), 63], [x(j + 0.5), 87])) +
      many(2, (i) =>
        each([...words[i]], (v, j) => {
          const p = [x(j + 0.5), i ? 103 : 47];
          return v === '1' ? dot(p, 3.8) : ring(p, 3.7, ink, 1.3);
        }),
      ) +
      each(lengths, ([top, bottom], k) =>
        fade(
          row(0, k + 1) +
            row(1, k + 1) +
            (top === bottom
              ? line([x(top), 63], [x(top), 87], gold, 1.8)
              : poly(
                  [
                    [x(bottom), 87],
                    [x(bottom), 75],
                    [x(top), 75],
                    [x(top), 63],
                  ],
                  gold,
                  1.6,
                )),
          [1, 1, 0, 0, 0, 0, 0, 0, 1, 1],
          6.6,
          -2.2 * ((3 - k) % 3),
          k === 2 ? 1 : 0,
        ),
      )
    );
  },
  // Different histories with an identical three-bit suffix.
  25203293() {
    const pts = [
      [1, 0, 1, 1, 0, 1, 0, 0, 1],
      [0, 1, 0, 1, 1, 0, 0, 0, 1],
    ];
    const frame = band(155, 22, 66, 106) + box(155, 22, 66, 106, gold, 1.45);
    return (
      many(9, (i) => guide([27 + 23 * i, 29], [27 + 23 * i, 121])) +
      axis(17, 75, 206) +
      each(pts, (row, k) => {
        const ps = row.map((v, i) => [27 + i * 23, 57 + 57 * k - 22 * v]);
        return poly(ps, ink, 1.25) + dots(ps, 2.8) + dots(ps.slice(-3), 3, gold);
      }) +
      move(
        frame,
        [
          [0, 0],
          [-69, 0],
          [-138, 0],
          [-69, 0],
          [0, 0],
          [0, 0],
        ],
        7,
      )
    );
  },
  // A rank-two plane collapses to a line while one direction survives.
  25203245() {
    const mesh = many(11, (i) => {
      const u = (i - 5) / 5;
      return (
        line([75 + 51 * u, 99 + 23 * u], [165 + 51 * u, 51 + 23 * u], ink, 0.86, 0.82) +
        line([69 + 45 * u, 52 - 24 * u], [171 + 45 * u, 98 - 24 * u], ink, 0.86, 0.82)
      );
    });
    return (
      guide([120, 12], [120, 138]) +
      loop(
        [
          [24, 76],
          [114, 28],
          [216, 74],
          [126, 122],
        ],
        fine,
        0.8,
        0.64,
      ) +
      scaleY(mesh, 75, [1, 0.64, 0, 0, 1], 6) +
      line([24, 75], [216, 75], gold, 1.7) +
      dots(
        [
          [24, 75],
          [120, 75],
          [216, 75],
        ],
        3,
        gold,
      )
    );
  },
  // A probability error only changes the optimal binary guess across the threshold.
  25203113() {
    const pairs = [
      [0.08, 0.21],
      [0.26, 0.39],
      [0.37, 0.59],
      [0.49, 0.72],
      [0.64, 0.81],
      [0.77, 0.94],
    ];
    const x = (t) => 25 + t * 190;
    return (
      axis(25, 128, 190, 10) +
      band(120, 16, 95, 109, ink, 0.06) +
      line([120, 16], [120, 128], gold, 1.45) +
      each(pairs, ([l, r], i) => {
        const y = 25 + 18 * i,
          c = l < 0.5 && r > 0.5 ? gold : ink;
        return (
          line([x(l), y], [x(r), y], c, 1.45) +
          ring([x(l), y], 3.25, c) +
          move(
            dot([x(r), y], 3.1, c),
            [
              [0, 0],
              [x(l) - x(r), 0],
              [0, 0],
              [0, 0],
            ],
            5.6,
          )
        );
      })
    );
  },
  // One example of the same tile sequence producing two aligned bit streams.
  25202792() {
    const row = (words, y) => {
      let offset = 0;
      return each(words, (w) => {
        const x = 30 + 18 * offset;
        offset += w.length;
        return (
          box(x + 1, y - 17, w.length * 18 - 2, 34, ink, 1.1, 0.87) +
          each([...w], (v, i) =>
            v === '1' ? dot([x + 9 + i * 18, y], 3.35) : ring([x + 9 + i * 18, y], 3.1, ink, 1.2),
          )
        );
      });
    };
    return (
      many(10, (i) => guide([39 + 18 * i, 60], [39 + 18 * i, 90])) +
      row(['01', '001', '01', '001'], 43) +
      row(['010', '01', '010', '01'], 107) +
      move(
        band(192, 20, 18, 110) + box(192, 20, 18, 110, gold, 1.3),
        range(19, (i) => [18 * (abs(i - 9) - 9), 0]),
        9,
      )
    );
  },
  // Two affine maps swapping the axes give a product of Cantor sets.
  25203182() {
    let coords = [[0, 0]];
    for (let i = 0; i < 8; i++)
      coords = coords.flatMap(([x, y]) => [
        [-1 + 0.55 * y, 0.55 * x],
        [1 + 0.55 * y, 0.55 * x],
      ]);
    const pts = coords.map(([x, y]) => [120 + 62 * x, 75 + 69 * y]);
    const levels = [...new Set(pts.map((p) => p[1]))].sort((a, b) => a - b);
    const y = levels[5];
    return (
      dots(pts, 1.52, ink, 0.93) +
      move(
        line([15, y], [225, y], gold, 1.5) +
          dots(
            [
              [15, y],
              [225, y],
            ],
            3.4,
            gold,
          ),
        [5, 4, 3, 2, 3, 4, 5, 6, 7, 6, 5].map((i) => [0, levels[i] - y]),
        8,
      )
    );
  },
  // An envelope of possible priors narrows to the scalar handoff.
  25095336() {
    const p = (t, k) => [23 + t * 111, 75 + sin(7 * t) * 9 + (k - 3) * 15 * exp(-2.6 * t)];
    const q = (t) => [134 + 82 * t, 75 + 9 * sin(7 + 5 * t)];
    const left = sample((t) => p(t, 3)),
      right = sample(q);
    return (
      many(
        7,
        (i) =>
          poly(
            sample((t) => p(t, i)),
            ink,
            1,
            0.75,
          ) + dot(p(0, i), 2.4),
      ) +
      guide([134, 18], [134, 131]) +
      poly(right, ink, 1.5) +
      each([-1, 1], (s) =>
        poly(
          sample((t) => add(q(t), [0, s * 6])),
          fine,
          0.8,
          0.75,
        ),
      ) +
      draw([...left, ...right], gold, 2.1) +
      target(q(0))
    );
  },
  // Complementary binary suffixes occupy mirrored leaves of the lookup tree.
  24264350() {
    const node = (l, i) => [120 + 192 * ((i + 0.5) / 2 ** l - 0.5), 20 + 27 * l];
    const tree = many(5, (l) =>
      many(2 ** l, (i) => {
        const p = node(l, i);
        return (l ? line(node(l - 1, i >> 1), p, fine, 1, 0.94) : '') + dot(p, 2.35);
      }),
    );
    const suffix = (n) => range(5, (l) => node(l, n >> (4 - l)));
    return (
      tree +
      guide([120, 28], [120, 134]) +
      each([2, 13], (n) => draw(suffix(n), gold, 2.15, 5.4) + target(node(4, n), gold, 2.6))
    );
  },
};
