const {
  sin,
  PI,
  each,
  many,
  range,
  sample,
  mid,
  orbit,
  ink,
  gold,
  fine,
  line,
  poly,
  dot,
  dots,
  ring,
  guide,
  target,
  draw,
  trace,
  fade,
  move,
} = require('../collection.cjs');

module.exports = {
  // Two histories pass through the same visible cache rows. The later read forks.
  25689571() {
    const rows = range(7, (i) => range(4, (j) => [20 + i * 23, 38 + j * 25]));
    const link = (i, j, l, k) => [rows[i][j], rows[l][k]];
    const answer = [219, 43],
      product = [219, 107];
    const read = [rows[0][3], rows[1][2], rows[3][1], rows[5][0], answer];
    const old = [rows[0][3], rows[2][2], rows[4][1], rows[6][0], [179, 38], [198, 107], product];
    return (
      each(rows, (col) => guide([col[0][0], 18], [col[0][0], 133]) + poly(col, fine, 0.9, 0.7)) +
      many(6, (i) => many(3, (j) => poly(link(i, j + 1, i + 1, j), fine, 0.9, 0.6))) +
      each(rows, (col) => dots(col, 2.5)) +
      poly(read, ink, 2) +
      poly(old, gold, 1.55) +
      target(rows[0][3]) +
      ring(answer, 7, ink, 1.2) +
      dot(answer, 3) +
      target(product, gold, 3.8) +
      trace(read, 5.8, 3) +
      trace(old, 5.8, 3.3)
    );
  },

  // A nuclear interaction and the unobserved recoil that must close it.
  25689593() {
    const center = [101, 76];
    const track = (end, k) =>
      sample((t) => mid(center, end, t).map((v, i) => v + (i ? k * t * (1 - t) : 0)));
    const proton = track([204, 28], -77);
    const lepton = track([225, 102], 43);
    const recoil = track([60, 128], 38);
    return (
      many(5, (i) => ring(center, 16 + 6 * i, fine, 0.8, 0.45)) +
      many(3, (i) => dots(orbit(center, 9 + i * 11, 5 + i * 3, i * 2.6), 1.8, ink, 0.58)) +
      guide([15, 76], [226, 76]) +
      line([14, 76], center, ink, 1.7) +
      poly(proton, ink, 1.6) +
      poly(lepton, ink, 1.6) +
      poly(recoil, gold, 1.6, 1, '3 4') +
      each([proton, lepton], (pts) =>
        dots(
          pts.filter((_, i) => i % 8 === 0),
          2.3,
        ),
      ) +
      draw(proton, gold, 1.9, 6) +
      trace(lepton, 6, 3) +
      trace(recoil, 6, 3) +
      target(center, gold, 4) +
      ring(recoil.at(-1), 5, gold, 1.3)
    );
  },

  // Opposite signs on the two shores give two disjoint matching problems.
  25689589() {
    const left = range(8, (i) => [49, 15 + i * 17]);
    const right = range(8, (i) => [191, 15 + i * 17]);
    const match = [2, 5, 0, 7, 6, 1, 4, 3];
    const points = (p, side) =>
      each(p, (v, i) => {
        const plus = (i % 2 === 0) === side;
        const color = i % 2 ? ink : gold;
        const [x, y] = v;
        return (
          ring(v, 5, color, 1.3) +
          line([x - 2, y], [x + 2, y], color, 1.1) +
          (plus ? line([x, y - 2], [x, y + 2], color, 1.1) : '')
        );
      });
    return (
      each(left, ([x, y], i) =>
        each(right, ([u, v], j) =>
          (i + j) % 3 === 0 ? line([x + 5, y], [u - 5, v], fine, 0.75, 0.32) : '',
        ),
      ) +
      each(match, (j, i) => {
        const edge = [
          [54, left[i][1]],
          [186, right[j][1]],
        ];
        const color = i % 2 ? ink : gold;
        return poly(edge, color, 1.6, 0.88) + draw(edge, color, 2.4, 5.6, i % 2 ? -2.8 : 0);
      }) +
      points(left, true) +
      points(right, false)
    );
  },

  // A distorted stellar field and the same registration applied to a quasar quad.
  25689597() {
    const A = [60, 75],
      B = [180, 75];
    const stars = [
      [-29, 15],
      [33, -17],
      [-13, -39],
      [21, 31],
      [-2, 7],
      [-27, -12],
      [14, -21],
      [-7, 39],
    ];
    const quad = [
      [-38, -7],
      [6, -33],
      [28, 13],
      [-8, 38],
    ];
    function field([x, y], points) {
      const position = ([a, b]) => [x + a, y + b];
      return (
        many(7, (i) => {
          const u = 14 * (i - 3);
          return (
            line([x + u, y - 49], [x + u, y + 49], fine, 0.7, 0.42) +
            line([x - 49, y + u], [x + 49, y + u], fine, 0.7, 0.42)
          );
        }) +
        each(points, ([a, b]) => {
          const p = position([a, b]);
          const delta = [a * 0.24 - b * 0.04, a * 0.12 - b * 0.08];
          const measured = [p[0] + delta[0], p[1] + delta[1]];
          return (
            ring(p, 4.8, ink, 1.1) +
            line(p, measured, fine, 0.9) +
            move(dot(p, 2.9, gold), [delta, delta, [0, 0], [0, 0], delta], 6.8)
          );
        })
      );
    }
    return (
      field(A, stars) +
      guide([109, 75], [131, 75]) +
      ring(B, 34, ink, 1, 0.55, 36) +
      ring(B, 30, fine, 0.85, 0.55, 32) +
      dot(B, 2.7) +
      field(B, quad)
    );
  },

  // At a common scale both comparisons have the same sign. Crossing the scales reverses it.
  25689595() {
    const scores = [
      [47.28, 37.02],
      [42.05, 31.99],
    ];
    const [a, b] = scores.map((row) => row.map((v, i) => [42 + i * 156, 75 - (v - 39.5) * 6.3]));
    const cross = [a[1], b[0]];
    return (
      many(5, (i) => line([21, 27 + 24 * i], [219, 27 + 24 * i], fine, 0.8, 0.4, '2 4')) +
      each([42, 198], (x) => line([x, 14], [x, 136], fine, 1)) +
      poly(a, ink, 1.7) +
      poly(b, ink, 1.7) +
      fade(poly([a[0], b[1]], gold, 2), [1, 1, 0.1, 0.1, 1], 6) +
      fade(poly(cross, gold, 2), [0.1, 0.1, 1, 1, 0.1], 6, 0, 0.85) +
      dots(a, 3.8) +
      each(b, (p) => ring(p, 4, ink, 1.8)) +
      each([a, b], (v, i) =>
        move(
          ring(v[i], 8.5, gold, 1.5),
          [
            [0, 0],
            [0, 0],
            [v[1 - i][0] - v[i][0], v[1 - i][1] - v[i][1]],
            [v[1 - i][0] - v[i][0], v[1 - i][1] - v[i][1]],
            [0, 0],
          ],
          6,
        ),
      )
    );
  },

  // Two local observers share a logical input. Branch lengths encode unequal leaf weights.
  25689591() {
    const center = [120, 75];
    const leaves = orbit(center, 60, 24, PI / 24, 59).map(([x, y]) => [120 + 1.55 * (x - 120), y]);
    return (
      ring(center, 99, fine, 0.85, 0.56, 64) +
      guide([120, 7], [120, 143]) +
      many(8, (i) => {
        const group = leaves.slice(i * 3, i * 3 + 3);
        const hub = mid(center, group[1], 0.56);
        const c = hub[0] < 120 ? gold : ink;
        return (
          line(center, hub, c, 1.6) +
          each(group, (p, j) => {
            const r = 2 + (1.9 * (1 + sin(5 * i + 2 * j))) / 2;
            return line(hub, p, c, 1.05) + dot(p, r, c) + ring(p, r + 2.3, c, 0.75, 0.6);
          }) +
          ring(hub, 5.5, c, 1.3) +
          dot(hub, 2.8, c) +
          fade(poly([center, hub, group[i % 3]], gold, 2.5), [0.08, 1, 0.08, 0.08, 0.08], 5, -i * 0.62)
        );
      }) +
      ring(center, 11, ink, 1.1) +
      target(center, gold, 4)
    );
  },
};
