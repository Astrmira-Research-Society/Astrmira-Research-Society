const {
  PI, ink, gold, fine, each, many, range, sample, polar, mid,
  line, poly, loop, dots, dot, target, ring, guide, box, band, fade, trace, draw,
} = require('../collection.cjs');

module.exports = {
  // B and Q. The moving dots follow balanced circuits through every edge.
  25628962() {
    const B = [[19,42],[19,108],[60,75],[101,42],[101,108]];
    const Q = [[133,75],[177,24],[177,53],[221,75],[177,126]];
    return each([[B,[0,1,2,3,4,2,0]], [Q,[0,1,3,2,0,3,4,0]]], ([points, order]) => {
      const route = order.map(i => points[i]);
      return poly(route, ink, 1.45) + dots(points, 3.15) +
        each(points.filter((_,i) => order.slice(1).filter(j => j === i).length === 2),
          p => ring(p, 6.5, gold, 1.1)) + trace(route, 6, 3.35, true);
    });
  },

  // The first variation shifts mass outwards within each half of the Cantor set.
  25629005() {
    let layer = [[15, 210]];
    let art = '';
    for (let k = 0; k < 5; k++) {
      const y = 23 + k * 26;
      art += each(layer, ([x, w], i) => {
        const outer = k === 2 && (i === 0 || i === 3);
        const split = k < 4 ? each([1,5], j =>
          line([x + w/2, y], [x + w*j/6, y+26], fine, 1.05, 0.64)) : '';
        return split + line([x,y],[x+w,y],outer ? gold : ink,outer ? 4.2 : 2.3) +
          (outer ? fade(band(x, y-7, w, 14, gold, 0.32), [0,1,1,0], 5) : '');
      });
      layer = layer.flatMap(([x,w]) => [[x,w/3],[x+2*w/3,w/3]]);
    }
    return art + each([50,190], x => {
      const sign = x < 120 ? -1 : 1;
      const path = sample(t => [x + sign * (t - 0.5) * 140/3, 75 - 11*Math.sin(PI*t)]);
      return poly(path, gold, 1, 0.85, '2 3') + draw(path, gold, 2, 5);
    });
  },

  // Compare free and wired boundary conditions at the same central edge.
  25629011() {
    return each([64,176], (x,wired) => {
      const grid = range(81, i => [x + 12*(i%9-4), 27 + Math.floor(i/9)*12]);
      const boundary = grid.filter(([a,b]) => Math.abs(a-x) === 48 || Math.abs(b-75) === 48);
      const routes = [[36,37,46,47,38,39,40],[41,32,33,24,25,16,17],[66,57,56,55,64,63],[13,22,23,14,5],[50,51,60,61,70,69,78]];
      return dots(grid, 1.1, fine, 0.65) + box(x-24,51,48,48,fine,0.85,0.6,'2 3') +
        each(routes, a => poly(a.map(j => grid[j]), ink, 1.35)) +
        (wired ? box(x-48,27,96,96,gold,1.35) + dots(boundary,1.9,gold)
          : dots(boundary,1.8,ink)) +
        line(grid[40], grid[41], gold, 2.6) + dots([grid[40],grid[41]], 3, gold) +
        fade(ring([x+6,75], 11, gold),[1,0.1,1],4,-2*wired);
    });
  },

  // Figure 1, target 2781886887755791. Paired step profiles in drawing units.
  25629015() {
    const archived = [156,155,146,155,160,150,147,153,151,146,146,149,152,68,69,25,96,138,153,153,151,148,151,153,150,156,149,149,152,144,150,150,143,156,147];
    const paired = [156,155,145,155,160,150,148,152,152,145,147,149,148,121,151,131,143,147,154,162,155,145,152,153,150,156,149,149,152,144,150,150,143,156,147];
    const plot = values => values.flatMap((v,i) => [[15+6*i,0.8*v],[21+6*i,0.8*v]]);
    const before = plot(archived), after = plot(paired);
    return guide([15,120],[225,120]) + guide([117,12],[117,140]) +
      fade(band(93,16,30,119, gold, 0.18),[0.2,1,1,0.2],6) +
      poly(before, ink, 1.45) + poly(after, gold, 1.6) +
      dot([108,20], 3.1) + target([96,96.8],gold,2.6) + draw(after,gold,2.3,6);
  },

  // The opening eight-cycle. Each matching closes a different private path.
  25629014() {
    const v = [[69,53],[98,19],[142,19],[171,53],[171,97],[142,131],[98,131],[69,97]];
    const paths = [[v[0],[26,52],[49,18],v[1]],[v[3],[212,40],[212,110],v[4]],
      [v[2],[120,75],v[6]],[v[5],[43,134],v[7]]];
    return loop(v, fine, 1.1, 0.8) +
      each(paths, p => poly(p,ink,1.5) + dots(p.slice(1,-1),3.2)) +
      many(2, k => fade(many(4, j => line(v[2*j+k],v[(2*j+k+1)%8],gold,2.5)) +
        poly(paths[k],gold,2.1), [1,1,0,0,1], 6, -3*k, 1-k)) +
      each(v, p => ring(p, 3.4, ink, 1.6));
  },

  // Figure 1, perceptual quality. Curves cross between 12 and 13 candidates.
  25629010() {
    const history = [174.7,149.7,134,123.5,116.5,111.9,109.1,107.5,106.9,107,107.6,108.6,109.8,111.3,112.9,114.6,116.4,118.2,120.1,121.9,123.7,125.4,127.1,128.7,130.2,131.6,132.9,134,134.9];
    const combined = [184.9,162.4,147.4,136.7,128.8,122.9,118.4,114.9,112.3,110.4,109,108,107.4,107,107,107.1,107.4,107.9,108.6,109.3,110.2,111.1,112.2,113.3,114.4,115.6,116.8,118,119.2];
    const plot = series => series.map((y,i) => [22+7*i, 29 + (y-107)*1.25]);
    const a = plot(history), b = plot(combined);
    return each(a,(p,i) => line(p, b[i], fine, 1.15, 0.8)) +
      poly(a,ink,1.75) + dots(a,1.75) + poly(b,gold,1.6) + dots(b,1.6,gold) +
      ring(mid(a[10],a[11]), 8, gold) + guide([95.5,40],[95.5,128]) + trace(b,8,3.3);
  },

  // Seven threshold comparisons and an unsplit eighth recoil band.
  25629007() {
    const origin = [25,75];
    const ray = (r,t) => polar(origin, r, t, 0.54*r);
    const arc = (r,lo,hi) => sample(t => ray(r,lo+t*(hi-lo)),28);
    const cuts = range(7, j => ray(59+j*18, -0.43+0.12*j));
    return guide([13,75],[230,75]) +
      each([-0.64,0.64], t => line(origin,ray(200,t),fine,1,0.7)) +
      each(cuts, (p,i) => {
        const r = 59 + 18*i, a = -0.43 + 0.12*i;
        return poly(arc(r,-0.64,a),gold,1.65) + poly(arc(r,a,0.64),ink,1.1) +
          dot(p,2.55,gold);
      }) + poly(arc(185,-0.64,0.64),ink,1.5) + target(origin) + trace(cuts,7,3.6);
  },
};
