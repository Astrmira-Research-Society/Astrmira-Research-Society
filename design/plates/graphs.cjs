const {
  PI,
  range,
  many,
  each,
  orbit,
  ink,
  gold,
  fine,
  line,
  loop,
  poly,
  dot,
  dots,
  ring,
  target,
  grid,
  band,
  box,
  fade,
  trace,
} = require('../collection.cjs');

module.exports = {
  // A cubic prism. Each step follows an edge without retracing the previous
  // one. The marked start is the first repeated vertex.
  25297919() {
    const c = [120, 75];
    const outer = orbit(c, 86, 6, -PI / 2, 58);
    const inner = orbit(c, 45, 6, -PI / 2, 30);
    const points = [...outer, ...inner];
    const walk = [4, 3, 9, 8, 2, 1, 7, 6, 11, 5, 4].map((i) => points[i]);
    return (
      loop(outer, ink, 1.2) +
      loop(inner, ink, 1.2) +
      each(outer, (p, i) => line(p, inner[i], fine, 1.25)) +
      poly(walk, gold, 1.9) +
      dots(points, 3) +
      target(walk[0], gold, 3.4) +
      trace(walk, 7.6, 4.4, true)
    );
  },

  // Forbidden boards of the two exceptional sizes, 2 × 6 and 3 × 9.
  // A legal extra row uses one free square in each row and column.
  25297946() {
    return each([2, 3], (k, i) => {
      const n = 3 * k,
        size = i ? 99 : 84,
        x = i ? 122 : 17,
        y = 75 - size / 2,
        step = size / n;
      const placement = (shift) =>
        dots(
          range(n, (j) => [x + (j + 0.5) * step, y + (((j + shift) % n) + 0.5) * step]),
          i ? 2.9 : 3.5,
          gold,
        );
      return (
        grid(x, y, size, size, n) +
        box(x, y, size, size, ink, 1, 0.7) +
        many(3, (j) => {
          const d = (j * size) / 3;
          return (
            band(x + d, y + d, size / 3, size / 3, ink, 0.19) +
            box(x + d, y + d, size / 3, size / 3, ink, 1.15, 0.95)
          );
        }) +
        fade(placement(k), [1, 1, 0, 0, 1], 6, 0, 1) +
        fade(placement(2 * k), [0, 0, 1, 1, 0], 6, 0, 0)
      );
    });
  },

  // K₄,₄ minus its diagonal is cubic. Switch between three disjoint
  // perfect matchings, always pairing all four vertices on both sides.
  25298006() {
    const bank = (x) => range(4, (i) => [x, 24 + i * 34]);
    const left = bank(47),
      right = bank(193);
    const sets = [
      [1, 0, 3, 2],
      [2, 3, 0, 1],
      [3, 2, 1, 0],
    ];
    const edges = (m, c, w, a) => each(m, (to, i) => line(left[i], right[to], c, w, a));
    return (
      each(sets, (m) => edges(m, fine, 1, 0.76)) +
      each(sets, (m, i) =>
        fade(edges(m, gold, 2.2, 1), [1, 1, 0, 0, 0, 0, 0, 0, 1, 1], 7.2, -2.4 * i, i === 0 ? 1 : 0),
      ) +
      each([...left, ...right], (p) => ring(p, 6, ink, 0.85, 0.85) + dot(p, 3.2, ink))
    );
  },
};
