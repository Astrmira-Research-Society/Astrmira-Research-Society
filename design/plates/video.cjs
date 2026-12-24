const {
  ink, gold, fine, each, many, sample, line, poly, dot, ring, box, move, fade,
} = require('../collection.cjs');

module.exports = {
  // Veo 2, Table 1. Follow the same ten slots between the early and late
  // exports. Slot six moves 30 source frames at 24 Hz, or 1.25 seconds.
  25606755() {
    const early = [0, 10, 20, 30, 40, 49, 59, 79, 99, 119];
    const late = [0, 20, 40, 60, 70, 79, 89, 99, 109, 119];
    const x = (frame) => 18 + (204 * frame) / 119;
    const ruler = (y, side) =>
      line([12, y], [228, y], fine, 0.8, 0.75) +
      many(60, (j) => {
        const at = x(j * 2);
        return line([at, y + side * 8], [at, y + side * (j % 5 ? 11 : 15)], fine, 0.8, 0.64);
      });

    const smooth = (t) => t * t * (3 - 2 * t);
    const point = (i, t) => [x(early[i] + (late[i] - early[i]) * smooth(t)), 32 + 86 * t];
    const paths = early.map((_, i) => sample((t) => point(i, t), 24));
    const trails = each(paths, (pts, i) =>
      i === 5 ? poly(pts, gold, 2) : poly(pts, ink, 1, 0.65),
    );
    const marks = each(paths, (pts, i) => {
      const [end, y] = pts.at(-1);
      const color = i === 5 ? gold : ink;
      return dot(pts[0], 3.1, color) + box(end - 2.7, y - 2.7, 5.4, 5.4, color, 1.55);
    });
    const travel = each(paths, ([start], i) => {
      const offsets = sample((t) => {
        const [u, v] = point(i, smooth(t));
        return [u - start[0], v - start[1]];
      }, 16);
      const mark = i === 5 ? dot(start, 4, gold) : dot(start, 2);
      return move(mark, [...offsets, ...offsets.slice().reverse()], 6, 'linear');
    });
    return (
      ruler(32, -1) + ruler(118, 1) + trails + marks + travel +
      fade(ring(paths[5][0], 6.5, gold, 1.2), [1, 0, 0, 0, 1], 6, 0, 1) +
      fade(ring(paths[5].at(-1), 6.5, gold, 1.2), [0, 0, 1, 0, 0], 6, 0, 1)
    );
  },
};
