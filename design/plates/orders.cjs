const {
  tau,
  abs,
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
  dot,
  dots,
  ring,
  axis,
  target,
  move,
  fade,
  rotate,
  draw,
  trace,
} = require('../collection.cjs');

module.exports = {
  // The five digits modulo 23 in the (119,1,-85,-35) example. At right
  // each column lists the four signed potentials. Their sum is zero.
  25297877() {
    const circle = orbit([68, 75], 47, 23);
    const digits = [0, 1, 2, 4, 15];
    const potentials = [
      [-3, -2, 3, 2],
      [1, 0, 2, -3],
      [2, 0, -3, 1],
      [-1, -1, 0, 2],
      [0, -1, -2, 3],
    ];
    const bars = (values, c, w) =>
      each(values, (v, j) => {
        const x = 145 + 22 * j;
        return line([x, 75], [x, 75 - 14 * v], c, w) + dot([x, 75 - 14 * v], 3.1, c);
      });
    return (
      ring([68, 75], 47, ink, 1.1) +
      ring([68, 75], 55, fine, 0.8, 0.7) +
      dots(circle, 1.9) +
      loop(
        digits.map((i) => circle[i]),
        fine,
        1.05,
        0.8,
      ) +
      axis(133, 75, 90) +
      many(4, (i) => line([145 + 22 * i, 24], [145 + 22 * i, 126], fine, 0.8, 0.5)) +
      each(
        digits,
        (i, k) =>
          dot(circle[i], 3.4, gold) +
          fade(
            ring(circle[i], 6.5, gold, 1.5) + bars(potentials[k], gold, 2.3),
            [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1],
            9,
            -1.8 * ((5 - k) % 5),
            k === 0 ? 1 : 0,
          ),
      )
    );
  },
  // Disjoint cycles of lengths 6, 4 and 3. The first joint return is step 12.
  25275281() {
    return each(
      [
        [[72, 76], 43, 6],
        [[168, 49], 31, 4],
        [[160, 113], 20, 3],
      ],
      ([p, r, n]) => {
        const pts = orbit(p, r, n);
        return (
          many(3, (i) => ring(p, r + 4 + i * 3, fine, 0.7, 0.55 - i * 0.13)) +
          loop(pts, ink, 0.9, 0.68) +
          ring(p, r, ink, 1.25) +
          many(n, (i) =>
            line(
              polar(p, r - 4, (tau * i) / n - PI / 2),
              polar(p, r + 4, (tau * i) / n - PI / 2),
              fine,
              1,
              0.65,
            ),
          ) +
          dots(pts, 2.7) +
          rotate(
            poly(
              sample((t) => polar(p, r, (t * tau) / n - PI / 2), 12),
              gold,
              2.1,
            ) + dot(pts[0], 3.9, gold),
            p,
            range(13, (i) => (360 * i) / n),
            9.6,
          )
        );
      },
    );
  },
  25275233() {
    const all = [2, 7, 1, 9, 13, 10, 8, 5, 3, 6, 11, 4, 12].map((v, i) => [24 + i * 16, 131 - v * 8]);
    const keep = all.filter((_, i) => i !== 2 && i !== 11);
    return (
      axis(24, 132, 192, 12) +
      each(all, (p) => line(p, [p[0], 128], fine, 0.75, 0.32)) +
      poly(all, fine, 1, 0.7) +
      dots(all, 2.4, fine) +
      poly(keep, ink, 1.3) +
      draw(keep) +
      dots(keep, 2.9) +
      target(all[4]) +
      target(all[8])
    );
  },
  // Parallel cuts through a discrete score distribution. Emphasise the nearby scores.
  25275316() {
    const cuts = [-2, 0, 2];
    const pos = (x, y) => [120 + 14 * x + 6 * y, 75 + 12 * y];
    return (
      many(9, (i) => line(pos(-5, i - 4), pos(5, i - 4), fine, 0.65, 0.34)) +
      each(
        cuts,
        (x) =>
          fill(
            [pos(x - 0.48, -4.5), pos(x + 0.48, -4.5), pos(x + 0.48, 4.5), pos(x - 0.48, 4.5)],
            gold,
            0.11,
          ) + line(pos(x, -4.6), pos(x, 4.6), ink, 1.2),
      ) +
      many(11, (i) =>
        dots(
          range(9, (j) => pos(i - 5, j - 4)),
          2.45 - 0.1 * abs(i - 5),
          ink,
          0.87 - 0.06 * abs(i - 5),
        ),
      ) +
      each(cuts, (x, i) =>
        fade(
          dots(
            range(9, (j) => pos(x, j - 4)),
            3.1,
            gold,
          ) + line(pos(x, -4.6), pos(x, 4.6), gold, 1.7),
          [1, 0.17, 0.17, 1],
          5.7,
          -i * 1.9,
          1,
        ),
      )
    );
  },
  // The 27 lattice points of Δ₃² − Δ₂² tile under shifts (3,3), (6,−3).
  25275260() {
    const sites = [];
    for (let x = -2; x <= 3; x++)
      for (let y = -2; y <= 3; y++) {
        if (Math.max(x, 0) + Math.max(y, 0) <= 3 && Math.min(x, 0) + Math.min(y, 0) >= -2)
          sites.push([x, y]);
      }
    const xy = ([x, y]) => [111 + 12 * x + 6 * y, 71 + 10.392 * y];
    const tile = sites.map(xy);
    const neighbors = [
      [3, 3],
      [6, -3],
      [3, -6],
      [-3, -3],
      [-6, 3],
      [-3, 6],
    ];
    const field = each(neighbors, (v) =>
      dots(
        sites.map((p) => xy(add(p, v))).filter(([x, y]) => x >= 18 && x <= 222 && y >= 14 && y <= 136),
        1.65,
        fine,
        0.72,
      ),
    );
    const hex = each(tile, (p) => loop(orbit(p, 6.92, 6), ink, 0.75, 0.62));
    return (
      field +
      hex +
      dots(tile, 2.25) +
      move(
        fade(
          each(tile, (p) => fill(orbit(p, 6.9, 6), gold, 0.16)) + dots(tile, 2.7, gold),
          [1, 1, 0.18, 1, 1],
          6,
        ),
        [
          [0, 0],
          [54, -31.176],
          [54, -31.176],
          [0, 0],
          [0, 0],
        ],
        6,
      )
    );
  },
  // Doubling modulo 28. Each node on the cycle has an attached binary tree.
  25235851() {
    const c = [120, 83],
      P = orbit(c, 26, 3);
    return (
      loop(P, ink, 1.25) +
      each(P, (p, i) => {
        const a = -PI / 2 + (tau * i) / 3;
        const b = polar(p, 25, a),
          l = polar(b, 27, a - 0.97),
          r = polar(b, 27, a + 0.97);
        return (
          poly([l, b, r], ink, 1.2) +
          line(b, p, ink, 1.3) +
          ring(b, 7, fine, 0.9, 0.62) +
          dots([b, l, r], 3) +
          draw([l, b, p], gold, 2, 5) +
          draw([r, b, p], gold, 2, 5)
        );
      }) +
      dots(P, 3.25) +
      trace([...P, P[0]], 5, 4, true)
    );
  },
};
