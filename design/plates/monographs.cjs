const { tau, many, each, sample, polar, ink, gold, fine, dot, ring, line, poly, move } = require('../collection.cjs');

module.exports = {
  // Cover example, pp. 1–2. Read clockwise from the top. A spoke joins
  // the two cut positions after the same number of tiles. The two hands
  // advance one tile at a time and align again on the last cut.
  25578116() {
    const history = [...'DDDAADCAACCC'];
    const rows = [{ D: '0', A: '0', C: '11' }, { D: '00', A: '1', C: '1' }];
    const words = rows.map(row => history.map(c => row[c]).join(''));
    if (words[0] !== words[1]) throw new Error('The printed words must coincide');
    const cuts = rows.map(row => {
      const ends = [0];
      for (const c of history) ends.push(ends.at(-1) + row[c].length);
      return ends;
    });
    const point = (r, k) => polar([120, 75], r, tau * (k / words[0].length - 0.25));
    const cord = (a, b) => sample(t => point(32 + 26*t, a + (b-a)*t*t*(3-2*t)), 48);
    const hand = (r, marks, color) => {
      const start = point(r, 0);
      const offsets = marks.map(k => point(r, k).map((v, i) => v - start[i]));
      return move(dot(start, 3.7, color) + ring(start, 6, color, 1.1), offsets, 9, 'ease-in-out');
    };
    return ring([120,75], 58, fine, .8) + ring([120,75], 32, fine, .8) +
      each([...words[0]], (bit,i) =>
        line(point(63,i), point(66,i), fine, .85) +
        (bit === '1' ? dot(point(68,i+.5),2.1) : ring(point(68,i+.5),2.1,ink,1.1))) +
      many(history.length, i => {
        const a = cuts[0][i], b = cuts[1][i];
        return poly(cord(a,b), i ? ink : gold, i ? 1.1 : 1.8, .84) +
          dot(point(32,a),1.9) + dot(point(58,b),2,gold);
      }) +
      hand(32,cuts[0],ink) + hand(58,cuts[1],gold);
  },
};
