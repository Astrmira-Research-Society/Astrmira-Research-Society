const {
  cos, PI, tau, range, many, each, sample, mid, polar, ink, gold, fine,
  line, poly, dot, dots, ring, guide, target, grid, trace, draw, fade, move,
} = require('../collection.cjs');

module.exports = {
  // R1, with m = 2. The four generators and five gains on each of their six joins.
  25720880() {
    const v = [[21, 93], [99, 15], [218, 69], [133, 136]];
    const join = (i, j) => {
      const a = v[i], b = v[j];
      const points = range(5, k => mid(a, b, 1 / (1 + 2 ** (2 - k))));
      const c = j === 3 ? gold : ink;
      return line(a, b, c, 1, 0.76) + dots(points, 2.6, c) +
        fade(ring(points[2], 6.3, c), [0.2, 1, 0.2], 4.8, -0.65 * (i + j));
    };
    const walk = [v[0],v[1],v[3],v[2],v[0]];
    return each(v, (_, i) => many(i, j => join(j, i))) +
      each(v, p => ring(p, 7, ink, 1.15) + dot(p, 3.9)) + trace(walk, 8, 3.7, true);
  },

  // A tidal deformation and a radial profile with an internal discontinuity.
  25720944() {
    const center = [80, 75];
    const layer = i => {
      const r = 11 + i * 5.2;
      return sample(t => polar(center, r * (1 + (0.06 + i * 0.016) * cos(2 * tau * t)), tau * t), 80);
    };
    const profile = [[155, 27], [164, 28], [174, 32], [181, 40], [181, 66], [192, 71], [200, 78], [207, 89], [215, 104], [220, 124]];
    const smooth = sample(t => [155 + t * 65, 27 + 18 * t * t + 56 * t ** 3 + 23 / (1 + Math.exp(32 * (0.41 - t)))]);
    return many(11, i => poly(layer(i), i === 5 ? gold : ink, i === 5 ? 2 : 1, i === 5 ? 1 : 0.36 + i * 0.052)) +
      guide([5, 75], [155, 75]) + guide([80, 11], [80, 140]) +
      line(center, [122, 75], gold, 1.6) + trace(layer(5), 8, 3.2, true) +
      guide([122, 75], [181, 40]) + poly(smooth, ink, 1.55) + poly(profile, gold, 1.65) +
      dots([profile[3],profile[4]], 3.2, gold) + trace(smooth, 7, 3);
  },

  // Rays reaching the same observer through two images of one source.
  25721006() {
    const s = [18, 59], lens = [123, 75], observer = [221, 75];
    const upper = [123, 22], lower = [123, 117];
    const arc = (p, r, theta, length) =>
      sample(t => polar(p, r, theta + (t - 0.5) * length), 38);
    return many(9, i => ring(lens, 7 + i * 5.75, fine, 0.85, 0.78, 6 + i * 4.85)) +
      guide(s, observer) + guide([123, 9], [123, 137]) +
      each([upper, lower], (p, i) => {
        const theta = i ? PI / 2 : -PI / 2, radius = Math.abs(p[1] - 75);
        const ray = [s,p,observer];
        return many(4, k => poly(arc(lens, radius + k * 2.35 - 3.5, theta, (i ? 0.98 : 1.58) - 0.04 * k),
          gold, 1.5, k === 2 ? 1 : 0.59)) +
          poly(ray, ink, 1.45) + draw(ray, gold, 1.9, 6, -i * 0.24) + dot(p, 3.2, gold);
      }) + target(lens, ink, 3.6) + target(s) + dot(observer, 3.4);
  },

  // Section 10.7. The second traversal returns to the junction four steps later.
  25721008() {
    const p = ([x, y]) => [24 + 19 * x, 18 + 19 * y];
    const tail = [[8,3],[7,3],[7,4],[6,4],[6,5],[5,5],[5,4],[4,4],[4,3],[3,3],[3,2],[2,2],[2,3],[1,3],[1,4],[0,4]].map(p);
    const square = [[8,3],[9,3],[9,2],[8,2],[8,3]].map(p);
    const route = [...square.slice(0,4), ...tail];
    const clock = (path, c, offset) => {
      const points = path.map(([x,y]) => [x + offset,y + offset]);
      const start = points[0];
      const positions = [...points,...range(route.length - path.length + 2, () => points.at(-1))];
      return poly(points,c,1.6) + move(dot(start,3.7,c),positions.map(([x,y]) =>
        [x - start[0], y - start[1]]), 7, 'linear');
    };
    return grid(24,18,190,114,10,6) + dots(route,2.35,fine) +
      ring(tail[0],8,gold,1.15) + clock(tail,ink,-1.7) + clock(route,gold,1.7);
  },

  // The 21-element block, then a conjugate string narrowing around a vertical segment.
  25721010() {
    const chains = range(3, i => range(7, j => [21 + 21 * i, 21 + 18 * j]));
    const roots = range(10, i => [164 + 6 * cos((i - 4.5) * 0.82), 75 + (i - 4.5) * 12]);
    return each(chains, (chain,i) =>
      poly(chain,ink,1.2) + dots(chain,2.75) +
      fade(dots(chain,3.2,gold),[0,1,0,0],5,-1.1*i,0.13)) +
      line([90,75],[224,75],fine,1.1) + line([118,13],[118,137],fine,1.1) +
      guide([154,12],[154,138]) + guide([174,12],[174,138]) +
      many(8, i => line([96+16*i,72],[96+16*i,78],fine)) +
      each(roots, ([x,y]) => {
        return move(ring([x,y],3.25,gold,1.6),[[0,0],[164-x,0],[0,0]],6);
      }) + dots([[99,75],[139,75],[206,75]],3);
  },

  // K4,4. A spanning 2-factor is either one eight-cycle or two four-cycles.
  25721012() {
    const row = x => range(4, i => [x, 21 + i * 36]);
    const a = row(35), b = row(205);
    const cycle = [a[0],b[1],a[2],b[3],a[3],b[2],a[1],b[0],a[0]];
    const pairs = many(2, i => {
      const k = 2*i;
      return poly([a[k],b[k],a[k+1],b[k+1],a[k]],gold,2);
    });
    return each(a, u => each(b, v => line(u,v,fine,0.9,0.48))) +
      fade(poly(cycle,ink,2),[1,1,0.18,0.18,1],7,0,1) +
      fade(pairs,[0.09,0.09,1,1,0.09],7,0,0.14) +
      each(a, p => target(p,ink,3.2)) + each(b,p => target(p,gold,3.2));
  },
};
