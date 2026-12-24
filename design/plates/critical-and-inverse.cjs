const {
  PI, ink, gold, fine, each, many, range, sample, add, sin, cos, exp,
  line, poly, dots, dot, target, ring, box, band, guide, links, draw, fade, move, trace,
} = require('../collection.cjs');

module.exports = {
  // An arm from the marked origin reaches the boundary of the outer box.
  25609413() {
    const cell = ([x, y]) => [120 + 10 * x, 75 + 10 * y];
    const arm = [[0,0],[0,-1],[2,-1],[2,-2],[1,-2],[1,-3],[4,-3],[4,-2],[5,-2],[5,-4],[6,-4]].map(cell);
    const branches = [
      [[0,0],[-2,0],[-2,2],[-4,2],[-4,3],[-5,3]],
      [[-2,0],[-2,-2],[-4,-2],[-4,-4],[-3,-4]],
      [[-4,-2],[-5,-2],[-5,-1]],
      [[0,0],[0,3],[2,3],[2,4],[3,4]],
      [[0,2],[-1,2],[-1,4],[-3,4]],
      [[2,-1],[2,1],[4,1],[4,2],[5,2]],
      [[4,-3],[4,-5],[2,-5]],
    ];
    return (
      dots(range(169, (i) => cell([i % 13 - 6, Math.floor(i / 13) - 6])), 0.8, fine, 0.5) +
      each([2,4,6], (r) => box(120 - 10*r, 75 - 10*r, 20*r, 20*r, fine, 0.9, 0.65)) +
      each(branches, (b) => poly(b.map(cell), ink, 1.45) + dot(cell(b.at(-1)), 2.3)) +
      poly(arm, ink, 1.5) + draw(arm, gold, 2.3, 5) + target(arm[0]) + dot(arm.at(-1), 3, gold)
    );
  },

  // GAMA 49042. The two [O III] step profiles from Figure 1 in drawing units.
  25609487() {
    const profiles = [
      [47, 48, 46, 45, 46, 48, 43, 46, 45, 46, 45, 47, 45, 47, 46, 46, 48, 46, 47, 47, 49, 42, 42, 38, 39, 35, 40, 43, 45, 43, 47, 46, 48, 49, 47, 44, 44, 44, 46, 50, 49, 46, 50, 46, 48, 45, 47, 47, 46, 48, 46, 48, 45, 47, 47, 44, 45, 47, 44, 48, 45, 49, 44, 45, 46, 48, 47, 47, 48, 46, 49, 46, 49, 47, 47, 46, 46, 51, 43, 48, 50, 46, 48, 45, 45, 49, 46, 46, 48, 45, 49, 41, 45, 49, 48, 45, 47, 43, 46, 47, 47, 49, 48, 45, 47, 48, 47, 44, 46, 48, 47, 46, 48, 48, 46, 46, 47, 47, 44, 37, 30, 21, 14, 19, 27, 34, 39, 45, 47, 50, 47, 46, 48, 46, 44, 48, 45, 46, 45, 47, 46, 48, 47, 48, 43, 45, 46, 49, 48, 49, 46, 47],
      [49, 44, 47, 43, 44, 43, 44, 45, 45, 45, 42, 44, 45, 44, 43, 43, 45, 42, 46, 47, 45, 38, 36, 30, 31, 36, 30, 39, 40, 43, 44, 45, 48, 47, 44, 42, 40, 48, 42, 47, 50, 44, 43, 46, 46, 47, 45, 47, 44, 42, 47, 43, 45, 45, 47, 46, 45, 44, 43, 46, 49, 46, 47, 43, 45, 47, 44, 45, 45, 44, 48, 46, 43, 48, 43, 47, 46, 46, 42, 48, 43, 44, 48, 46, 47, 43, 45, 48, 47, 46, 48, 44, 44, 45, 45, 43, 43, 44, 45, 44, 44, 42, 47, 43, 47, 41, 45, 43, 45, 46, 43, 43, 47, 46, 47, 45, 41, 41, 30, 14, 4, 0, 7, 15, 30, 37, 45, 43, 43, 41, 45, 44, 46, 42, 43, 45, 45, 45, 43, 45, 43, 43, 45, 47, 44, 48, 42, 47, 45, 44, 43],
    ];
    const interval = 1.36;
    const spectrum = (values, y) => values.flatMap((v, i) => [
      [17 + interval * i, y + v], [17 + interval * (i + 1), y + v],
    ]);
    return (
      each(profiles, (a, i) => poly(spectrum(a, 14 + i * 67), ink, 1.05)) +
      each([40, 185], (x) => guide([x, 9], [x, 142])) +
      move(line([0, 10], [0, 141], gold, 1.1) + dot([0, 75], 2.9, gold),
        [[40,0],[40,0],[185,0],[185,0],[40,0]], 7, 'ease-in-out', 0, 'transform="translate(185 0)"')
    );
  },

  // The sixteen-vertex tree in Figure 1. The graft changes from site 0 to 11.
  25609515() {
    const sites = [
      [151,66],[174,66],[198,44],[222,44],[198,88],[222,88],
      [128,66],[105,66],[82,44],[58,44],[34,44],[82,88],[58,88],[34,88],[13,68],[13,108],
    ];
    const edges = [[0,1],[1,2],[2,3],[1,4],[4,5],[0,6],[6,7],[7,8],[8,9],[9,10],[7,11],[11,12],[12,13],[13,14],[13,15]];
    const host = range(8, (i) => [47 + i * 23, 128]);
    return (
      links(sites, edges, ink, 1.35) + dots(sites, 2.7) +
      poly(host, fine, 1.1) + dots(host, 2, fine) +
      each([0, 11], (idx, i) => {
        const joint = [116,128];
        return ring(sites[idx], 6, gold, 1.2) +
          fade(line(sites[idx], joint, gold, 1.7) + dot(sites[idx], 3.6, gold) + dot(joint, 3, gold),
            [1,1,0,0,1], 6, -3*i, 1-i);
      })
    );
  },

  // The limiting rank mixture from §3.3, against the maximum-only rule.
  25609517() {
    const curve = (x) => sample((t) => [18 + t * 204, 129 - 106 * exp(-2*t) * (x + (1-x)*2*t)], 80);
    const mixture = curve(0.32251342);
    const cut = 0.10593270 * 102;
    return (
      band(18, 20, cut, 109) + band(120 + cut, 20, 102 - cut, 109) +
      line([12,129],[228,129],fine) + guide([120,18],[120,135]) +
      many(6, (j) => poly(curve(0.4 + j * 0.1), fine, 0.8, 0.48)) +
      poly(curve(1), ink, 1.2, 0.85, '3 4') + poly(mixture, gold, 1.85) +
      trace(mixture, 8, 3.1) + dot(curve(1)[0], 2.5)
    );
  },

  // Separate clusters contacting opposite faces. Use several routes, not
  // several connections through one common cluster.
  25609696() {
    const project = ([x, y, z]) => [20 + 14*x + 6*z, 39 + 9*y - 3*z];
    const face = (x) => many(5, (i) =>
      line(project([x, 3*i, 0]), project([x, 3*i, 8]), fine, 0.75, 0.55) +
      line(project([x, 0, 2*i]), project([x, 12, 2*i]), fine, 0.75, 0.55));
    const crossings = [
      [[0,2,6],[3,2,6],[3,1,6],[5,1,6],[5,1,4],[8,1,4],[8,2,4],[11,2,4]],
      [[0,4,3],[2,4,3],[2,4,1],[5,4,1],[5,5,1],[7,5,1],[7,5,4],[11,5,4]],
      [[0,8,6],[3,8,6],[3,7,6],[6,7,6],[6,7,4],[8,7,4],[8,8,4],[11,8,4]],
      [[0,10,2],[4,10,2],[4,11,2],[6,11,2],[6,11,5],[9,11,5],[9,10,5],[11,10,5]],
    ];
    return (
      face(0) + face(11) +
      each([0,12], (y) => each([0,8], (z) => guide(project([0,y,z]), project([11,y,z])))) +
      each(crossings, (route,i) => {
        const pts = route.map(project);
        return poly(pts, ink, 1.35) + draw(pts, gold, 1.9, 7, -i*1.75) +
          dots([pts[0], pts.at(-1)], 3.1, i===1 ? gold : ink);
      })
    );
  },

  // Two missing radius segments with common endpoints. Both observed
  // channels agree on the right, at the same gravitational masses.
  25609698() {
    const radius = (sign) => sample((t) => {
      const gap = t < 0.6 ? sin(PI * t / 0.6) ** 4 : 0;
      return [14 + t*212, 52 - 18*sin(PI*t) + 9*t + sign*gap*20];
    }, 80);
    const tide = sample((t) => [141.2 + 84.8*t, 80 + 48*(1-exp(-2*t))], 40);
    const points = [48,56,64,72,80];
    return (
      band(141.2,12,84.8,125,ink,0.06) + guide([141.2,9],[141.2,139]) +
      each(points,(j) => guide(radius(1)[j],tide[(j-48)*1.25])) +
      poly(radius(-1), ink, 1.5) + poly(radius(1), gold, 1.55) + poly(tide, ink, 1.4) +
      dots(points.map(j=>radius(1)[j]),2.7) + dots(points.map(j=>tide[(j-48)*1.25]),2.7) +
      trace(radius(1),7,3.3) + trace(radius(-1),7,3.3)
    );
  },

  // An eccentric orbit sampled on either side of periastron.
  25609702() {
    const a = 98, b = 50, focus = Math.sqrt(a*a-b*b);
    const point = (theta) => {
      const x = a*cos(theta), y = b*sin(theta);
      return [120 + 0.96*x + 0.28*y, 76 - 0.28*x + 0.96*y];
    };
    const star = add([120,76],[0.96*focus,-0.28*focus]);
    const arc = sample((u) => point((u-0.5)*1.6), 48);
    const rest = sample((u) => point(0.8 + u*(2*PI-1.6)), 112);
    return (
      guide(point(PI),point(0)) +
      poly(rest, ink, 1.3) + poly(arc, gold, 1.3, 0.85, '2 3') +
      each([0.8,1.26,1.95,2.55,3.05,3.46,4.1,4.89,2*PI-0.8], (t) =>
        line(star,point(t),fine,0.8,0.55) + dot(point(t),2.65)) +
      target(star,gold,3.5) + draw(arc,gold,2.1,5) + trace(arc,5,3.1)
    );
  },
};
