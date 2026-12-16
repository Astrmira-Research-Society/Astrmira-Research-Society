const {
  tau,
  sin,
  cos,
  abs,
  PI,
  range,
  many,
  each,
  sample,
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
  move,
  fade,
  scaleY,
  trace,
} = require('../collection.cjs');

// Sampled records share a time axis. Keep the reading marks on the actual path.
function record(values, y, dy = 15) {
  const step = 190 / values.length;
  return poly(
    values.flatMap((v, i) => [
      [25 + step * i, y - dy * v],
      [25 + step * (i + 1), y - dy * v],
    ]),
    ink,
    1.55,
  );
}
module.exports = {
  // The leading deficit is the lower envelope of p/2 + x³/(4p²).
  // The minimizer reaches full occupancy at x = 1 (Figure 1).
  25297997() {
    const xy = (x, y) => [26 + 100 * x, 125 - 50 * y];
    const curves = each([0.16, 0.3, 0.46, 0.62, 0.8, 1], (p) => {
      const end = Math.min(1.85, Math.cbrt(4 * p * p * (2.16 - p / 2)));
      return poly(
        sample((t) => xy(t * end, p / 2 + (t * end) ** 3 / (4 * p * p))),
        fine,
        1,
        0.8,
      );
    });
    const envelope = sample((t) => {
      const x = t * 1.85;
      return xy(x, x <= 1 ? 0.75 * x : 0.5 + 0.25 * x ** 3);
    }, 74);
    const joint = xy(1, 0.75);
    return (
      axis(26, 125, 190) +
      line([26, 125], [26, 15], fine, 1, 0.72) +
      curves +
      guide([26, joint[1]], joint) +
      guide([126, 125], joint) +
      poly(envelope, gold, 2) +
      target(joint, ink, 2.7) +
      trace(envelope, 6.8, 3.8)
    );
  },
  // Three observations of a two-valued record, with the joint window below.
  25275109() {
    const bits = [0, 0, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0];
    const x = (i) => 30 + i * 10;
    return (
      guide([18, 43], [222, 43]) +
      guide([18, 83], [222, 83]) +
      record(bits, 83, 40) +
      axis(30, 110, 180, 18) +
      each([3, 9, 15], (i, k) => {
        const p = [x(i), 83 - 40 * bits[i]];
        return (
          line([x(i), 26], [x(i), 110], ink, 0.9, 0.64) +
          dot(p) +
          fade(
            band(x(i) - 5, 26, 10, 84) + target(p) + line([x(i), 26], [x(i), 110], gold, 1.3),
            k === 0
              ? [1, 1, 1, 1, 1, 0.25, 1]
              : k === 1
                ? [0.12, 1, 1, 1, 1, 0.14, 0.12]
                : [0.1, 0.1, 1, 1, 1, 0.1, 0.1],
            5.4,
            0,
            1,
          )
        );
      }) +
      poly(
        [
          [60, 118],
          [60, 124],
          [180, 124],
          [180, 118],
        ],
        gold,
        1.5,
      ) +
      dot([120, 124], 2.5, gold)
    );
  },
  // One junction, one absorbing endpoint. Return to the starting point between excursions.
  25275332() {
    const s = [60, 76],
      j = [117, 76],
      t = [199, 24],
      b = [199, 128];
    const arms = [[27, 76], t, b];
    const reset = mid(j, b, 0.7);
    const control = [90, 157];
    const back = sample((u) => mid(mid(reset, control, u), mid(control, s, u), u), 8);
    const trip = [s, mid(s, j), j, mid(j, reset), ...back, mid(s, j), j, mid(j, t), t, t, s, s];
    const marker = move(
      dot(s, 4.1, gold),
      trip.map(([x, y]) => [x - s[0], y - s[1]]),
      8,
      'linear',
    );

    return (
      each(
        arms,
        (p) =>
          line(j, p, ink, 1.6) +
          dots(
            sample((u) => mid(j, p, u), 8),
            1.85,
            ink,
          ),
      ) +
      each([[27, 76], b], (p) => ring(p, 5)) +
      ring(j, 7, ink, 1, 0.7) +
      target(t) +
      target(s) +
      poly(back, fine, 1.1, 0.84, '2 4') +
      arrow(back.at(-2), s, gold, 1.5) +
      fade(
        marker,
        trip.map((_, i) => (i === trip.length - 2 || i === trip.length - 3 ? 0 : 1)),
        8,
      )
    );
  },
  // Increments on both sides of one observation, measured on a fixed trajectory.
  25203424() {
    const p = (t, k = 0) => [
      22 + 196 * t,
      77 + 22 * sin(13 * t + 1) + 13 * cos(21 * t - 1) + k * 7 * sin(11 * t - 0.4),
    ];
    const obs = range(9, (i) => p((i + 1) / 10));
    return (
      axis(22, 77, 196) +
      many(10, (i) =>
        poly(
          sample((t) => p(t, i - 4.5), 70),
          fine,
          0.76,
          0.5,
        ),
      ) +
      poly(
        sample((t) => p(t), 90),
        ink,
        1.8,
      ) +
      dots(obs, 2.4) +
      each([1, 3, 5], (i, k) =>
        fade(
          band(obs[i][0], 20, 39.2, 110) +
            many(3, (j) => line([obs[i + j][0], 21], [obs[i + j][0], 129], gold, 1, 0.84)) +
            poly(
              sample((t) => p((i + 1 + 2 * t) / 10), 18),
              gold,
              2.2,
            ) +
            dots(obs.slice(i, i + 3), 3.15, gold),
          [1, 0.04, 0.04, 1],
          6,
          -k * 2,
          k === 1 ? 1 : 0,
        ),
      )
    );
  },
  // Time reversal fixes position and reflects the odd coordinate.
  25203347() {
    const c = [120, 75];

    const phases = sample((t) => tau * t - PI / 2, 40);
    return (
      axis(18, 75, 204) +
      guide([120, 13], [120, 137]) +
      many(7, (i) => ring(c, 86, fine, 0.78, 0.58, 12 + 5 * i)) +
      ring(c, 86, ink, 1.4, 1, 42) +
      each([-1, 1], (sign) =>
        move(
          dot([120, 75 - sign * 42], 3.6, gold),
          phases.map((a) => [86 * cos(a), sign * 42 * (sin(a) + 1)]),
          7,
          'linear',
        ),
      ) +
      move(
        dot(c, 2.6) +
          scaleY(
            line([120, 33], [120, 117], gold, 1.5),
            75,
            phases.map((a) => +Math.abs(sin(a)).toFixed(3)),
            7,
            'linear',
          ),
        phases.map((a) => [86 * cos(a), 0]),
        7,
        'linear',
      )
    );
  },
  // Quadrature nodes at successive scales below a single noisy record.
  25236228() {
    const samples = range(25, (i) => [
      24 + 8 * i,
      46 + 17 * sin(i * 0.52) + 8 * cos(i * 2.2) + 4 * sin(i * 12),
    ]);
    return (
      poly(samples, ink, 1.25) +
      dots(samples, 2.15) +
      many(3, (k) => {
        const n = 3 * 2 ** k,
          y = 86 + 19 * k,
          pts = range(n, (i) => [24 + (192 * (i + 0.5)) / n, y]);
        return (
          axis(24, y, 192, n) +
          dots(pts, 2.15, ink, 0.77) +
          fade(
            dots(pts, 3, gold) + many(n, (i) => guide([pts[i][0], y], samples[((i + 0.5) * 24) / n])),
            [1, 0.04, 0.04, 1],
            6,
            -2 * k,
            k === 1 ? 1 : 0,
          )
        );
      })
    );
  },
  // Only the first and last samples of a record are correlated.
  25236351() {
    const rows = [
      [-1, 1, -2, 0, 2, -1, 1, 2, 0, -2, 1, -1, -2],
      [1, -1, 0, -1, 1, 2, -1, -2, 1, 0, 2, -1, 2],
      [-2, -1, 2, -1, 2, 0, 1, -1, 1, -2, -1, 0, -1],
    ];
    const arc = sample((t) => [30 + 180 * t, 36 - 88 * t * (1 - t)]);
    return (
      poly(arc, gold, 1.4) +
      trace(arc, 5.4) +
      guide([30, 38], [30, 134]) +
      guide([210, 38], [210, 134]) +
      each(rows, (a, i) => {
        const y = 48 + i * 36,
          pts = a.map((v, j) => [30 + j * 15, y + 5 * v]);
        return (
          axis(30, y, 180) +
          each(pts, (p) => line(p, [p[0], y], ink, 1.05, 0.8)) +
          dots(pts, 2.45) +
          fade(target(pts[0]) + target(pts.at(-1)), [1, 0.35, 0.35, 1], 5.4, -1.8 * i, 1)
        );
      })
    );
  },
  // Fixed observation interval, nested sampling rates.
  25203395() {
    const p = (t) => [24 + 192 * t, 71 + 27 * cos(8 * t + 0.55) + 12 * sin(27 * t) + 6 * cos(50 * t)];
    return (
      axis(24, 126, 192, 4) +
      poly(sample(p, 112), ink, 1.5) +
      each([4, 8, 16, 32], (n, k) => {
        const pts = sample(p, n).filter((_, i) => !k || i % 2);
        const layer =
          each(pts, (q) => line(q, [q[0], 126], fine, 0.85, 0.7)) +
          dots(pts, 3.2 - k * 0.42, k === 0 ? gold : ink);
        return k
          ? fade(
              layer,
              range(9, (i) => (Math.min(i, 8 - i) >= k ? 1 : 0)),
              6,
              0,
              k < 3 ? 1 : 0,
            )
          : layer;
      })
    );
  },
};
