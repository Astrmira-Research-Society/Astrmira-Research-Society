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
  move,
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

  // Figure 1. The best 4 × 12 board and the two-entry switch to the runner-up.
  25297946() {
    return each([13, 131], (x, switched) => {
      const cell = (i, j, c) => band(x + 8*i + 1, 28 + 8*j, 6, 6, c, c === gold ? 1 : 0.72);
      const marks = many(48, k => {
        const row = Math.floor(k/4);
        const col = 4*Math.floor(row/4) + k%4;
        return col === row && (row === 1 || row === 5) ? '' : cell(col, row, ink);
      });
      const pair = each([1,5], i => {
        const entry = cell(i, i, gold);
        if (!switched) return entry;
        const dx = i === 1 ? 32 : -32;
        return move(entry, [[dx,0],[dx,0],[0,0],[0,0],[dx,0],[dx,0]], 6, 'ease-in-out', 0,
          'transform="translate(' + dx + ' 0)"');
      });
      return grid(x,27,96,96,12) + box(x,27,96,96,ink,1,0.75) + marks + pair;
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
