const {
  range, each, many, sample, mid, sin, exp, ink, gold, fine, line, poly,
  loop, dot, dots, ring, band, axis, guide, draw, target, trace, fade, move, rotate,
} = require('../collection.cjs');

// A path spans the same time interval in both directions, including in its still.
const travel = (body, pts, t = 7) => move(body, [...pts, ...pts.slice(0, -1).reverse()]
  .map(([x,y]) => [x - pts[0][0], y - pts[0][1]]), t, 'linear');

module.exports = {
  // Local writes on a triangulated patch. One diagonal changes the feasible neighbors.
  25838484() {
    const pt = (i,j) => [19 + 33*i + 6*(j%2), 24 + 32*j + 5*sin(i*1.3+j)];
    const edges = (i,j) => [pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];
    const [a,b,c,d] = edges(3,1);
    return many(3, j => many(6, i => {
      const q = edges(i,j);
      return loop(q, fine, 1, 0.75) + (i===3 && j===1 ? '' : line(q[0],q[2],ink,0.85,0.6));
    })) + many(4,j=>dots(range(7,i=>pt(i,j)),1.9)) +
      fade(line(a,c,gold,2.4),[1,1,0,0,1]) + fade(line(b,d,gold,2.4),[0,0,1,1,0]) +
      draw([pt(1,2),d,a,b,c,pt(5,2)],gold,1.7) + target(pt(1,2)) + target(pt(5,2));
  },

  // Key-light footprint, occluding edge and the two shadow boundaries.
  25838624() {
    const edge = [128,76], positions = [34,84,34];
    const ray = x => [[x,24],edge,[256-x,128]];
    const rays = (x0,x1) => sample(t=>mid([x0,24],[x1,24],t),6);
    return axis(10,128,220) + band(161,123,43,10) + line([95,76],edge,ink,3) +
      each(rays(34,82), ([x])=>poly(ray(x),fine,1,0.65)) +
      each(rays(84,132), ([x])=>poly(ray(x),ink,1,0.65)) +
      line([34,24],[132,24],fine) +
      move(line([34,24],[82,24],gold,4),positions.map(x=>[x-34,0])) +
      move(line([174,128],[222,128],gold,3),positions.map(x=>[34-x,0])) +
      target(edge,ink,3);
  },

  // The angular spread of a thin component decreases far from its center.
  25794498() {
    const o = [120,75];
    const ellipses = each([10,20,30],h=>ring(o,96,ink,1,0.86,h));
    const rays = each([-1,1],k=>line(o,[120+96*k,75],gold,1.4) + dot([120+96*k,75],3,gold));
    return many(3,i=>ring(o,19+18*i,fine,0.85,0.65)) +
      '<g transform="rotate(-27 120 75)">' + rotate(ellipses+rays,o,[0,18,0],9) + '</g>' +
      '<g transform="rotate(27 120 75)">' + rotate(ellipses,o,[0,-18,0],9) + '</g>' + target(o);
  },

  // A proper classifier has to finish the path, an unrestricted one can stop early.
  25794469() {
    const levels = range(4,i=>range(2**i,j=>[24+61*i, 9+132*(j+0.5)/2**i]));
    const route = [levels[0][0],levels[1][1],levels[2][2],levels[3][4]];
    return each(levels,(row,i)=>dots(row,2.5) +
      (i?each(row,(p,j)=>line(levels[i-1][j>>1],p,ink,1.2,0.82)):'')) +
      target(route[1]) + poly(route,gold,1.9) + trace(route) + ring(route[3],6,gold);
  },

  // A transductive design groups future sites into progressively lighter blocks.
  25794455() {
    const x = i=>18+i*13.5;
    const row = range(16,i=>[x(i),118]);
    const p = row.map(([u],i)=>[u, 119-95*2**(-Math.floor(i/4))]);
    return each(row,(q,i)=>line(q,p[i],fine,1,0.7)) +
      many(4,j=>line(p[4*j],p[4*j+3],ink,1.4)+dots(p.slice(4*j,4*j+4),2.7)) +
      axis(12,118,216) + dots(row,2) +
      draw([p[1],p[5],p[10],p[14]],gold,1.7) +
      each([1,5,10,14],i=>target(p[i],gold,2));
  },

  // The oracle budget term flattens at the intrinsic regret floor.
  25794448() {
    const top = sample(t=>[20+200*t,124-105*exp(-3.8*t/3)]);
    const floor = 82;
    const cap = top.map(([x,y])=>[x,Math.min(y,floor)]);
    return axis(14,124,214) + line([20,15],[20,124],fine) + guide([20,floor],[224,floor]) +
      each([1,2,3,4],d=>poly(sample(t=>[20+200*t,124-105*exp(-3.8*t/d)]),fine,1,0.65)) +
      poly(cap,ink,1.9) + target([20-200*3*Math.log(0.4)/3.8,floor]) + trace(cap);
  },

  // A rare displaced component carries a large likelihood ratio in the tail.
  25794412() {
    const bell = t=>exp(-0.5*t*t);
    const density = weight=>sample(t=>{
      const x=12+216*t;
      return [x,124-103*((1-weight)*bell((x-78)/22)+weight*bell((x-169)/22))];
    },86);
    const rare = density(0.14);
    return axis(9,124,222) + band(141,26,54,98,gold,0.09) +
      each([0.04,0.08,0.12],r=>poly(density(r),fine,1,0.7)) +
      poly(density(0),ink,1.7) + poly(rare,gold,1.7) + trace(rare.slice(46,84),6,3.3) +
      guide([169,35],[169,124]) + target([169,109.55]);
  },

  // Two extra concepts in a maximum class on the Boolean cube.
  25794401() {
    const pts=range(8,i=>[44+94*(i&1)+57*(i>>2),50+77*((i>>1)&1)-29*(i>>2)]);
    const edges = bit=>each(pts,(p,i)=>i&bit?'':line(p,pts[i+bit],ink,1.3,0.82));
    return edges(1)+edges(2)+edges(4)+dots(pts,3)+
      draw([pts[1],pts[0],pts[2],pts[6],pts[4],pts[5]],gold,2.2) +
      target(pts[1])+target(pts[6]);
  },

  // The encoding keeps a subsequence in source order and compares selected pairs.
  25794362() {
    const source=range(21,i=>[15+10.5*i,37+10*sin(i*2.8)]);
    const keep=[1,4,7,13,15,19], out=keep.map((_,j)=>[43+j*31,115]);
    return dots(source,2.6) + axis(12,37,216) + axis(32,115,176) +
      each(keep,(k,j)=>line(source[k],out[j],ink,1.1,0.8) +
        travel(dot(source[k],3,gold),[source[k],out[j]],5)) +
      many(3,i=>line(out[2*i],out[2*i+1],gold,2)) + dots(out,3.1,gold);
  },

  // Swapping the interiors of equal-boundary blocks preserves short word counts.
  25794183() {
    const weights=[0,0,1,1,0,0,0,1,0,1,0,0];
    const perm=i=>(i+6)%12;
    const pt=(i,y)=>[21+i*18,y-weights[i]*18];
    return axis(12,45,216) + axis(12,124,216) + many(12,i=>{
      const a=pt(i,45),b=pt(perm(i),124);
      const c=i<6?gold:ink;
      return line(a,b,c,0.85,0.45)+dot(a,3,c)+dot(b,3,c) +
        move(dot(a,2,c),[[0,0],[b[0]-a[0],b[1]-a[1]],[0,0]],7);
    });
  },
};
