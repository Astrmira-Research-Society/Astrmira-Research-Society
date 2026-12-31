const {
  PI, exp, sin, cos, range, each, many, sample, polar, ink, gold, fine, line, poly, dot, dots,
  ring, box, band, guide, target, trace, draw, fade, move,
} = require('../collection.cjs');

module.exports = {
  // Schematic paired continuations share a prefix until the key intervention.
  25843354() {
    const split = [107,75];
    const branch = (side, j) => sample(t => [
      split[0] + t * 115,
      split[1] + side * t * (30 + 3.3*j + 3*sin(12*t + j/3) + 1.1*cos(45*t+j)),
    ]);
    return line([16,75],split,ink,1.8) + guide([107,19],[107,131]) +
      each([-1,1], side => {
        const color = side < 0 ? ink : gold;
        const center = branch(side,3.5);
        return many(8,j => poly(branch(side,j),color,0.85,0.48)) +
          poly(center,color,1.8) + trace(center) + dot(center.at(-1),3,color);
      }) + target(split);
  },

  // Four science strips and a bright comparison, aligned in detector coordinates.
  25843533() {
    const strips = many(5, row => {
      const y = 18+row*13;
      return many(23, col => {
        const marked = col === 10 && row < 4;
        return band(18+9*col,y,7,9,marked?gold:ink,marked?1:0.17+0.23*(1+cos(7*row+col*5)));
      });
    });
    const profile = depth => sample(t => {
      const x = 18+t*205;
      return [x,91+depth*exp(-(((x-111.5)/18)**2))+1.6*sin(36*t)+1.1*sin(81*t)];
    },90);
    return strips + guide([111.5,12],[111.5,138]) +
      fade(box(107,15,9,56,gold,1.25),[1,0.25,1]) +
      poly(profile(38),ink,1.5) + poly(profile(8),gold,1.5) + trace(profile(8));
  },

  // A triangular pattern and its transpose. The two selected cells trade indices.
  25843550() {
    const cell = (x,i,j) => [x+15*i,37.5+15*j];
    const matrix = (x,transpose) => many(6,i=>many(6,j=>{
      const dist = (transpose?-1:1)*(i-j);
      return dot(cell(x,i,j),1.1+3.4*exp(-0.72*Math.abs(dist-0.65)),ink,
        dist < -1 ? 0.28 : 0.93);
    })) + line(cell(x,0,0),cell(x,5,5),fine,0.8,0.7);
    const a=cell(22,4,2), b=cell(143,2,4);
    return matrix(22,false) + matrix(143,true) + guide(a,b) +
      target(a) + target(b) +
      move(dot(a,3,gold),[[0,0],[b[0]-a[0],b[1]-a[1]],[0,0]],5.5);
  },

  // Two policies for a three-reply cap. Gold leaves end a session early.
  25843581() {
    function tree(x,stop) {
      function grow(word,y,dy) {
        const p=[x+30*word.length,y];
        if (word===stop) return target(p);
        if (word.length===3) return dot(p,2.7);
        return dot(p,2.1) + each([-1,1],s => {
          const next=word+(s<0?'+':'-'), q=[p[0]+30,y+s*dy];
          return line(p,q,ink,1.15) + (stop.startsWith(next)?draw([p,q],gold,2):'') +
            grow(next,q[1],dy/2);
        });
      }
      return grow('',75,33);
    }
    return tree(12,'--') + guide([120,20],[120,130]) + tree(137,'-');
  },

  // A finite velocity aperture intersects two opposite angular cells.
  25843608() {
    const o=[111,75], R=58, a=-0.43;
    const cell = (t,c) => {
      const edge=r=>sample(u=>polar(o,r,t+0.66*(u-0.5)),18);
      return poly([...edge(24),...edge(R).reverse(),edge(24)[0]],c,1.5);
    };
    const cloud = range(66,i=>polar(o,5+4.9*Math.sqrt(i),2.4*i));
    return dots(cloud,1.55,fine,0.76) + many(3,i=>ring(o,24+17*i,ink,1,0.65)) +
      guide(polar(o,96,a+PI),polar(o,113,a)) + cell(a,gold)+cell(a+PI,ink) +
      each([0,1,2,3,4],i=>dot(polar(o,32+5*i,a+0.17*sin(4*i)),2.45,gold)) +
      dot(polar(o,42,a+PI),2.45) + trace([polar(o,67,a),polar(o,111,a)],7,2.6);
  },

  // A long pivotal bridge links two local neighborhoods in imaginary time.
  25843612() {
    const columns = [20,34,49,71,84,159,175,184,201,220];
    const bridge = [[84,75],[159,75]];
    return each(columns,(x,i)=>{
      const h=40+14*sin(i*2.3);
      return line([x,75-h],[x,75+h],fine,1.1) +
        dots([[x,75-h],[x,75+h]],1.9,ink) +
        (i===4||i===9?'':each([-1,1],s=>{
          const y=75+s*(10+14*(1+cos(i*3+s))/2);
          return line([x,y],[columns[i+1],y],ink,1.4) + dots([[x,y],[columns[i+1],y]],2.2);
        }));
    }) + poly(bridge,gold,1.9) + each(bridge,p=>target(p)) + trace(bridge);
  },

  // Two marked arms meet in space at successive crossings but remain distinct.
  25843615() {
    const xs=[18,96,145,177,199,214,224];
    const arm=sign=>xs.slice(1).flatMap((x,i)=>{
      const start=xs[i], h=(x-start)/2;
      return [[start+h,75+sign*(i%2?-1:1)*h],[x,75]];
    });
    const upper=[[13,70],[18,75],...arm(1),[230,69]];
    const lower=[[13,80],[18,75],...arm(-1),[230,81]];
    return each(xs,x=>guide([x,20],[x,130])) +
      poly(upper,ink,1.65)+poly(lower,gold,1.65) +
      dots(xs.map(x=>[x,75]),2.3,ink) + trace(lower,8) +
      target(upper.at(-1),ink,2.1);
  },

  // A critical box and its observation radius grow on the same lattice.
  25843617() {
    const o=[120,75];
    const lattice=many(9,i=>many(15,j=>{
      const p=[22+14*j,19+14*i], r=Math.hypot(i-4,j-7);
      return dot(p,1.15+1.9*exp(-0.55*r),ink,0.35+0.65*exp(-0.22*r));
    }));
    return lattice + each([14,28,42,56],(r,i)=>
      box(o[0]-r,o[1]-r,2*r,2*r,fine,0.9,0.64) +
      fade(ring(o,r,gold,1.45),[0.18,1,0.18,0.18,0.18],6,-1.5*i,0.9-i*0.14)) +
      target(o) + draw([o,[176,75]],gold,1.6);
  },
};
