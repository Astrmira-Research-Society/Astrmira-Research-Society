const {
  range, many, each, sample, polar, tau, ink, gold, fine, line, poly, dot, dots,
  ring, guide, target, grid, band, box, arrow, trace, fade, move, draw,
} = require('../collection.cjs');

module.exports = {
  // A walk spends time inside the finite branches before exiting the box.
  25759031() {
    const pt = (x,y) => [15 + 14*x, 12 + 14*y];
    const main = [[0,5],[2,5],[2,4],[5,4],[5,6],[7,6],[7,5],[9,5],[9,3],[12,3],[12,4],[15,4]];
    const branches = [
      [[2,4],[2,1],[4,1],[4,2],[6,2],[6,0]], [[2,2],[0,2],[0,3]],
      [[5,6],[5,8],[3,8],[3,7],[1,7],[1,9]], [[6,2],[6,3],[7,3]],
      [[9,3],[9,1],[11,1],[11,0]], [[9,5],[9,7],[8,7],[8,9],[10,9]],
      [[9,7],[11,7],[11,6],[13,6],[13,8],[15,8]], [[12,3],[14,3],[14,1],[13,1]],
    ];
    const path = arr => arr.map(p => pt(...p));
    const detour = i => [...branches[i], ...branches[i].slice(0,-1).reverse()];
    const walk = [...main.slice(0,2),...detour(0),...main.slice(3,7),...detour(5),...main.slice(8)];
    return grid(15,12,210,126,15,9) + each(branches, b =>
      poly(path(b), ink, 1.3, .78) + dots(path(b), 2.5)) +
      poly(path(main), gold, 1.9) + dots(path(main), 2.9, gold) +
      target(pt(0,5)) + target(pt(15,4)) + trace(path(walk), 11, 4.3);
  },

  // Only the bonds crossing the stepped boundary contribute to its area.
  25759400() {
    const edge = [5,5,4,4,6,6,5], pt = (x,y) => [21+22*x,9+22*y];
    const crossings = [];
    const bonds = many(7, y => many(10, x => {
      const left = x < edge[y];
      const bond = (i,j) => {
        const cut = left !== (i < edge[j]);
        const a = pt(x,y), b = pt(i,j);
        if (cut) crossings.push([(a[0]+b[0])/2,(a[1]+b[1])/2]);
        return line(a,b,cut ? gold : ink,cut ? 2.2 : 1,cut ? 1 : .36);
      };
      return (x<9 ? bond(x+1,y) : '') + (y<6 ? bond(x,y+1) : '');
    }));
    const border = edge.flatMap((x,y) => [pt(x-.5,y-.5),pt(x-.5,y+.5)]);
    border[0][1]=3;
    border.at(-1)[1]=147;
    return bonds + poly(border,gold,1,.8,'2 3') +
      many(7,y => many(10,x => dot(pt(x,y),2.1+((x*19+y*7+x*y)%9)*.22,ink,x<edge[y]?1:.55))) +
      each(crossings,(p,i) => dot(p,2.6,gold) + fade(ring(p,6,gold),[.24,1,.24],4,-.27*i));
  },

  // Two drifting populations and the common rank used in restacking.
  25759402() {
    const population = (x,w,h) => many(7, i => {
      const profile = sample(t => [x+w*(t-.5),114-4*i-h*(1+i*.06)/(1+12*(t-.5)**2)**4],70);
      return poly(profile,i===6 ? gold : ink,i===6 ? 1.8 : 1,.42+.09*i);
    });
    const drift = (sign,shape) => move(shape,[[0,0],[sign*13,0],[0,0]],7);
    return many(7,i => guide([9,114-4*i],[231,114-4*i])) +
      drift(-1,population(76,110,55)) + drift(1,population(161,112,36)) +
      line([18,121],[222,121],fine) + arrow([111,132],[55,132]) + arrow([129,132],[185,132]) +
      guide([120,16],[120,135]);
  },

  // T2K proton excess thresholds: nested tail fractions and certified gains.
  25759442() {
    const edges = [100,200,300,500], x = a => 17+.36*a;
    const gain = [14.176,44.595,65.416,111.104];
    const step = [[17,131],...edges.flatMap((a,i) => [[x(a),131-(gain[i-1]||0)],[x(a),131-gain[i]]]),[225,131-gain[3]]];
    return many(5,i => guide([17,131-i*28],[225,131-i*28])) +
      each([31.73,18.96,10.94,3.35],(h,i) => {
        const y = 131-h*3.4, a=x(edges[i]), e=[1.64,1.56,1.29,.65][i]*3.4;
        return band(a-11,y,22,131-y,ink,.18) + box(a-11,y,22,131-y,ink,1.1,.85) +
          line([a,y-e],[a,y+e],ink,1.6) + dot([a,y],2.6);
      }) + line([17,131],[225,131],ink) + poly(step,gold,2) + trace(step,7,3.9);
  },

  // Schematic central Ehrhart roots in the open strip, with the forced root at −1.
  25759500() {
    const center = [120,75], r=62;
    const roots = n => range(n,i => {
      const a=tau*(i+.5)/n;
      return polar(center,r*(1-(1.4+1.8*Math.abs(Math.sin(a)))/n),a);
    });
    return many(2,i => {
      const x = 120+(2*i-1)*r;
      return band(x-8*i,9,8,132,ink,.08)+line([x,9],[x,141],ink,1.2);
    }) + guide([14,75],[226,75]) + guide([120,7],[120,143]) +
      ring(center,r,fine,1.2,.8) + each([8,20,46],(n,i) =>
        fade(dots(roots(n),3.2-.36*i,i===2 ? gold : ink),[.25,1,.25],6,-2*i,.47+i*.25)) +
      box(116,71,8,8,gold,1.8) + dot(center,1.6,gold);
  },

  // Proposal nodes 4 and 5 carry the same ID. Only their parent columns differ.
  25759513() {
    const rows = [[0,1,2,3,2,4,1],[0,1,2,2,3,5,1]];
    return each(rows,(parents,row) => {
      const y=row ? 93 : 57, side=row ? 1 : -1;
      const pt=i => [22+28*i,y];
      const accepted = [0,1,2,row?4:5];
      return each(parents,(parent,j) => {
        const to=j+1, active=accepted.includes(to);
        const arc=sample(t => [22+28*(parent+(to-parent)*t),y+side*(10+5*(to-parent))*4*t*(1-t)],30);
        return poly(arc,active?gold:ink,active?1.8:1,active?1:.55) + (active ? draw(arc,gold,3,5,-j*.4) : '');
      }) + many(8,i => {
        const p=pt(i), active=accepted.includes(i);
        return dot(p,3.5,active?gold:ink) + (i===4 || i===5 ? ring(p,7,active?gold:ink,1.3) : '');
      });
    }) + many(8,i => guide([22+28*i,66],[22+28*i,84])) +
      line([162,65],[134,85],gold,1.35) + line([134,65],[162,85],ink,1.15);
  },
};
