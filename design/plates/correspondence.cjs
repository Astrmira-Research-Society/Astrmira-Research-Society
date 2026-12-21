const {
  many,
  each,
  sample,
  polar,
  tau,
  ink,
  fine,
  gold,
  dot,
  dots,
  ring,
  line,
  poly,
  guide,
  path,
  axis,
  target,
  arrow,
  draw,
  trace,
  fade,
  move,
} = require('../collection.cjs');

const pulse = (body, delay = 0) => fade(body, [0.21, 1, 1, 0.21], 5.4, delay, 0.9);
const rails = (ys) => each(ys, (y) => axis(15, y, 210));
const step = (x, y) => line([x, y - 7], [x, y + 7], ink, 1.35);
const circle = (p, r) => sample((t) => polar(p, r, t * tau), 80);

module.exports = {
  // The shortest walk UUVV. Equal adjacent letters share a single lower cut.
  25501803() {
    const word = '0020cc02cc0cc1c1c0c11';
    const runs = word.match(/(.)\1*/g);
    const x = (i) => 20 + (200 * i) / (word.length - 1);
    let start = 0;
    return (
      rails([39, 111]) +
      each(runs, (run, i) => {
        const p = [24 + (i * 192) / (runs.length - 1), 111],
          multi = run.length > 1;
        const y = run[0] === 'c' ? 27 : run[0] === '0' ? 39 : run[0] === '1' ? 51 : 18;
        let part = many(run.length, (j) => {
          const at = x(start + j);
          const route = sample((t) => [at + (p[0] - at) * t * t * (3 - 2 * t), y + (111 - y) * t]);
          return (
            poly(route, fine, 0.84, 0.73) +
            dot([at, y], multi ? 3 : 2.25, multi ? gold : ink) +
            (multi ? draw(route, gold, 1.35, 5.5, i * 0.11) : '')
          );
        });
        start += run.length;
        return (
          part + dot(p, 2.6, multi ? gold : ink) + (multi ? pulse(ring(p, 5.9, gold, 1), i * 0.11) : '')
        );
      })
    );
  },
  // A path p, the loop y, and the same path traversed in reverse.
  25422772() {
    const stem = [
      [18, 88],
      [47, 88],
      [75, 60],
      [104, 60],
      [132, 88],
      [157, 88],
    ];
    const loop = sample((t) => polar([187, 88], 30, Math.PI + t * tau));
    return (
      many(4, (i) => ring([187, 88], 18 + 4 * i, fine, 0.7, 0.6)) +
      many(stem.length - 1, (i) => {
        const [x, y] = stem[i],
          k = i % 2 ? 1 : -1;
        return line([x, y], [x, y + k * 23], fine, 0.9, 0.7) + dot([x, y + k * 23], 1.8, fine);
      }) +
      poly(stem, ink, 1.4) +
      poly(loop, gold, 1.6) +
      dots(stem, 3) +
      trace([...stem, ...loop, ...stem.slice().reverse()], 8, 3.8, true) +
      target(stem[0], gold, 2.9)
    );
  },
  // The rank-five example in the paper, at degree seven.
  25501859() {
    const centre = [174, 75];
    return (
      many(4, (i) => {
        const x = 10 + 20 * i;
        return path('M' + x + ' 75 q10 -20 20 0 q-10 20 -20 0', ink, 1.2);
      }) +
      many(5, (i) => dot([10 + 20 * i, 75], 2.4)) +
      target([40, 105], gold, 2.4) +
      dot([60, 105], 2.1) +
      arrow([96, 75], [111, 75], fine, 1.1) +
      many(8, (i) => {
        const angle = (i * tau) / 8;
        const pts = sample((t) => polar(centre, 54 * Math.sin(t * Math.PI), angle + 0.58 * (2 * t - 1)));
        return poly(pts, ink, 1.1) + draw(pts, gold, 1.7, 5.8, 0.17 * i);
      }) +
      dot(centre, 3.8, gold)
    );
  },
  // D, A and C. The two readings of DAC both spell 0011.
  25422882() {
    const loop = (x, s) => {
      const pts = sample((t) => [x + s * 25 * Math.sin(t * tau), 59 - 38 * Math.sin(t * Math.PI)]);
      return poly(pts, ink, 1.3) + trace(pts, 4.7, 2.7, true) + target([x, 59], ink, 3.3);
    };
    return (
      loop(58, -1) +
      loop(182, 1) +
      arrow([66, 59], [174, 59], gold, 1.6, 6) +
      guide([58, 69], [58, 128]) +
      guide([182, 69], [182, 128]) +
      each([90, 117], (y, r) =>
        many(4, (i) => {
          const x = 58 + 32 * i;
          return (
            line([x, y], [x + 28, y], i < 2 ? ink : gold, 3) +
            ((r ? [1, 2] : [0, 1]).includes(i) ? step(x + 30, y) : '')
          );
        }),
      ) +
      move(
        ring([72, 90], 5, gold, 1.2) + ring([72, 117], 5, gold, 1.2),
        [
          [0, 0],
          [32, 0],
          [64, 0],
          [96, 0],
          [0, 0],
        ],
        6,
      )
    );
  },
  // Tick positions are the actual eighteen zeros of the two 70-bit words.
  25501869() {
    const gaps = [0, 3, 0, 1, 0, 7, 0, 1, 0, 3, 0, 1, 0, 31, 0, 1, 0];
    const ticks = (arr) => arr.reduce((xs, n) => [...xs, xs.at(-1) + n + 1], [1]);
    const a = ticks(gaps);
    [gaps[5], gaps[13]] = [gaps[13], gaps[5]];
    const b = ticks(gaps),
      x = (n) => 16 + n * 3;
    return (
      rails([33, 117]) +
      each([a, b], (row, i) => each(row, (n) => step(x(n), i ? 117 : 33))) +
      each(a, (n, i) =>
        path('M' + x(n) + ' 42 C' + x(n) + ' 70 ' + x(b[i]) + ' 80 ' + x(b[i]) + ' 108', fine, 0.75, 0.5),
      ) +
      each([5, 13], (j, i) => {
        const k = 18 - j;
        const u = (x(a[j]) + x(a[j + 1])) / 2,
          v = (x(b[k]) + x(b[k + 1])) / 2;
        const arc = sample((t) => [u + (v - u) * t * t * (3 - 2 * t), 33 + 84 * t]);
        return (
          poly(arc, gold, 1.15, 0.8) +
          draw(arc, gold, 2.25, 5, 0.6 * i) +
          each(
            [
              [a, j, 33],
              [b, k, 117],
            ],
            ([row, pos, y]) => line([x(row[pos]) + 2, y], [x(row[pos + 1]) - 2, y], gold, 2.35),
          ) +
          dot([u, 33], 3.2, gold) +
          dot([v, 117], 3.2, gold)
        );
      })
    );
  },
  // The output after each Dyck step contains exactly h copies of the carrier.
  25501959() {
    const heights = [0, 1, 2, 1, 2, 3, 2, 1, 0],
      points = heights.map((h, i) => [16 + i * 26, 91 - 22 * h]);
    return (
      rails([91]) +
      each(
        points,
        ([x, y], i) =>
          guide([x, y], [x, 92]) +
          many(heights[i], (j) => pulse(dot([x, 105 + j * 10], 2.8, gold), 0.3 * i)),
      ) +
      poly(points, ink, 1.5) +
      dots(points, 2.8) +
      trace(points, 6, 3.9)
    );
  },
  // D = 2, K = 2. The two c moves lower the peak residual back towards four.
  25501995() {
    const sizes = [4, 10, 16, 14, 12, 10, 8, 14, 20, 26, 32, 30, 28, 26, 24, 22, 20, 14, 12, 6, 4];
    const pts = sizes.map((n, i) => [16 + i * 10.4, 133 - 3.36 * n]);
    return (
      each([4, 16, 32], (n) => guide([12, 133 - 3.36 * n], [228, 133 - 3.36 * n])) +
      each(pts, ([x, y]) => line([x, y], [x, 133], fine, 0.65, 0.55)) +
      each([16, 18], (i) => line([pts[i][0] + 5.2, 25], [pts[i][0] + 5.2, 135], gold, 1, 0.8, '3 3')) +
      poly(pts, ink, 1.3) +
      dots(pts, 2.3) +
      target(pts[10], gold, 3.1) +
      each([16, 18], (i) => pulse(poly(pts.slice(i, i + 2), gold, 2.6), i / 4)) +
      trace(pts, 7, 3.1)
    );
  },
  // The example in §7, with cumulative marker counts 0,0,0,2,3,3 and 0,0,1,3,3,3.
  25456228() {
    const point = (k, n) => [20 + 40 * k, 116 - 26 * n];
    const top = [0, 0, 0, 2, 3, 3].map((v, k) => point(k, v));
    const bottom = [0, 0, 1, 3, 3, 3].map((v, k) => point(k, v));
    return (
      many(6, (i) => guide([20 + 40 * i, 23], [20 + 40 * i, 128])) +
      many(4, (i) => guide([15, 116 - i * 26], [225, 116 - i * 26])) +
      poly(top, ink, 1.7) +
      dots(top, 3, ink) +
      poly(bottom.slice(1, 5), gold, 1.65) +
      dots(bottom.slice(2, 4), 3.1, gold) +
      each([2, 3], (i) => pulse(line(top[i], bottom[i], gold, 1.35, 1, '2 3'), i * 0.42)) +
      each([top, bottom], (pts, i) =>
        move(
          ring([20, 116], 5 + i * 2.5, i ? gold : ink, 1.25),
          [...pts, ...pts.slice().reverse()].map(([x, y]) => [x - 20, y - 116]),
          7,
        ),
      )
    );
  },
};
