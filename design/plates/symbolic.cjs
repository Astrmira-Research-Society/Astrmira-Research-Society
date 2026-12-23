const {
  tau, sin, cos, range, many, each, polar, sample,
  ink, gold, fine, line, poly, dots, dot, ring, axis, guide, target, draw, trace, move, fade,
} = require('../collection.cjs');

const light = (body, i, period = 6) => fade(body, [0.23, 1, 1, 0.23], period, -period * i, 0.95);
const tick = (x, y, r, c = ink) => line([x, y - r], [x, y + r], c, 1.25);
const sweep = (x, y, w, h) =>
  move(line([x, y], [x, y + h], gold, 1.3) + dots([[x, y], [x, y + h]], 2.6, gold),
    [[0, 0], [w, 0], [0, 0]], 7.2);

module.exports = {
  // A cut through an expanding substitution. Each input position fans out
  // to its children under 0 -> 01 and 1 -> 0. Generations read left to right.
  25570578() {
    let word = '010', body = '';
    const x = (i, n) => 17 + 206 * (i + 0.5) / n;
    for (let j = 0; j < 5; j++) {
      const y = 24 + j * 25, next = word.replace(/./g, (c) => c === '0' ? '01' : '0');
      let k = 0;
      body += axis(13, y, 214);
      const row = each([...word], (c, i) => {
        const a = [x(i, word.length), y];
        const edges = j === 4 ? '' : many(c === '0' ? 2 : 1, () =>
          line(a, [x(k++, next.length), y + 25], fine, 1, 0.75));
        return edges + (c === '0' ? dot(a, 2.7) : ring(a, 3.1, gold, 1.6));
      });
      body += light(row, 1 - j / 5);
      word = next;
    }
    return body;
  },

  // At d = 1 the visible rate saturates at a = 1/2. The other rate stays zero.
  25570641() {
    const fast = [[20, 119], [115, 30], [220, 30]];
    const slow = [[20, 119], [220, 119]];
    const cursor = range(21, i => [10 * i, -89 * Math.min(10 * i / 95, 1)]);
    return (
      many(5, i => line([20, 30 + i * 22.25], [220, 30 + i * 22.25], fine, 0.7, 0.36)) +
      line([20, 15], [20, 128], fine, 1.1) + axis(20, 119, 200, 20) +
      guide([115, 30], [115, 119]) + target([115, 30], ink, 3.1) +
      poly(fast, ink, 1.8) + poly(slow, gold, 1.8) +
      move(dot([20, 119], 4), [...cursor, ...cursor.slice(0, -1).reverse()], 8, 'linear') +
      move(dot([20, 119], 3.6, gold), [[0, 0], [200, 0], [0, 0]], 8, 'linear') +
      dots([[20, 119], [220, 119]], 2.8, gold) + dot([220, 30], 2.8)
    );
  },

  // Each panel gives one of the four minimal tables. For DAC the upper
  // cuts are after 1 and 2, the lower cuts after 2 and 3. Both spell x01y.
  25422882() {
    return many(4, j => {
      const x = 23 + (j % 2) * 110, y = 36 + Math.floor(j / 2) * 74;
      const word = [j >> 1, 0, 1, j % 2];
      return each(word, (bit, i) => {
        const u = x + 19 * i + 9.5;
        return guide([u, y - 13], [u, y + 13]) +
          each([-13, 13], dy => bit ? dot([u, y + dy], 3.1) : ring([u, y + dy], 3, ink, 1.4));
      }) + each([[0, 1, 2, 4], [0, 2, 3, 4]], (cuts, row) => {
        const v = y + (row ? 24 : -24);
        return many(3, k => {
          const c = k === 1 ? gold : fine;
          const a = x + cuts[k] * 19 + 2, b = x + cuts[k + 1] * 19 - 2;
          return poly([[a, v], [b, v]], c, 1.7) + tick(a, v, 2.4, c) + tick(b, v, 2.4, c);
        });
      }) + light(line([x + 28.5, y - 8], [x + 47.5, y + 8], gold, 1.7), j / 4);
    });
  },

  // The moving cut leaves pieces of two powers unread while the third
  // grows in the part of the queue that has already been rewritten.
  25570855() {
    const arc = (r, a, b) => sample(t => polar([120, 75], r, (a + (b - a) * t) * tau));
    const bands = [[0.02, 0.29], [0.31, 0.62], [0.64, 1]];
    return ring([120, 75], 60, fine, 0.8, 0.5) +
      many(48, i => line(polar([120, 75], 63, tau * i / 48),
        polar([120, 75], i % 4 ? 65 : 68, tau * i / 48), fine, 0.85, 0.7)) +
      each(bands, ([a, b], i) => {
        const c = i === 2 ? gold : ink;
        return many(4, j => poly(arc(35 + j * 5, a, b), c, 1.15, 0.35 + j * 0.2)) +
          draw(arc(55, a, b), c, 2.5, 6, -i * 2) +
          line(polar([120, 75], 29, b * tau), polar([120, 75], 58, b * tau), c, 1) +
          dot(polar([120, 75], 29, b * tau), 2.4, c);
      }) + trace(arc(22, 0, 1), 6, 3, true);
  },

  // Rank three, marks 1 and 2. Each generator contributes two loops:
  // one at height zero and the other at its own marked height.
  25570847() {
    const base = [[36, 75], [120, 75], [204, 75]];
    return axis(12, 75, 216) + poly(base, ink, 1.6) + each([1, -1], (s, j) => {
      const loop = x => sample(t => [x + 19 * sin(t * tau), 75 + s * 23 * (1 - cos(t * tau))]);
      const x = base[j + 1][0], c = j ? gold : ink;
      return guide([36, 75 + s * 46], [x, 75 + s * 46]) +
        each([36, x], u => poly(loop(u), c, 1.65) + dot([u, 75 + s * 46], 2.8, c)) +
        trace([base[0], ...loop(x), base[0], ...loop(36)], 7 + j, 3, true);
    }) + dots(base, 3.8);
  },

  // A scorer flips the first violation only. The state on the middle line
  // stays high, even at the second and third alarms.
  25570845() {
    const row = (word, y) => {
      const steps = [...word].flatMap((bit, i) => {
        const v = y - 17 * Number(bit);
        return [[18 + 12 * i, v], [30 + 12 * i, v]];
      });
      return axis(18, y, 204) + poly(steps, ink, 1.6);
    };
    return each([5, 10, 14], (i, j) => {
      const x = 24 + i * 12;
      return guide([x, 16], [x, 134]) + dot([x, 73], 3, j ? ink : gold);
    }) + row('01100001100011000', 40) + row('01100101100011000', 125) +
      poly([[18, 86], [78, 86], [78, 73], [222, 73]], gold, 1.7) +
      light(poly([[78, 125], [78, 108], [90, 108], [90, 125]], gold, 2.6), 0) +
      sweep(18, 16, 204, 118);
  },

  // Two parses of P0 P1 P0 at m=2, clipped at the edges of this window.
  25570869() {
    const word = '10100101001010100';
    const x = i => 18 + 12 * i;
    return each([0, 5, 12, 17], i => guide([x(i), 36], [x(i), 114])) +
      each([...word], (bit, i) => bit === '1' ? dot([x(i) + 6, 75], 3) : ring([x(i) + 6, 75], 2.8, ink, 1.1)) +
      each([[0, 8, 9, 12, 20], [-5, 3, 4, 5, 13, 16, 17]], (cuts, row) =>
        many(cuts.length - 1, j => {
          const a = x(Math.max(0, cuts[j])), b = x(Math.min(17, cuts[j + 1]));
          const h = (row ? 1 : -1) * (14 + 4.5 * (cuts[j + 1] - cuts[j]));
          const arc = sample(t => [a + t * (b - a), 75 + h * sin(t * Math.PI)]);
          return poly(arc, row ? gold : ink, 1.45) + dot([a, 75], 1.8, row ? gold : ink);
        }),
      ) + sweep(18, 50, 204, 50);
  },

  // The jth frame is indexed by the exponent of two dividing j.
  25458838() {
    const x = j => 8 + 7 * j;
    const level = j => Math.log2(j & -j);
    return axis(11, 112, 218) + many(5, k => {
      const y = 97 - 18 * k;
      const nodes = range(31, i => i + 1).filter(j => level(j) === k);
      const c = k > 2 ? gold : ink;
      return light(each(nodes, j => {
        const p = [x(j), y];
        const branches = k === 0 ? '' : each([-1, 1], s =>
          line(p, [x(j + s * 2 ** (k - 1)), y + 18], fine, 1.1));
        return branches + line(p, [x(j), 112], c, 1, 0.55) + dot(p, 2.1 + 0.42 * k, c);
      }), 1 - k / 5);
    }) + move(dot([15, 121], 3.4, gold), [[0, 0], [210, 0], [0, 0]], 9);
  },

  // Seven parallel rank thresholds vs three adaptive queries. Example q = 5.
  25422772() {
    const at = (level, i) => [120 + (i + 0.5 - 2 ** level / 2) * 26 * 2 ** (3 - level), 22 + 25 * level];
    const answer = [at(0, 0), at(1, 1), at(2, 2), at(3, 5)];
    return many(3, l => many(2 ** l, i => {
      const p = at(l, i);
      return poly([at(l + 1, i * 2), p, at(l + 1, i * 2 + 1)], ink, 1.25, 0.83) + dot(p, 2.8);
    })) + dots(range(8, i => at(3, i)), 2.9) + target(answer[3]) +
      poly(answer, gold, 1.8) + trace(answer, 6, 3.5) +
      axis(29, 124, 182) + many(7, i => {
        const p = [42 + i * 26, 124];
        return i < 5 ? light(dot(p, 3.6, gold), 1 - i / 7) : ring(p, 3.5, ink, 1.3);
      });
  },

  // Cross-sections of a suspension. The marked orbit makes three turns
  // before returning to the same point of the section.
  25570867() {
    const point = (a, b) => [(81 + 21 * cos(b)) * cos(a) + 120, (81 + 21 * cos(b)) * sin(a) * 0.46 + 75 + 19 * sin(b)];
    const orbit = sample(t => point(3 * t * tau, t * tau), 192);
    return many(28, i => poly(sample(t => point(i * tau / 28, t * tau)), fine, 0.8, 0.55)) +
      many(6, i => poly(sample(t => point(t * tau, i * tau / 6), 80), fine, 0.7, 0.42)) +
      poly(orbit, ink, 1.35) + trace(orbit, 11, 3.3, true) +
      poly(sample(t => point(0, t * tau)), gold, 1.5) + dots(range(3, i => point(0, tau * i / 3)), 2.8, gold);
  },

  // Heights of the four ten-bit blocks in Figure 1. Only the accepting
  // block visits height 2 at the first step, despite its zero net change.
  25570871() {
    const y = h => 75 - h * 4;
    const walk = word => {
      let h = 0;
      return [[20, y(0)], ...[...word].map((b, i) => [40 + 20 * i, y(h += b === '1' ? 2 : -3)])];
    };
    const path = walk('1110001110');
    return each([-8, 2, 12], h => guide([13, y(h)], [227, y(h)])) +
      each(['0100001110', '0111001110', '0111111110'], word => poly(walk(word), fine, 1.15, 0.86)) +
      each([40, 140], x => guide([x, 16], [x, 134])) +
      poly(path, ink, 1.7) + dots(path, 2.3) + target(path[1], gold, 3) + trace(path, 6, 3.3);
  },
};
