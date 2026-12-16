const {
  PI,
  many,
  each,
  mid,
  polar,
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
  target,
  arrow,
  links,
  grid,
  fade,
  draw,
} = require('../collection.cjs');

module.exports = {
  // Three integer shapes of equal area (36 cells). Cross-fade only at legal sizes.
  25095564() {
    return (
      grid(22, 19, 196, 112, 14, 8) +
      each(
        [
          [9, 4],
          [6, 6],
          [12, 3],
        ],
        ([m, n], i) => {
          const x = 22 + Math.floor((14 - m) / 2) * 14,
            y = 19 + Math.floor((8 - n) / 2) * 14;
          return (
            box(x, y, m * 14, n * 14, ink, 0.95, 0.6) +
            fade(
              band(x, y, m * 14, n * 14) +
                box(x, y, m * 14, n * 14, gold, 1.9) +
                dots(
                  [
                    [x, y],
                    [x + m * 14, y + n * 14],
                  ],
                  3,
                  gold,
                ),
              [1, 1, 0, 0, 0, 0, 0, 0, 1, 1],
              7.5,
              -i * 2.5,
              i === 0 ? 1 : 0,
            )
          );
        },
      )
    );
  },
  // The utility simplex for four coordinates. A crossover on each edge.
  25095593() {
    const pts = [
      [28, 101],
      [102, 16],
      [212, 87],
      [130, 132],
    ];
    const edges = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ];
    const cuts = edges.map(([a, b], i) => mid(pts[a], pts[b], [0.4, 0.46, 0.61, 0.35, 0.58, 0.38][i]));
    return (
      links(pts, edges, ink, 1.25) +
      links(
        cuts,
        [
          [0, 1],
          [1, 3],
          [3, 0],
          [0, 2],
          [2, 4],
          [4, 0],
          [3, 4],
          [4, 5],
          [5, 3],
          [1, 5],
          [5, 2],
          [2, 1],
        ],
        fine,
        0.85,
        0.73,
      ) +
      dots(pts, 3.2) +
      dots(cuts, 2.75, gold) +
      draw([pts[0], pts[1], pts[3], pts[2], pts[0]], gold, 2.3, 7)
    );
  },
  // The shared top edges have the same outward normal and cancel in the difference.
  25094585() {
    return (
      grid(24, 27, 192, 96, 12, 6) +
      poly(
        [
          [88, 43],
          [40, 43],
          [40, 123],
          [152, 123],
          [152, 43],
        ],
        ink,
        1.55,
      ) +
      poly(
        [
          [88, 43],
          [88, 91],
          [200, 91],
          [200, 43],
          [152, 43],
        ],
        ink,
        1.55,
      ) +
      each([56, 72, 168, 184], (x) => arrow([x, 48], [x, 32], ink, 1.25, 4)) +
      fade(
        line([88, 43], [152, 43], gold, 2.35) +
          each([96, 112, 128, 144], (x) => arrow([x, 51], [x, 28], gold, 1.75, 4)),
        [1, 0.05, 0.05, 1],
        5,
      ) +
      dots(
        [
          [88, 43],
          [152, 43],
        ],
        2.85,
        gold,
      )
    );
  },
  // Two conserved flow modes cross a rectangular control volume.
  25095290() {
    const modes = each([-1, 1], (s, k) => {
      const rows = many(3, (i) => {
        const y = 43 + i * 32;
        return many(6, (j) => {
          const x = 40 + 32 * j;
          return arrow([x - s * 9, y], [x + s * 9, y], s === 1 ? gold : ink, 1.45, 4.5);
        });
      });
      return fade(rows, [1, 1, 0.5, 0, 0, 0, 0.5, 1, 1], 6, -k * 3, k === 0 ? 1 : 0);
    });
    return grid(40, 27, 160, 96, 5, 3) + box(72, 27, 96, 96, ink, 1.4) + modes;
  },
  // A moving utility direction supports the convex frontier of the item set.
  25094920() {
    const frontier = [
      [35, 30],
      [97, 37],
      [149, 56],
      [184, 84],
      [203, 122],
    ];
    const items = [
      [41, 75],
      [65, 59],
      [75, 112],
      [112, 98],
      [134, 90],
      [99, 74],
      [160, 113],
      [46, 100],
      [120, 57],
      [80, 86],
    ];
    return (
      poly(
        [
          [23, 19],
          [23, 129],
          [219, 129],
        ],
        fine,
        1,
        0.7,
      ) +
      dots(items, 2.15, fine, 0.8) +
      poly(frontier, ink, 1.5) +
      dots(frontier, 3.1) +
      each([1, 2, 3], (i, k) => {
        const p = frontier[i],
          a = [0.22, 0.52, 0.91][k];
        return fade(
          line(polar(p, 41, a), polar(p, -41, a), gold, 1.45) +
            target(p) +
            arrow(p, polar(p, 26, a - PI / 2), gold, 1.6),
          [1, 0, 0, 1],
          7.2,
          -2.4 * k,
          k === 1 ? 1 : 0,
        );
      })
    );
  },
  // The grid is insulated. Shared faces carry transient flow between four cells.
  24264760() {
    const pts = [
      [94, 49],
      [146, 49],
      [146, 101],
      [94, 101],
    ];
    return (
      grid(68, 23, 104, 104, 2) +
      box(68, 23, 104, 104, ink, 1.35) +
      each(pts, (p, i) => {
        const q = pts[(i + 1) % 4];
        const flows = i < 2 ? [p, q] : [q, p];
        return (
          fade(
            dot(p, 16, ink, 0.17) + ring(p, 16, fine, 0.9, 0.82),
            i === 0 ? [1, 0.6, 0.35, 1] : [0.18, 0.29, 0.35, 0.18],
            6,
            0,
            [1, 0.5, 0.18, 0.5][i],
          ) +
          fade(arrow(mid(...flows, 0.29), mid(...flows, 0.71), gold, 1.75), [1, 0.68, 0.08, 1], 6) +
          dot(p, 2.65)
        );
      })
    );
  },
};
