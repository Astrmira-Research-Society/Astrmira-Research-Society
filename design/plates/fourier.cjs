const {
  tau,
  sin,
  cos,
  abs,
  PI,
  many,
  each,
  sample,
  polar,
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
  axis,
  target,
  arrow,
  fade,
  draw,
  trace,
} = require('../collection.cjs');

module.exports = {
  // At β = 1 the uniform density has a sinc transform. Trace its successive lobes.
  25236253() {
    const wave = (t) => {
      const z = PI * (t * 10 - 5);
      return [22 + 196 * t, 96 - 68 * (abs(z) < 1e-8 ? 1 : sin(z) / z)];
    };
    return (
      axis(22, 96, 196, 10) +
      guide([120, 16], [120, 132]) +
      each([-1, 1], (s) =>
        each([-1, 1], (u) =>
          poly(
            sample((t) => [120 + s * (10 + 88 * t), 96 + (u * 68) / ((PI * (10 + 88 * t)) / 19.6)]),
            fine,
            0.9,
            0.8,
            '2 3',
          ),
        ),
      ) +
      poly(sample(wave, 150), ink, 1.55) +
      each([-1, 1], (s) =>
        draw(
          sample((t) => wave(0.5 + s * 0.5 * t), 80),
          gold,
          1.9,
          7,
        ),
      ) +
      dot(wave(0.5), 3, gold)
    );
  },
  // A period of the torus is traced on the outside of the wireframe.
  25235987() {
    const p = (a, b) => [
      120 + (69 + 24 * cos(b)) * cos(a),
      75 + (69 + 24 * cos(b)) * 0.46 * sin(a) + 22 * sin(b),
    ];
    const meridian = (a) => sample((t) => p(a, t * tau), 28);
    const parallel = (b) => sample((t) => p(t * tau, b), 56);
    return (
      many(10, (i) => poly(parallel((i * tau) / 10), fine, 0.8, 0.6)) +
      many(18, (i) => poly(meridian((i * tau) / 18), ink, 0.87, 0.72)) +
      poly(meridian(PI * 0.38), gold, 1.7) +
      draw(parallel(0), gold, 1.9, 8) +
      dot(p(PI * 0.38, 0), 3, gold)
    );
  },
  // Families of decreasing corrections with a common sign change at p = 2.
  25236092() {
    const c = [120, 75];
    const branch = (t, k) => [
      24 + 192 * t,
      75 - ((t - 0.5) * (90 - 9 * k)) / (1 + 0.85 * (t - 0.5) ** 2),
    ];
    const pts = sample((t) => branch(t, 0));
    return (
      axis(18, 75, 204, 8) +
      guide([120, 18], [120, 132]) +
      many(8, (k) =>
        poly(
          sample((t) => branch(t, k)),
          ink,
          1,
          0.78 - 0.05 * k,
        ),
      ) +
      poly(pts, gold, 1.85) +
      trace(pts, 5.4, 4) +
      target(c) +
      each([0.18, 0.82], (t) => {
        const p = branch(t, 0);
        return fade(arrow([p[0], 75], p, gold, 1.5), [1, 0.18, 1], 4, t < 0.5 ? 0 : -2, 1);
      })
    );
  },
  // Roots of 1 + z + … + z⁷, with its normalized modulus plotted radially.
  25235967() {
    const c = [120, 75],
      pt = (t) => polar(c, 34, t);
    const at = (t) => {
      const a = tau * t;
      return polar(c, 34 + (t === 0 || t === 1 ? 31 : 31 * abs(sin(4 * a) / (8 * sin(a / 2)))), a);
    };
    const roots = orbit(c, 34, 8, 0).slice(1);
    const graph = sample(at, 128);
    return (
      many(4, (i) => ring(c, 34 + i * 9, fine, 0.75, 0.61)) +
      each(roots, (p) => line(c, p, fine, 0.8, 0.67)) +
      ring(c, 34, ink, 1.25) +
      poly(graph, gold, 1.55) +
      trace(graph, 7.5, 3.6, true) +
      dots(roots, 3) +
      line(pt(0), at(0), gold, 1.55) +
      target(at(0))
    );
  },
};
