// Covers for the additional studies. Lines are normalized to the same 240 × 150 plate.
const covers = require('../src/data/covers.json');
module.exports = function collection({ seq, pair, pt, path, circle, dot, dial, tau }) {
  return Object.fromEntries(
    Object.entries(covers).filter(([, cover]) => cover.plate).map(([id, {plate}]) => [
      id,
      () => {
        const seed = Number(id.replace(/\D/g, '')) % 947;
        const m = 5 + (seed % 7),
          phase = (seed / 947) * tau;
        const curve = (p, num = 100) => 'M' + seq(num + 1, (i) => (i ? 'L' : '') + p(i / num));
        const ruled = (p, num = 26) =>
          seq(num, (i) =>
            path(
              curve((t) => p(t, i / (num - 1))),
              '',
              0.63,
              0.45,
            ),
          );
        const highlight = (d) => path(d, 'trace', 1.1, 0.86) + path(d, 'runner glint', 1.8);
        const line = (a, b) => 'M' + a + 'L' + b;
        const focus = (a) => dot(a, 3, 'glint');
        const ring = (i, r = 60) => pt(phase + (i * tau) / m, r);
        const x = (t) => 16 + 208 * t;
        const { sin, cos } = Math;
        // Distinct cycle lengths show why the order is a least common multiple.
        if (id === '25275281')
          return [
            [64, 67, 43, 5],
            [158, 54, 35, 7],
            [143, 117, 18, 3],
          ]
            .map(([cx, cy, r, q]) => {
              const at = (i, rad = r) =>
                pair(cx + rad * cos(-tau / 4 + (i * tau) / q), cy + rad * sin(-tau / 4 + (i * tau) / q));
              return (
                seq(9, (j) =>
                  path(
                    curve((t) => at(t * q, r - 10 + j * 2.5)),
                    '',
                    0.56,
                    0.38,
                  ),
                ) +
                seq(q, (i) => path(line(at(i), at((i + 2) % q)), '', 0.68, 0.75)) +
                highlight(curve((t) => at(t * q))) +
                seq(q, (i) => dot(at(i), 2.6, i ? 'trace' : 'glint'))
              );
            })
            .join('');
        if (id === '25275109') {
          const xs = [0, 2, 3, 7, 9, 11, 12, 15, 17, 20];
          const track = (y, step) =>
            'M20 ' +
            y +
            xs
              .slice(1)
              .map((x, i) => 'H' + (20 + 10 * x) + 'v' + (i % 2 ? -step : step))
              .join('');
          return (
            seq(21, (i) => path(line(pair(20 + i * 10, 19), pair(20 + i * 10, 131)), '', 0.65, 0.3)) +
            seq(2, (i) => highlight(track(i ? 123 : 28, i ? -29 : 29))) +
            seq(
              5,
              (i) =>
                dot(pair(20 + xs[i * 2] * 10, 28), 2.5, 'glint') +
                dot(pair(20 + xs[i * 2] * 10, 123), 2.5, 'trace'),
            )
          );
        }
        if (id === '25156221') {
          const a = '32 75',
            b = '208 75';
          return (
            seq(9, (i) => {
              const p = pair(120, 13 + 15.5 * i);
              return path('M' + a + 'L' + p + 'L' + b, '', 0.8, 0.67) + dot(p, 2.5, 'trace');
            }) +
            highlight('M32 75L120 28M208 75L120 106') +
            focus(a) +
            focus(b)
          );
        }
        if (id === '25275316') {
          const sector = (angle) => line(pt(angle, 66), pt(angle + Math.PI, 66));
          return (
            dial() +
            seq(14, (i) => path(sector((i * tau) / 28), '', 0.75, 0.55)) +
            seq(60, (i) => dot(pt(i * 2.4, 8 + Math.sqrt(i) * 6.9), 1.3, 'trace', 0.73)) +
            '<g class="sector">' +
            highlight(sector(1.4)) +
            highlight(sector(0.4)) +
            '</g>'
          );
        }
        if (id === '25275233') {
          const order = [3, 6, 2, 7, 9, 5, 4, 2, 1, 6, 8, 5, 7];
          const coords = order.map((n, i) => pair(17 + i * 17, 129 - n * 12));
          return (
            path('M' + coords.join('L'), '', 1, 0.58) +
            seq(coords.length, (i) => dot(coords[i], 2.7, 'trace')) +
            highlight('M' + [0, 1, 3, 4, 5, 6, 7, 8, 9, 12].map((i) => coords[i]).join('L')) +
            focus(coords[4]) +
            focus(coords[8])
          );
        }
        if (id === '25202792') {
          const row = (y, words) =>
            words
              .map(([x, w]) =>
                path('M' + x + ' ' + y + 'h' + w + 'v24h-' + w + 'Z', 'trace', 0.85, 0.82),
              )
              .join('');
          return (
            row(37, [
              [18, 46],
              [69, 97],
              [171, 49],
            ]) +
            row(89, [
              [18, 82],
              [105, 48],
              [158, 62],
            ]) +
            seq(
              16,
              (i) =>
                dot(pair(23 + i * 13, 49), i % 3 ? 2.2 : 1.1, 'trace') +
                dot(pair(23 + i * 13, 101), i % 3 ? 2.2 : 1.1, 'trace'),
            ) +
            highlight('M18 75H220') +
            focus('18 75') +
            focus('218 75')
          );
        }
        switch (plate) {
          case 'cycle':
            return (
              dial() +
              seq(m, (i) => seq(m - i, (j) => path(line(ring(i), ring(j + i)), '', 0.6, 0.37))) +
              seq(m, (i) => dot(ring(i), 2.6, 'trace')) +
              highlight('M' + seq(m + 1, (i) => (i ? 'L' : '') + ring((i * 2 + (i % 3)) % m))) +
              focus(ring(0))
            );
          case 'pairs': {
            const p = (i, y) => pair(25 + (190 * i) / (m - 1), y);
            return (
              seq(
                m,
                (i) =>
                  path(line(p(i, 32), p(i, 118)), '', 0.65, 0.36, '') +
                  dot(p(i, 32), 2.6, 'trace') +
                  dot(p(i, 118), 2.6, 'trace') +
                  seq(4, (j) =>
                    path(
                      'M' +
                        p(i, 32) +
                        'C' +
                        p(i, 73 + j * 6) +
                        ' ' +
                        p((m - 1 - i + seed) % m, 63 - j * 4) +
                        ' ' +
                        p((m - 1 - i + seed) % m, 118),
                      '',
                      0.75,
                      0.62,
                    ),
                  ),
              ) + highlight('M' + p(0, 32) + 'C38 90 190 58 ' + p(seed % m, 118))
            );
          }
          case 'wave': {
            const p = (t, v) =>
              pair(
                x(t),
                75 +
                  (24 + 29 * v) *
                    sin(phase + tau * t * (1.1 + m / 9) + v * 2) *
                    (0.55 + 0.45 * sin(t * 3)) +
                  12 * cos(tau * (v + t)),
              );
            return (
              ruled(p, 24) +
              highlight(curve((t) => p(t, 0.52))) +
              seq(5, (i) => dot(p((i + 1) / 6, 0.52), 1.9, 'trace'))
            );
          }
          case 'branch': {
            const draw = (a, b, r, t, k) => {
              const p = a + r * cos(t),
                q = b + r * sin(t);
              return (
                path(
                  line(pair(a, b), pair(p, q)),
                  k === 4 ? 'glint' : 'trace',
                  0.6 + k * 0.25,
                  k * 0.16 + 0.27,
                ) +
                (k
                  ? draw(p, q, r * 0.72, t - 0.26 - m * 0.028, k - 1) +
                    draw(p, q, r * 0.72, t + 0.45, k - 1)
                  : dot(pair(p, q), 1.5, 'glint'))
              );
            };
            return draw(37, 75, 49, 0, 4);
          }
          case 'signal':
          case 'turn': {
            let pts = Array.from({ length: m + 5 }, (_, i) =>
              pair(15 + (210 * i) / (m + 4), 77 + 41 * Math.cos(i * 1.3 + phase) + 8 * sin(i * 3.76)),
            );
            return (
              seq(
                pts.length,
                (i) =>
                  path(
                    line(pair(15 + (210 * i) / (m + 4), 20), pair(15 + (210 * i) / (m + 4), 130)),
                    '',
                    0.66,
                    0.36,
                  ) + dot(pts[i], 2.6, 'trace'),
              ) +
              seq(7, (i) =>
                path('M' + pts.filter((_, j) => j % 5 !== i % 5).join('L'), '', 0.64, 0.38),
              ) +
              highlight('M' + pts.filter((_, j) => plate === 'signal' || j % 3 !== 1).join('L'))
            );
          }
          case 'zero':
            return (
              dial() +
              circle(47, 0.42) +
              circle(29, 0.3, '1 3') +
              seq(m * 4, (i) => {
                const a = phase + (i * tau) / m / 4,
                  p = pt(a, 51 + 9 * sin(a * 3 + phase));
                return path(line(pt(a * 0.8, 18), p), '', 0.61, 0.51) + dot(p, 1.65, 'trace');
              }) +
              highlight(curve((t) => pt(t * tau, 51 + 9 * sin(t * tau * 3 + phase)))) +
              focus(pt(phase, 51 + 9 * sin(4 * phase)))
            );
          case 'torus':
            return (
              ruled(
                (t, v) =>
                  pair(
                    120 + cos(t * tau) * (68 + 28 * cos(v * tau)),
                    75 + sin(t * tau) * (35 + 15 * cos(v * tau)) + 23 * sin(v * tau + phase),
                  ),
                28,
              ) +
              highlight(
                curve(
                  (t) =>
                    pair(
                      120 + cos(t * tau) * (68 + 28 * cos(m * t * tau)),
                      75 + sin(t * tau) * (35 + 15 * cos(m * t * tau)) + 23 * sin(m * t * tau + phase),
                    ),
                  300,
                ),
              )
            );
          case 'box':
            return (
              seq(16, (i) => {
                const a = 20 + i * 3,
                  b = 22 + (50 * i) / 16,
                  w = 106 + 30 * cos(phase + i / 8),
                  h = 100 - i * 2.7;
                return path('M' + pair(a, b) + 'h' + w + 'v' + h + 'h-' + w + 'Z', '', 0.64, 0.57);
              }) +
              highlight('M46 41H205V119H46Z') +
              focus('46 41') +
              focus('205 119')
            );
          case 'cut':
            return (
              seq(9, (i) =>
                seq(14, (j) => {
                  const a = 22 + j * 15,
                    b = 19 + i * 14;
                  return dot(
                    pair(a, b),
                    1.6,
                    b < 75 - (a - 120) * 0.45 + 14 * sin(phase) ? '' : 'trace',
                    0.66,
                  );
                }),
              ) + highlight(line(pair(20, 120 + 14 * sin(phase)), pair(220, 30 + 14 * sin(phase))))
            );
          case 'fractal': {
            const branch = (a, b, l, k) =>
              k === 0
                ? dot(pair(a, b), 1.1, 'trace')
                : branch(a, b, l / 2, k - 1) +
                  branch(a + l, b, l / 2, k - 1) +
                  branch(a + l / 2, b - 0.71 * l, l / 2, k - 1);
            return branch(37, 133, 84, 5) + highlight('M15 79H225');
          }
          case 'lift':
            return (
              seq(3, (j) =>
                seq(m, (i) => {
                  const p = (i, j) =>
                    pair(
                      53 + j * 64 + 32 * sin((i * tau) / m + phase),
                      75 + 53 * cos((i * tau) / m + phase),
                    );
                  return (
                    path(line(p(i, j), p(i + 1, j)), 'trace', 1, 0.75) +
                    dot(p(i, j), 2, 'trace') +
                    (j < 2 ? path(line(p(i, j), p((3 * i + 1) % m, j + 1)), '', 0.8, 0.6) : '')
                  );
                }),
              ) + highlight('M26 75H214')
            );
          case 'poly':
          case 'network': {
            const p = (t, v) =>
              pair(
                120 + 91 * cos(t * tau + phase * 0.22) * cos(v * 1.18),
                75 + 50 * sin(t * tau) + 11 * cos(t * tau) * sin(v * tau),
              );
            return (
              seq(10, (i) =>
                path(
                  curve((t) => p(t, i / 10), m),
                  '',
                  0.7,
                  0.55,
                ),
              ) +
              seq(
                m,
                (i) =>
                  dot(p(i / m, 0), 2.5, 'trace') +
                  path(line(p(i / m, 0), p((i + 2) / m, 0.8)), '', 0.8, 0.6),
              ) +
              highlight(curve((t) => p(t, 0.82), m))
            );
          }
          default:
            throw Error(plate);
        }
      },
    ]),
  );
};
