const {
  tau, sin, cos, exp, many, each, range, sample, orbit, polar, mid,
  ink, gold, fine, line, poly, loop, dot, dots, ring, box, band, fill,
  guide, axis, arrow, target, trace, fade, draw, scaleY, rotate,
} = require('../collection.cjs');

module.exports = {
  // A permutation decomposes into disjoint cycles, including one fixed point.
  25791212() {
    const cycle = (center, r, count, step, period) => {
      const points = orbit(center, r, count);
      const route = range(count + 1, i => points[(i * step) % count]);
      return ring(center, r + 6, fine, .8, .6) + ring(center, r, ink, .9, .7) +
        poly(route, ink, 1.25) + dots(points, 3.6) + trace(route, period, 4, true);
    };
    return cycle([67,75],53,9,4,12) + cycle([175,52],36,5,2,8) +
      ring([175,119],14,gold,1.6) + dot([175,105],3.8,gold) +
      rotate(dot([189,119],2.6,gold),[175,119],[0,360],4,'linear');
  },

  // Two observables on one lattice: spin domains and centered bond energy.
  25791247() {
    const spin = (i,j) => sin(i*.68 + j*.43) + cos(1.1*j - i*.4) > 0;
    const points = [[],[]];
    const bonds = many(9,j => many(15,i => {
      const p = [15+i*15,15+j*15], on = spin(i,j);
      points[+on].push(p);
      const edge = (x,y) => spin(x,y) === on ? line(p,[15+x*15,15+y*15],fine,.8,.5) : '';
      return (i<14 ? edge(i+1,j) : '') + (j<8 ? edge(i,j+1) : '');
    }));
    const energy = many(15,i => {
      const column = range(9,j => [15+i*15,15+j*15 + 5*sin(19*i+13*j+i*j)]);
      return fade(dots(column,1.65,gold),[.16,1,.16],4,-.23*i,.65);
    });
    return bonds + dots(points[0],2.1,ink,.52) + dots(points[1],3.6,ink,.96) + energy;
  },

  // Three sharp low-band bounds. The highlighted line is at half the bare splitting.
  25791239() {
    const sharp = (r,a) => a*(Math.sqrt(1-r*r*a)-r*Math.sqrt(1-a))**2;
    const curve = r => sample(t => [17+118*(1-(1-t)**2),127-110*sharp(r,1-(1-t)**2)],80);
    return axis(17,127,118,4) + line([17,127],[17,17],fine) +
      each([.25,.5,.75],r => poly(curve(r),r===.5?gold:ink,1.65)) + trace(curve(.5),7,3) +
      guide([17,127],[135,99.5]) + axis(154,127,74) + guide([189,16],[189,127]) +
      band(154,16,35,111,ink,.07) +
      each([[171,39],[225,105]],(p,i) =>
        line([p[0],127],p,i?ink:gold,2.1) + dot(p,3.4,i?ink:gold) +
        fade(ring(p,7,i?ink:gold),[.2,1,.2],5,-i*2.5));
  },

  // The two hidden velocity laws have equal variance but opposite energy responses.
  25791238() {
    const profile = fn => sample(t => [10+120*t,121-92*fn(7*t-3.5)],84);
    const gaussian = (v,z) => exp(-z*z/(2*v))/Math.sqrt(v);
    const pair = [profile(z => gaussian(1,z)),profile(z => (gaussian(.5,z)+gaussian(1.5,z))/2)];
    return axis(10,121,120) + guide([70,11],[70,127]) + guide([141,75],[230,75]) +
      each(pair,(points,i) => {
        const c = i ? gold : ink;
        const response = sample(t => [141+85*t,75+(i?-54:54)*t**3]);
        return poly(points,c,1.7) + poly(response,c,1.8) + draw(response,c,2.8,6) +
          dot(response.at(-1),3.4,c) + dot(points[42],3,c);
      });
  },

  // The sampled tangent describes a neighborhood but misses the deeper well.
  25791331() {
    const f = t => 66 - 30*cos(2*tau*t) + 18*sin(3*tau*t) + 24*t;
    const pt = t => [12+216*t,f(t)];
    const points = sample(pt,128);
    const x = .33, p = pt(x), slope = (f(x+.001)-f(x-.001))/.002;
    const tangent = sample(t => [p[0]+(t-.5)*78,p[1]+slope*(t-.5)*78/216],2);
    return axis(12,136,216,8) + many(7,i => guide([39+27*i,18],[39+27*i,136])) +
      poly(points,ink,1.9) + trace(points,11,3) +
      line([p[0],136],p,gold,1.15) + poly(tangent,gold,1.8) +
      fade(draw(tangent,gold,3,5),[.4,1,.4],5) + target(p,gold,3.6);
  },

  // Constant overlap levels on the simplex and the two momentum intervals.
  25791334() {
    const a = [12,122], b = [139,122], c = [75.5,12];
    const simplex = many(7,i => {
      const t=(i+1)/8;
      return each([[a,b,c],[b,c,a],[c,a,b]],([x,y,z]) => line(mid(x,y,t),mid(x,z,t),fine,.75,.52));
    });
    const p=mid(mid(a,b,.5),c,.375);
    return simplex + loop([a,b,c],ink,1.4) + dots([a,b,c],3.2) +
      target(p) + guide(p,[151,54]) + guide(p,[178,94]) +
      band(178,41,29,66,gold,.12) + guide([178,40],[178,115]) + guide([207,40],[207,115]) +
      each([[[151,54],[207,54]],[[178,94],[230,94]]],ends => poly(ends,ink,1.6)+dots(ends,3)) +
      line([178,74],[207,74],gold,2.4) + trace([[178,74],[207,74]],4,3.8);
  },

  // Independent winding directions on a periodic lattice and the two nested windows.
  25791333() {
    const torus = (a,b) => [120+(67+32*cos(b))*cos(a),66+(67+32*cos(b))*.34*sin(a)+31*sin(b)];
    const circle = f => sample(t => f(t*tau),88);
    const longitude = circle(a => torus(a,.85)), meridian = circle(b => torus(2.37,b));
    return many(19,i => poly(circle(b => torus(i*tau/19,b)),fine,.75,.55)) +
      many(7,i => poly(circle(a => torus(a,i*tau/7)),ink,.9,.53)) +
      poly(longitude,gold,1.85) + trace(longitude,9,3.2,true) +
      poly(meridian,ink,1.8) + trace(meridian,5,3.2,true) +
      axis(18,135,204) + band(61,129,147,12,ink,.18) + band(177,129,31,12,gold,.55) +
      dots([[61,135],[177,135],[208,135]],2.6);
  },

  // The two largest count tails in each batch law receive half the probability each.
  25791336() {
    return guide([120,14],[120,135]) + many(2,j => {
      const start = 10+122*j, baseline = 112;
      return axis(start,baseline,98) + many(3,i => {
        const q = [.35,.34,.31][i], x = start+9+32*i;
        const tails = j ? [q,q] : [1-(1-q)**2,q*q];
        return each(tails,(h,k) => {
          const active = j ? i===0 : i<2 && k===0;
          const col = active ? gold : ink;
          const mark = band(x+10*k,baseline-150*h,8,150*h,col,active?.95:.47);
          return active ? mark + fade(dot([x+10*k+4,baseline-150*h-7],2.9,col),[.35,1,.35],4,-i) : mark;
        }) + ring([x+9,128],5,fine,.85) + dot([x+9,128],j?(i===0?5:0):(i<2?3.5:0),gold);
      });
    });
  },
};
