// Original editorial plates, drawn in normalised coordinates. These are not result plots.
function plate(kind) {
  const content = [];
  const {sin, cos, PI, exp} = Math;
  const tau = PI * 2;
  const dot = (x,y,r=1) => content.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r}" fill="currentColor" stroke="none"/>`);
  function curve(steps, f, opacity=1, width=.62) {
    let d="";
    for(let j=0;j<=steps;j++){
      const [x,y]=f(j/steps);
      d+=(j?"L":"M")+x.toFixed(2)+" "+y.toFixed(2);
    }
    content.push(`<path opacity="${opacity}" stroke-width="${width}" d="${d}"/>`);
  }
  if(kind==="paths"){
    for(let k=0;k<42;k++) {
      const s=k/41;
      curve(140,t=>[4+152*t,51+sin(tau*t*.9)*4+sin(tau*(t*1.54+s*.42-.16))*(sin(PI*t)**1.15)*34+(s-.5)*15],.64,.74);
    }
  }else if(kind==="graph"){
    const points=Array.from({length:24},(_,i)=>{
      const a=tau*i/24;
      return [80+55*cos(a)+7*sin(3*a),51+43*sin(a)];
    });
    points.forEach(([x,y],i)=>{
      for(const off of [1,4,7,9]){
        let [u,v]=points[(i+off)%24];
        curve(1,t=>[x+(u-x)*t,y+(v-y)*t],.62,.63);
      }
      dot(x,y,1.45);
    });
  }else if(kind==="zeros"||kind==="time"){
    for(let k=0;k<39;k++){
      const s=k/39;
      curve(128,t=>{
        const a=tau*t;
        if(kind==="time")return [80+(48+21*s)*cos(a),51+31*sin(a*2+1.14*s)+9*sin(a)];
        const r=33+10*cos(5*a+tau*s);
        return [80+1.24*r*cos(a),52+r*sin(a)];
      },.65,.65);
    }
  }else if(kind==="window"){
    for(let i=0;i<39;i++){
      curve(76,t=>[13+i*3.45+6*sin(t*PI*2+i*.17),52+(2*t-1)*(13+29*exp(-((i-19)**2)/100))+5*cos(i*.28)],.85,.8);
      const v=i*.46;
      dot(13+i*3.45,51+cos(v)*12,1.3);
    }
  }else if(kind==="ranks"){
    for(let i=0;i<23;i++){
      const transform=(x,y)=>[80+37*x+28*y,50+11*x-16*y-19*x*y];
      curve(24,t=>transform(t*2-1,i/11-1),.75,.78);
      curve(24,t=>transform(i/11-1,t*2-1),.75,.78);
    }
  }
  return `<svg class="plate ${kind}" aria-hidden="true" viewBox="0 0 160 104" fill="none" stroke="currentColor" stroke-linejoin="round">${content.join("")}</svg>`;
}

// A small ex libris for each member. Keep the same plate from directory to profile.
function bookplate(member) {
  const [order, angle, width] = member.motif;
  const leaves = Array.from({length:order},(_,i)=>{
    const a = (360*i/order).toFixed(3);
    return `<ellipse cx="0" cy="-17" rx="${width}" ry="29" transform="rotate(${a}) rotate(${angle} 0 -17)"/>`;
  });
  return `<svg class="bookplate" viewBox="-52 -52 104 104" fill="none" stroke="currentColor" aria-hidden="true">
    <circle cx="0" cy="0" r="50" stroke-width=".72"/>
    <g stroke-width="1.05">${leaves.join("")}</g>
  </svg>`;
}
