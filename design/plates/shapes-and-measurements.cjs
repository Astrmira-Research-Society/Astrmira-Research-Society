const {
  PI, sin, cos, exp, range, many, each, mid, polar, orbit, sample, ink, fine, gold,
  line, axis, guide, poly, loop, dot, dots, ring, target, box, draw, trace, fade, links,
} = require('../collection.cjs');

module.exports = {
  // The outer cycle plus nine interior edges is a minimally rigid framework.
  25784196() {
    const hull = orbit([120,75],100,8,PI/8,63);
    const a = [82,68], b = [155,85];
    const fan = (p,indices)=>each(indices,i=>line(p,hull[i],ink,1.3));
    return loop(hull,ink,1.6) + dots(hull) + fan(a,[2,3,4,5]) + fan(b,[0,1,6,7]) +
      line(a,b,gold,2) + draw([hull[4],a,b,hull[0]],gold,2.2) + target(a) + target(b);
  },

  // Supports of a correspondence on two one-dimensional sets.
  25758569() {
    const x = [21,43,75,110,121,164,199,217].map(u=>[u,32]);
    const y = [28,76,107,135,158,211].map(u=>[u,118]);
    const pairs = [[0,0],[1,0],[2,1],[3,2],[4,2],[4,3],[5,4],[6,5],[7,5]];
    return axis(10,32,220) + axis(10,118,220) +
      each(pairs,([i,j],k)=>line(x[i],y[j],ink,1.35,0.8) +
        fade(line(x[i],y[j],gold,2.4),[0,1,0,0,0],5,-0.45*k,k===4||k===5?1:0)) +
      dots(x,3) + dots(y,3);
  },

  // A moving third point leaves the circumradius through two anchors fixed.
  25758586() {
    const o=[119,75], r=59;
    const a=polar(o,r,2.36), b=polar(o,r,0.67);
    const arc=sample(t=>polar(o,r,3.36+2.68*t));
    const p=arc[21], ends=[[23,46],[214,106]];
    return ring(o,r,ink,1.2) + line(a,b,ink,1.55) + guide(o,p) + dot(o,2) +
      each(ends,q=>poly([a,q,b],fine,1,0.8)+dot(q)) +
      poly([a,p,b],ink,1.5) + poly(arc,gold,2.1) + trace(arc) + dots([a,b],3) + target(p);
  },

  // Opposite edges of the square repeat the centered triangulation of the torus.
  25758585() {
    const s=36;
    const p=(i,j)=>[66+s*i,21+s*j];
    return many(3,j=>many(3,i=>box(...p(i,j),s,s,fine) +
      line(p(i,j),p(i+1,j+1),ink) + line(p(i+1,j),p(i,j+1),ink) + dot(p(i+0.5,j+0.5),2))) +
      many(4,j=>dots(range(4,i=>p(i,j)),2.2)) +
      draw([p(0,0),p(3,3)],gold,2.2) + draw([p(0,3),p(3,0)],gold,2.2) +
      many(4,i=>dot(p(i,i),2.9,gold));
  },

  // Halfplane support queries around an unknown point set.
  25758592() {
    const hull=[[29,69],[57,32],[120,21],[177,31],[207,78],[181,114],[109,129],[50,108]];
    return dots(range(28,i=>polar([115,74],20+48*(i%5)/5,i*2.4,13+i%6*4)),1.7,fine,0.8) +
      each(hull,(a,i)=>{
        const b=hull[(i+1)%hull.length], p=mid(a,b,-0.33), q=mid(a,b,1.33);
        return line(p,q,fine,0.9,0.7)+fade(line(p,q,gold,1.8),[0,1,0,0,0],6,-i*0.75,i===3?1:0);
      }) + loop(hull,ink,1.6) + dots(hull,2.7);
  },

  // A succession of exposed pieces of the parametric assignment cost.
  25758571() {
    const shape=t=>[22+196*t,113-74*(2*t-1)**2];
    const points=sample(shape,8);
    return axis(14,126,212) + each(points,(p,i)=>{
      const k=1-2*i/8;
      const ray=s=>[p[0]+s,p[1]+s*296/196*k];
      const h=Math.min(33,17/(Math.abs(k)+0.1));
      return line(ray(-h),ray(h),fine,1,0.74) + guide(p,[p[0],126]);
    })+poly(points,ink,1.6)+dots(points)+trace(points,8) + target(points[4]);
  },

  // Four pairs of opposite facets in the projection of a four-cube.
  25758556() {
    const p=i=>[29+65*(i&1)+28*((i>>2)&1)+88*((i>>3)&1),42+68*((i>>1)&1)-25*((i>>2)&1)+19*((i>>3)&1)];
    return many(4,j=>many(16,i=>i&(1<<j)?'':line(p(i),p(i+(1<<j)),j===3?fine:ink,1.2,j===3?0.58:1))) +
      dots(range(16,p),2.2) + draw([0,1,5,4,0,8,12,4].map(p),gold,2.2) + target(p(0));
  },

  // Nine observers see the same segment under different angles.
  25714556() {
    const pts=orbit([120,75],101,9,-PI/2,60), a=[84,90],b=[159,65];
    return each(pts,(q,i)=>poly([a,q,b],fine,1,0.6) +
      fade(poly([a,q,b],gold,1.6),[0,1,0,0,0,0,0],7,-i*7/9,i===0?1:0)) +
      dots(pts,2.8) + line(a,b,ink,2.8) + target(a) + target(b);
  },

  // Developing adjacent triangles into a fan around a common vertex.
  25714558() {
    const o=[120,77];
    const pts=range(11,i=>polar(o,78+18*sin(2.1*i),0.77*i-0.5,52+10*sin(i)));
    return each(pts,p=>line(o,p,ink,1.15,0.82)) + poly(pts,ink,1.3) + dots(pts,2.4) +
      draw(pts,gold,2.3,8) + trace(pts,8) + target(o);
  },

  // A bundle of transmittance profiles sharing the same initial tangent.
  25714559() {
    const profile=k=>sample(t=>[17+207*t,20+105*(1-exp(-2.3*t-k*t*t))]);
    return axis(12,128,218) + line([17,16],[17,130],fine) +
      guide([17,20],[105,122.67]) +
      many(9,i=>poly(profile(-1.8+i*0.7),i===0||i===8?ink:fine,i===0||i===8?1.7:0.9,0.88)) +
      trace(profile(-1.8)) + trace(profile(3.8)) + dot([17,20],3,gold);
  },

  // An open strip of four faces with a square cap at either end.
  25714562() {
    const p=(i,j)=>[36+21*i,33+21*j];
    return many(4,j=>many(8,i=>box(...p(i,j),21,21,fine,0.85,0.82))) +
      box(...p(-1,1),21,21,ink,1.4) + box(...p(8,2),21,21,ink,1.4) +
      loop([[0,0],[8,0],[8,2],[9,2],[9,3],[8,3],[8,4],[0,4],[0,2],[-1,2],[-1,1],[0,1]].map(v=>p(...v)),ink,1.5) +
      many(3,j=>draw([p(0,j+1),p(8,j+1)],gold,1.6,6,-j*0.45));
  },

  // Cones from an interior point share the original boundary.
  25714442() {
    const o=[120,75], outer=orbit(o,97,10,0,61), inner=orbit(o,50,10,PI/10,35);
    return loop(outer,ink,1.4) + loop(inner,ink,1.2) +
      each(outer,(p,i)=>poly([p,inner[i],outer[(i+1)%10]],ink,1,0.8) + line(o,inner[i],fine)) +
      dots(outer,2.4)+dots(inner,2)+target(o) + draw([...inner,inner[0]],gold,2);
  },

  // A triangular bipyramid exchanges one common face for one common edge.
  25697122() {
    const top=[120,12], bottom=[120,138], tri=[[32,66],[175,56],[142,96]];
    return each(tri,p=>poly([top,p,bottom],ink,1.25)) + loop(tri,ink) +
      fade(loop(tri,gold,2.4),[1,1,0,0,1]) +
      fade(line(top,bottom,gold,2.6),[0,0,1,1,0],6,0,0.6) + dots(tri,3) + dots([top,bottom],3);
  },

  // Oriented rays reach the same sites from four calibrated centers.
  25697099() {
    const centers=[[17,35],[56,126],[207,118],[221,19]], sites=[[75,45],[157,52],[125,101]];
    return each(centers,(a,i)=>each(sites,b=>line(a,mid(a,b,1.19),fine,0.95,0.75)) +
      fade(each(sites,b=>line(a,b,gold,1.6)),[0,1,0,0,0],6,-i*1.5,i===0?1:0)) +
      dots(centers,3)+each(sites,b=>target(b,ink,2.6));
  },

  // A connected chain of tetrahedra grown across common triangular faces.
  25690263() {
    const v=[[17,62],[54,112],[67,30],[94,76],[119,129],[141,29],[166,79],[210,108],[222,43]];
    return many(v.length-3,i=>{
      const pts=v.slice(i,i+4);
      const edge=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
      return links(pts,edge,ink,1,0.72) + fade(links(pts,edge,gold,1.7),[0,1,0,0,0,0,0],8,-i*8/6,i===1?1:0);
    })+dots(v,2.8);
  },

  // Ordered tangent tips. Shallow cuts fragment several segments at once.
  25690080() {
    const arms=range(12,i=>{
      const a=0.58-i*1.28/11;
      const p=[83-98*sin(a),98*cos(a)];
      return [p,polar(p,80,a)];
    });
    return each(arms,([p,q])=>line(p,q,ink,1.3)+dot(p,2.1)) +
      each([53,94,135,176],(x,i)=>draw([[x,18],[x,133]],gold,1.25,7,-0.7*i));
  },
};
