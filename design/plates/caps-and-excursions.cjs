const {
  PI, ink, gold, fine, many, each, range, sample, polar, mid,
  line, poly, fill, ring, dot, dots, box, band, guide, target, fade, draw, trace, move, animate,
} = require('../collection.cjs');

module.exports = {
  // Three layers of F_3^3. Mark (s,t,s²+t²) in each vertical fibre.
  25665323() {
    const p = (s,t,z) => [106 + 45*(s-t) + 14*z, 76 + 13*(s+t) - 29*z];
    const fibres = range(9, i => [i%3, Math.floor(i/3)]);
    return many(3, z =>
      many(3, i => line(p(i,0,z),p(i,2,z),fine,0.9,0.6) + line(p(0,i,z),p(2,i,z),fine,0.9,0.6)) +
      dots(fibres.map(([s,t]) => p(s,t,z)),1.4,ink,0.7)) +
      each(fibres, ([s,t]) => {
        const z = (s*s+t*t)%3;
        const point = p(s,t,z);
        return guide(p(s,t,0),p(s,t,2)) + dot(point,3.5,gold) +
          fade(ring(point,6.7,gold),[1,0,0,1],6,-2*z,0.72);
      });
  },

  // Figure 1. Cut 4 passes inside (3,7), while the short arc ends at 5.
  25665340() {
    const nodes = range(9,i => [20+i*25,113]);
    const arc = (i,j) => sample(t => polar(mid(nodes[i],nodes[j]),12.5*(j-i),PI*(1+t),11*(j-i)));
    const inner = arc(2,6);
    return guide([120,14],[120,135]) + line(nodes[0],nodes[8],fine,0.85,0.6) +
      poly(arc(0,8),ink,1.45) + poly(arc(3,4),ink,1.55) +
      poly(inner,gold,1.75) + trace(inner,6,3.25) + dots(nodes,2.85) +
      target(nodes[2],gold,2.65) + target(nodes[6],gold,2.65);
  },

  // Six independent delays on seven regions, with A3 and B2 in a common band.
  25665360() {
    const centre = [120,75];
    const points = [20,32,44,56,68,80,92].map((r,i) =>
      polar(centre,r,[-2.5,-1.21,0.25,1.18,2.92,-2.21,-.55][i],r*0.68));
    const branch = order => order.map(j => points[j]);
    const a = branch([1,2,3,4,5]), b = branch([0,3,6]);
    return many(7,i => ring(centre,20+12*i,fine,0.9,0.55,0.68*(20+12*i))) +
      line([14,75],[226,75],fine,0.8,0.4) + dot(centre,3,fine) +
      poly(a,ink,1.6) + poly(b,gold,1.6) + dots(a,3.1) + dots(b,3.1,gold) +
      target(points[3]) + draw([points[0],points[1]],gold,2.1,5);
  },

  // Figure 1, matched u. Opposite signs around the baseline, separate vertical scales.
  25665366() {
    const electron = [[0,164],[10,158],[20,153],[30,148],[41,142],[52,137],[63,133],[73,128],
      [84,124],[95,119],[107,115],[119,111],[131,107],[143,103],[157,100],[170,96],[183,93],
      [197,89],[212,86],[228,83],[242,80]];
    const tau = [[0,24],[1,41],[2,53],[3,64],[4,73],[5,83],[7,92],[8,99],[10,104],[11,109],
      [13,113],[16,121],[20,127],[24,132],[29,137],[34,140],[40,144],[48,147],[57,150],
      [69,152],[85,155],[106,157],[134,158],[175,160],[202,161],[242,161]];
    const plot = (data,zero) => data.map(([x,y]) => [23+x*0.80,75+0.41*(y-zero)]);
    const a = plot(electron,24), b = plot(tau,164);
    return line([13,75],[227,75],fine) +
      each([0,2,4,8,12,16,20],i => guide(a[i], [a[i][0],75])) +
      each([0,7,11,14,17,20,24],i => guide(b[i], [b[i][0],75])) +
      poly(b,gold,1.85) + poly(a,ink,1.65) + dots([a[0],a.at(-1)],3.05) +
      dots([b[0],b.at(-1)],3.05,gold) +
      move(line([0,12],[0,138],gold,1,0.75) + dot([0,75],3.2,gold),
        [[23,0],[217,0],[23,0]],7,'ease-in-out',0,'transform="translate(76 0)"');
  },

  // Parker Solar Probe, Figure 1. Vector-first, rotation and power-first profiles.
  25665446() {
    const panels = [
      [[93,79,54.7,35.8,36.7,51.1],[175.5,154.3,116.4,79.7,67,70.6],[106.1,113.8,128.3,146.5,160.1,170.3]],
      [[113.9,100.2,74.6,49.9,41.1,48.9],[175.8,156.1,118.6,77.9,57.8,61.7],[126.7,132.9,145,161.4,172.1,175.3]],
    ];
    return each(panels, (panel,k) => {
      const x = 16+114*k;
      const [total,rot,power] = panel.map(ys => ys.map((y,i) => [x+18.8*i, 15+(y-25)*0.74]));
      return many(6,i => guide([total[i][0],20],[total[i][0],132])) +
        fill([...rot,...total.slice().reverse()],fine,0.13) +
        poly(total,fine,1.1) + dots(total,1.95,fine) +
        poly(rot,ink,1.6) + dots(rot,2.5) + poly(power,gold,1.5) + dots(power,2.4,gold) +
        draw(rot,gold,1.8,6,-k*0.45);
    });
  },

  // A quadratic-character core on eleven residues. Slide a signed row across the matrix.
  25665452() {
    const p = (i,j) => [45+i*15,20+j*11];
    const positive = new Set([1,3,4,5,9]);
    const row = j => many(11,i => {
      const [x,y] = p(i,j);
      if (i===j) return ring([x,y],2.1,fine,1.1);
      return positive.has((j-i+11)%11) ? dot([x,y],2.6,ink) : line([x-3,y],[x+3,y],gold,1.85);
    });
    return many(11,row) + each([34,206],(x,i) =>
      poly([[x+(i?-5:5),13],[x,13],[x,137],[x+(i?-5:5),137]],ink,1.25)) +
      move(band(38,14.5,164,11,gold,0.13)+box(38,14.5,164,11,gold,1.05,0.86),
        [...range(11,i=>[0,11*i]),...range(10,i=>[0,99-11*i])],10,'ease-in-out',0,'transform="translate(0 44)"');
  },

  // Figure 2. Vary the radius ratio from 1 to 2 at inversive distance 7/2.
  25665478() {
    const origin = [42,75], radius = 29;
    const x = s => origin[0] + radius * Math.sqrt(1 + s*s + 7*s);
    const ratios = range(33, i => 1.5 + 0.5*Math.cos(PI*i/16));
    const frames = ratios.map(s => 'transform:translate(' + x(s).toFixed(2) +
      'px,75px) scale(' + s.toFixed(4) + ')');
    return guide(origin,[x(2),75]) + ring(origin,radius,ink,1.65) + target(origin) +
      many(9, i => {
        const s = 1 + i/8;
        return ring([x(s),75],radius*s,fine,0.9,i ? 0.56 : 1);
      }) +
      animate(ring([0,0],radius,gold,1.05) + dot([0,0],1.8,gold),frames,7,'linear',0,
        'transform="translate(' + x(2).toFixed(2) + ' 75) scale(2)"');
  },
};
