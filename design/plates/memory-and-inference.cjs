const {
  range, many, each, sample, PI, ink, gold, fine, orbit, line, poly, dot,
  dots, ring, band, guide, axis, arrow, target, trace, fade, move,
} = require('../collection.cjs');

module.exports = {
  // The inherited weight is beta^j. The two parts have weights .43046721 and
  // .56953279 at the later cut. These are coefficients, not gradient norms.
  25872935() {
    const x = j => 19 + 10 * j;
    const old = j => [x(j), 127 - 104 * 0.9**j];
    const fresh = j => [x(j), 23 + 104 * 0.9**j];
    const dotsAt = (f,c) => dots(range(11,j=>f(2*j)),2.35,c);
    return axis(13,127,214) + guide([13,23],[227,23]) + band(94,14,10,122) +
      line([99,14],[99,136],gold,0.9,0.65) +
      each([[old,ink],[fresh,gold]],([f,c])=>
        poly(sample(t=>f(20*t)),c,1.7) + dotsAt(f,c) + target(f(8),c,2.5)) +
      trace(sample(t=>old(20*t)),7,3.2);
  },

  // The example 2x + y = 0. A projected gradient step and a projected
  // normalized step point to opposite sides of the starting point.
  25872936() {
    const origin=[180,73], grad=[21,126], adam=[127,126];
    const project = ([x,y]) => {
      const t=((x-origin[0])+2*(y-origin[1]))/5;
      return [origin[0]+t,origin[1]+2*t];
    };
    const a=project(grad), b=project(adam);
    return line([150,13],[210,133],ink,1.2) +
      arrow(origin,grad,ink,1.25) + arrow(origin,adam,gold,1.25) +
      guide(grad,a) + guide(adam,b) + arrow(origin,a,ink,2.5) + arrow(origin,b,gold,2.5) +
      each([[grad,a,ink],[adam,b,gold]],([p,q,c])=>{
        const delta=[q[0]-p[0],q[1]-p[1]];
        return move(dot(p,3.3,c),[[0,0],delta,delta,[0,0]]);
      }) + dot(origin,2.6,ink);
  },

  // Figure 1. Signed savings, in micro-nats per token. The matrices are symmetric.
  25872934() {
    const unequal = [
      [211,81,-502,-226,-322], [81,33,-220,-98,-143], [-502,-220,98,-104,20],
      [-226,-98,-104,-131,-91], [-322,-143,20,-91,-17],
    ];
    const symmetric = [
      [43,43,-362,-180,-243], [43,35,-202,-89,-135], [-362,-202,83,-95,21],
      [-180,-89,-95,-119,-82], [-243,-135,21,-82,-10],
    ];
    function pairs(x,rows) {
      const p=(i,j)=>[x+19*i,37+19*j];
      return line(p(0,0),p(4,4),fine,0.8,0.6) +
        each(rows,(row,j)=>each(row,(v,i)=>dot(p(i,j),1.3+6.6*Math.sqrt(Math.abs(v)/502),v>0?ink:gold))) +
        many(4,i=>fade(ring(p(i+1,0),8.4,ink) + ring(p(0,i+1),8.4,ink),
          [0,1,0,0,0],6,-1.5*i,i===1?0.95:0));
    }
    return pairs(23,unequal) + guide([120,24],[120,126]) + pairs(141,symmetric);
  },

  // Local occupation projector on k sites and the slopes kg of the log costs.
  25872948() {
    const chain=(j)=>{
      const y=38+j*37;
      return line([13,y],[99,y],fine) + many(7,i=>{
        const p=[14+i*14,y];
        return i>=2 && i<=j+2 ? target(p,gold,2.3) : ring(p,3,ink);
      });
    };
    return many(3,chain) + guide([117,17],[117,133]) + axis(133,125,94) +
      many(3,j=>{
        const p=[[135,125],[223,125-35*(j+1)]];
        return poly(p,ink,1.4) + trace(p,7,2.9) + dot(p[1],2.5);
      });
  },

  // Hidden master values stay in one visible cell, then cross separate boundaries.
  25872949() {
    const y = [19,47,75,103,131];
    const a=[[18,118],[60,94],[102,86],[144,62],[186,43],[222,31]];
    const b=a.map(([x,y])=>[x,y+8]);
    return each(y,h=>line([12,h],[228,h],fine,0.9,0.7,'3 4')) +
      band(161,19,50,112,gold,0.085) + guide([165,13],[165,137]) +
      each(a,(p,i)=>line(p,b[i],fine,1.2)) + poly(a,ink,1.5) + dots(a,2.7) +
      poly(b,gold,1.5) + dots(b,2.7,gold) + trace(b,7,3.4) +
      target(a[4],ink,2.6) + target(b[4],gold,2.6);
  },

  // Both sibling laws have fair one-child marginals. On the right all signs agree.
  25872947() {
    function family(o,common) {
      const children=orbit(o,45,7,-PI/2);
      return each(children,p=>line(o,p,fine,1.1)) + target(o,ink,3.7) +
        each(children,(p,i)=>{
          const high=common || [0,2,5].includes(i);
          const offset=common ? 0 : -i*0.85;
          return ring(p,5.1,ink,1.35) + fade(dot(p,3.7,gold),[1,1,0,0,1],6,offset,high?1:0);
        });
    }
    return family([60,76],false) + guide([120,18],[120,132]) + family([180,76],true);
  },

  // Whole-sector rms (ppt), Table 1. Each short segment joins SAP to PDCSAP
  // within one sector. There is no interpolation between observing seasons.
  25872950() {
    const sap=[1.454,1.671,1.521,1.378,1.309,1.411], corrected=[1.434,1.667,1.516,1.371,1.305,1.418];
    const second=[1.181,.655,1.133,.812,.177,.135], secondCorrected=[.629,.653,1.132,.817,.173,.136];
    const x=[26,50,107,131,188,212], y=v=>130-65*v;
    function pair(i,raw,proc,c) {
      const p=[x[i]-4,y(raw[i])],q=[x[i]+4,y(proc[i])];
      return line(p,q,c,1.5)+dot(p,3.2,c)+ring(q,3.2,c,1.5);
    }
    return axis(10,130,220) + each(x,(_,i)=>guide([x[i],13],[x[i],130])) +
      many(3,i=>fade(band(x[i*2]-11,12,46,118,ink,0.14),[0,1,0,0],6,-2*i,0.4)) +
      many(6,i=>pair(i,sap,corrected,ink)+pair(i,second,secondCorrected,gold));
  },
};
