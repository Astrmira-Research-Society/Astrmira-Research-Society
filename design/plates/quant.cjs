const {
  num,
  range,
  many,
  each,
  mid,
  ink,
  gold,
  fine,
  line,
  poly,
  dot,
  dots,
  ring,
  band,
  guide,
  axis,
  target,
  arrow,
  grid,
  animate,
  move,
  fade,
  scaleY,
  trace,
} = require('../collection.cjs');

module.exports = {
  // The two teacher tables agree exactly on fitting rows, and differ outside them.
  'rs-11536138'() {
    const first = [0.6, 0.23, 0.66, 0.81, 0.47, 0.33, 0.78, 0.18],
      other = [0.6, 0.23, 0.66, 0.81, 0.16, 0.78, 0.28, 0.48];
    const pts = (values) => values.map((v, i) => [29 + 26 * i, 115 - 90 * v]);
    const a = pts(first),
      b = pts(other);
    return (
      axis(29, 122, 182, 7) +
      band(18, 21, 101, 95, ink, 0.08) +
      guide([120, 16], [120, 126]) +
      poly(a, ink, 1.35) +
      dots(a, 2.9) +
      each(b.slice(4), (p, i) => {
        const from = a[i + 4];
        return (
          guide(from, p) +
          scaleY(line(from, p, gold, 1.9), from[1], [1, 0, 1, 1], 6) +
          move(
            dot(p, 3.6, gold),
            [
              [0, 0],
              [0, from[1] - p[1]],
              [0, 0],
              [0, 0],
            ],
            6,
          )
        );
      })
    );
  },
  // A relative scale change is transferred group by group without changing the codes.
  '2610-22771'() {
    const gains = [0.66, 1.32, 0.82, 1.38];
    const group = (i, y, quantized) => {
      const x = 45 + i * 50;
      const span = 16 * gains[i];
      const ticks = quantized
        ? many(8, (j) =>
            line([x + span * (j / 3.5 - 1), y - 7], [x + span * (j / 3.5 - 1), y + 7], ink, 1.15),
          )
        : band(x - span, y - 6, 2 * span, 12, ink, 0.16) + line([x - span, y], [x + span, y], ink, 1.35);
      const scale = 1 / gains[i];
      const frames = quantized ? [1, 1, scale, scale, 1] : [1, scale, scale, 1, 1];
      return (
        line([x - 21, y], [x + 21, y], fine, 0.9, 0.75) +
        animate(
          ticks +
            dots(
              [
                [x - span, y],
                [x + span, y],
              ],
              2.8,
              gold,
            ),
          frames.map((k) => 'transform:scaleX(' + num(k) + ')'),
          5.4,
          'ease-in-out',
          0,
          'style="transform-origin:' + x + 'px ' + y + 'px"',
        )
      );
    };
    return many(
      4,
      (i) =>
        group(i, 36, false) +
        group(i, 114, true) +
        arrow([45 + i * 50, 53], [45 + i * 50, 97], ink, 1.15) +
        move(
          dot([45 + i * 50, 75], 3.2, gold),
          [
            [0, 0],
            [0, -22],
            [0, 0],
            [0, 22],
            [0, 0],
          ],
          5.4,
        ),
    );
  },
  // The same replacement in two contexts. Its marginal effect changes sign.
  '2609-09867'() {
    const a = [43, 60],
      b = [197, 24],
      c = [43, 90],
      end = [197, 126];
    return (
      axis(22, 75, 196, 8) +
      guide(a, [197, 60]) +
      guide(c, [197, 90]) +
      line(a, c, ink, 1.1, 0.85) +
      line(b, end, ink, 1.1, 0.85) +
      dots([a, b, c, end], 3.3) +
      line(a, b, ink, 1.15) +
      line(c, end, ink, 1.15) +
      each(
        [
          [a, b],
          [c, end],
        ],
        ([p, q], i) =>
          trace([p, q], 5.6) +
          fade(
            arrow(mid(p, q, 0.06), mid(p, q, 0.94), gold, 2, 7) + target(p) + target(q),
            [1, 0.13, 1],
            5.6,
            -i * 2.8,
            1,
          ),
      )
    );
  },
  // The nearest candidate flips after rounding to a two-bit grid.
  // (1.52,1.52) is closer than (2.38,.19), but (2,2) is farther than (2,0).
  '2609-09854'() {
    const xy = ([x, y]) => [69 + 34 * x, 126 - 34 * y];
    const q = xy([0, 0]),
      a = xy([1.52, 1.52]),
      b = xy([2.38, 0.19]);
    const qa = xy([2, 2]),
      qb = xy([2, 0]);
    const candidate = (p, r, first) => {
      const frames = [p, p, r, r, r, r, p, p, p].map(([x, y]) => [x - p[0], y - p[1]]);
      return (
        guide(p, r) +
        ring(r, 4.25, ink, 1, 0.9) +
        move(
          dot(p, 3) +
            fade(target(p), first ? [1, 0, 0, 0, 0, 0, 0, 1, 1] : [0, 0, 0, 1, 1, 0, 0, 0, 0], 6),
          frames,
          6,
        )
      );
    };
    return (
      grid(69, 24, 102, 102, 3) +
      dots(
        range(16, (i) => xy([i % 4, i >> 2])),
        1.85,
        fine,
      ) +
      guide(q, a) +
      guide(q, b) +
      fade(line(q, a, gold, 1.8) + line(q, b, ink, 1.3), [1, 0, 0, 0, 0, 0, 0, 1, 1], 6) +
      fade(line(q, qa, ink, 1.3) + line(q, qb, gold, 1.8), [0, 0, 0, 1, 1, 0, 0, 0, 0], 6) +
      candidate(a, qa, true) +
      candidate(b, qb, false) +
      target(q, ink)
    );
  },
};
