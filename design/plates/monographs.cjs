const { many, each, sample, tau, ink, gold, fine, dot, ring, poly, move, fade, path } = require('../collection.cjs');
const { sin, cos, PI } = Math;

// Each row traverses a ribbon. Its outer edge is parametrized by output
// position, and each small bead marks one cut in the cover example (pp. 1–2).
module.exports = {
  25578116() {
    const history = [...'DDDAADCAACCC'];
    const rows = [{ D: '0', A: '0', C: '11' }, { D: '00', A: '1', C: '1' }];
    const words = rows.map(row => history.map(c => row[c]).join(''));
    if (words[0] !== words[1]) throw new Error('The printed words must coincide');

    const ribbon = (side, t, v) => {
      const width = sin(PI*t);
      const x = 84*(2*t-1) + 31*v*width;
      const y = side*(45+17*v)*sin(tau*t+.39*v*width);
      return [120 + x*cos(.22) + y*sin(.22), 75 + y*cos(.22) - x*sin(.22)];
    };
    const star = ([x,y], r) => path(
      'M'+x+' '+(y-r)+'q0 '+r+' '+r+' '+r+'q-'+r+' 0 -'+r+' '+r+
      'q0 -'+r+' -'+r+' -'+r+'q'+r+' 0 '+r+' -'+r,
      gold, 1.25
    ) + dot([x,y], r*.35, gold);

    const threads = each(rows, (row, k) => {
      const side = k ? 1 : -1;
      const color = k ? gold : ink;
      const edge = t => ribbon(side, t, 1);
      const cuts = [0];
      for (const c of history) cuts.push(cuts.at(-1) + row[c].length / words[k].length);
      const strands = many(12, i => {
        const v = i/5.5-1;
        return poly(sample(t => ribbon(side,t,v), 92), i===11 ? color : fine,
          i===0 || i===11 ? 1.15 : .69, i===0 || i===11 ? 1 : .69);
      });
      const beads = each(cuts.slice(1,-1), t => dot(edge(t), 2.1, color));
      // Both shuttles read the same tile each beat. A two-bit word travels
      // twice as far in the parameter as a one-bit word. Rest at the join.
      const offsets = sample(t => {
        const beat = Math.min(history.length, t * (history.length+1));
        const i = Math.min(history.length-1, Math.floor(beat)), f = beat-i;
        const u = cuts[i]+(cuts[i+1]-cuts[i])*f*f*(3-2*f);
        return edge(u).map((v,j) => v-edge(0)[j]);
      }, (history.length+1)*9);
      return strands + beads + move(dot(edge(0), 3.7, color) + ring(edge(0), 5.6, color, 1), offsets, 9.1, 'linear');
    });
    const start = ribbon(1,0,0), end = ribbon(1,1,0);
    return threads + star(start, 7) + star(end, 9) +
      fade(ring(end, 12, gold, .85), [...Array(11).fill(0), .1, .95, 0], 9.1);
  },
};
