// Open atlas for About. Offline artwork, drawn from coordinates and ink masks.
// Run with Node and sharp as described in notes.md. No source images are read.
const sharp = require("sharp");
const { join } = require("node:path");
const { PI, cos, sin, abs, min, max, floor, exp, sqrt, hypot } = Math;
const rad=PI/180;
const width=1600, height=520, leaf=700, margin=48;
const bounds={x:760,y:560};
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>min(1,max(0,t));
const ramp=t=>clamp(t)**2*(3-2*clamp(t));
const bell=t=>exp(-t*t);
function randomStream(seed) {
  return ()=>(seed=seed*16807%2147483647)/2147483647;
}

// Red and green store independent coverages of two inks. Blue reserves
// specular highlights for just a few stars. Dimensions are in the flat spread.
const ink="#f00", foil="#0f0", white="#00f";
const fixed=n=>+n.toFixed(2);
const polar=(x,y,r,a)=>[x+r*cos(a*rad),y+r*sin(a*rad)];
function engraving(compact, moving) {
  const draw=[], rand=randomStream(10321);
  // The same diagram is re-engraved at a coarser pitch on small displays.
  const weight=compact ? 1.64 : 1;
  function path(d,w=1,a=1,c=ink,dash="") {
    draw.push(`<path d="${d}" stroke="${c}" stroke-width="${w*weight}" stroke-opacity="${a}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`);
  }
  function line(p,q,...style) {
    path("M"+p.map(fixed)+"L"+q.map(fixed),...style);
  }
  function trace(count,fn,...style) {
    let d="";
    for(let i=0;i<=count;i++)d+=(i?"L":"M")+fn(i/count).map(fixed);
    path(d,...style);
  }
  function dot(x,y,r,a=1,c=ink) {
    draw.push(`<circle cx="${fixed(x)}" cy="${fixed(y)}" r="${fixed(r*(compact ? 1.32 : 1))}" fill="${c}" fill-opacity="${a}"/>`);
  }
  function circle(x,y,r,w=.82,a=.5,c=ink,dash="") {
    draw.push(`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${w*weight}" stroke-opacity="${a}" stroke-dasharray="${dash||'none'}"/>`);
  }
  function graduations(x,y,r,from,to,step,major,c=ink) {
    const ticks=["","",""];
    for(let i=from;i<to;i+=step) {
      const l=i%major===0?2:(i%(major/2)===0?1:0);
      ticks[l]+="M"+polar(x,y,r,i).map(fixed)+"L"+polar(x,y,r+[3.6,7,13][l],i).map(fixed);
    }
    ticks.forEach((d,i)=>path(d,[.66,.83,1][i],[.46,.58,.78][i],c));
  }
  function star(x,y,r,c=ink) {
    const d=Array.from({length:16},(_,i)=>polar(x,y,[r,r*.11,r*.46,r*.11][i%4],22.5*i).map(fixed)).join("L");
    draw.push(`<path d="M${d}Z" fill="${c}"/>`);
    dot(x,y,r*.15,.95,white);
  }
  // Paired rules with registration marks at the two margins.
  for(const side of [-1,1]){
    for(const j of [0,5])line([side*(leaf-margin+j),-536],[side*(leaf-margin+j),536],j ? .65:1,j ? .45:.7);
    for(let i=-65;i<=65;i++) {
      const major=i%5===0;
      line([side*652,i*8],[side*(major?641:647),i*8],major?1:.7,major ? .62:.35);
    }
  }

  // Left: a family of related curves inscribed in a graduated circle.
  const cx=-343,cy=-37;
  for(let i=0;i<24;i++) {
    line(polar(cx,cy,30,i*15),polar(cx,cy,i%6===0?249:222,i*15),.65,i%6===0 ? .49:.23,ink,i%6===0?"":"4 5");
  }
  for(const radius of [42,78,124,162,192,214,225,243,248,281]) {
    circle(cx,cy,radius,radius===225?1.35:.73,radius===225 ? .88:radius===243 ? .53:.3,ink,radius===192?"4 5":"");
  }
  graduations(cx,cy,225,-180,180,compact ? 2 : 1,10);
  graduations(cx,cy,68,-180,180,3,30,foil);
  for(let i=0;i<360;i+=30) {
    const [a,b]=polar(cx,cy,262,i);
    draw.push(`<text x="${fixed(a)}" y="${fixed(b+4)}" text-anchor="middle" fill="${ink}" opacity=".79" font-family="Georgia,serif" font-size="${compact ? 16 : 13}" letter-spacing="1">${(360-i)%360}°</text>`);
    dot(...polar(cx,cy,211,i),1.7,.9,foil);
  }
  const locus=(t,k)=>{
    const a=t*2*PI;
    const r=128+53*cos(2*a+2*PI*k)+10*cos(6*a-2*PI*k);
    return [cx+r*cos(a),cy+r*sin(a)];
  };
  const turns=moving ? 0 : compact ? 20 : 32;
  for(let i=0;i<turns;i++) trace(336,t=>locus(t,i/turns),1.01,.73);
  const triangle=[11,131,251,11].map(t=>polar(cx,cy,207,t).map(fixed));
  path("M"+triangle.join("L"),.91,.69,foil);
  for(const point of triangle.slice(0,3)) dot(...point,2.7,.92,foil);
  circle(cx,cy,27,1.1,.76);
  circle(cx,cy,10,.75,.93,foil);

  // Right: a star field on a second, off-centre coordinate grid.
  const rx=401,ry=342;
  draw.push('<defs><clipPath id="chart"><rect x="35" y="-544" width="617" height="1090"/></clipPath></defs><g clip-path="url(#chart)">');
  for(let i=1;i<=17;i++) circle(rx,ry,i*44,i%3===0?1.05:.74,i%3===0 ? .36:.23,ink,i%3===0?"":"2 3");
  for(let i=0;i<360;i+=7.5)line([rx,ry],polar(rx,ry,830,i),.76,i%15===0 ? .31:.16);
  graduations(rx,ry,352,180,360,1,10);
  circle(rx,ry,353,.7,.54);
  circle(rx,ry,369,.8,.53);

  for(let n=0;n<(compact ? 540 : 1070);n++) {
    const x=rand()*616+31,y=rand()*809-364;
    const mag=rand()**9;
    dot(x,y,.55+1.33*mag,.36+rand()*.51,rand()<.09?foil:ink);
  }
  // Illustrative asterisms, not an astronomical catalogue.
  const constellations=[
    [[18,-67],[98,-116],[118,-59],[202,-45],[257,-102],[333,-84],[408,-172]],
    [[52,186],[125,151],[216,162],[204,213],[274,250],[355,205],[438,261]],
    [[431,-90],[451,-6],[553,37],[576,103],[636,73]],
    [[431,-90],[522,-48],[553,37]],
    [[433,173],[505,140],[515,219],[572,259],[615,218],[659,272]],
    [[49,32],[115,42],[200,8],[202,-45]],
    [[106,-196],[229,-231],[262,-157],[323,-197],[390,-213]]
  ];
  const marked=new Set(), pointSize=randomStream(873);
  for(const chain of constellations){
    path("M"+chain.join("L"),1,.66);
    for(const [x,y] of chain) {
      const r=1.8+pointSize()*2;
      const key=x+","+y;
      if(marked.has(key))continue;
      marked.add(key);
      dot(x,y,r,1,pointSize()>.17?ink:foil);
      if(r>3) circle(x,y,r+4,.95,.65);
    }
  }
  for(const [x,y,r] of [[98,-116,10],[333,-84,11],[576,103,9],[125,151,12],[515,219,9],[405,55,7],[355,205,9],[288,150,6]])star(x,y,r);
  draw.push("</g>");

  // One construction line passes over the thread, through both studies.
  path("M-652 -240C-531 -272 -459 -94 -343 -37C-135 65 74 180 314 86Q476 22 652 -103",1.9,.98,foil);
  path("M-652 -231C-531 -263 -459 -85 -343 -28C-135 74 74 189 314 95Q476 31 652 -94",.9,.74,foil,"2 6");
  dot(cx,cy,5.1,1,foil);
  dot(cx,cy,2.1,1,white);
  const fx=314,fy=86;
  for(const a of [-75,15])line(polar(fx,fy,-296,a),polar(fx,fy,299,a),.82,.69,foil,"7 7");
  graduations(fx,fy,119,0,360,3,30,foil);
  circle(fx,fy,118,1,.76,foil);
  circle(fx,fy,112,.69,.41);
  circle(fx,fy,58,.95,.73,foil,"1 4");
  circle(fx,fy,39,.91,.84,foil);
  circle(fx,fy,30,1.1,.93,foil);
  for(let i=0;i<8;i++)line(polar(fx,fy,51,i*45),polar(fx,fy,68,i*45),1.1,.8,foil);
  star(fx,fy,40,foil);
  return draw.join("");
}

async function inkMap(scale,compact,moving=false){
  const {x,y}=bounds;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${2*x*scale}" height="${2*y*scale}" viewBox="-${x} -${y} ${x*2} ${y*2}" fill="none">
    <rect x="-${x}" y="-${y}" width="${x*2}" height="${y*2}" fill="#000"/>${engraving(compact,moving)}</svg>`;
  return sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
}

// Map the flat drawing onto the two curved surfaces of the open book.
// Integral of the local slope preserves distances on the printed sheet.
const roll=.188, pitch=.87;
const fall=sqrt(1-pitch*pitch);
function profile(u) {
  const a=abs(u), t=a/leaf;
  return 42*(1-exp(-a/56))+22*sin(PI*t)-31*t*t+6*sin(t*PI*2)*(u<0?1:-1);
}
const arcs=[-1,1].map(side=>{
  const lengths=new Float32Array(leaf*4+2);
  for(let j=1;j<lengths.length;j++){
    lengths[j]=lengths[j-1]+hypot(.25,profile(side*j/4)-profile(side*(j-1)/4));
  }
  return lengths;
});
function station(u) {
  const t=abs(u)*4, j=floor(t), arc=arcs[+(u>0)];
  return Math.sign(u)*mix(arc[j],arc[j+1],t-j);
}
function grainField() {
  const rand=randomStream(47441);
  const grid=Float32Array.from({length:512**2},()=>2*rand()-1);
  return (x,y)=>{
    const i=floor(x),j=floor(y),p=i&511,q=(i+1)&511,m=(j&511)*512,n=((j+1)&511)*512;
    return mix(mix(grid[m+p],grid[m+q],x-i),mix(grid[n+p],grid[n+q],x-i),y-j);
  };
}

const stock=[
  { paper:[239,239,235],edge:[238,236,231],desk:[197,200,199], cloth:[36,58,76],
    pen:[34,65,87],gold:[139,88,32],highlight:[255,246,197] },
  { paper:[18,31,51],edge:[65,79,92],desk:[9,15,23],cloth:[8,17,33],
    pen:[155,187,216],gold:[240,199,144],highlight:[255,251,223] }
];

function render(scale,night,texture){
  const palette=stock[+night], grain=grainField(), rand=randomStream(35271);
  const W=width*scale,H=height*scale, rgb=Buffer.alloc(W*H*3);
  const c=cos(roll), s=sin(roll);
  for(let py=0;py<H;py++) for(let px=0;px<W;px++){
    const x=(px+.5)/scale-753, y=(py+.5)/scale-height/2;
    const u=x*c-y*s, d=abs(u), side=Math.sign(u);
    const z=profile(u), v=(y*c+x*s+z*fall)/pitch;
    const f=grain(u*.59,v*1.1)*4.2+grain(u*.19,v*.31)*1.7+grain(u*.043,v*.071)*1.2;
    const textureNoise=(rand()-.5)*6+f;
    let base, light=1, specular=0, metal=0, paper=0, accent=0, starLight=0, dust=0, burnish=0;
    if(d>leaf) {
      const k=d-leaf;
      if(k<19){
        const page=(k+.29*sin(v/149+k*.09)+.007*k*grain(0,v/15))*1.06;
        light=.65+.09*sin(page*2.5)+.12*sin(page*4.6)-k*.007;
        base=palette.edge;
      }else if(k<27){
        base=palette.cloth;
        light=1.13-.56*bell((k-26)/1.5);
        specular=26*bell((k-24.4)/1);
      }else{
        base=palette.desk;
        light=1-.58*exp((27-k)/(side===1?16:6));
      }
    }else{
      base=palette.paper;
      const sx=station(u);
      const a=(sx+bounds.x)*scale-.5,b=(v+bounds.y)*scale-.5;
      const stride=bounds.x*2*scale*3;
      const j=floor(b)*stride+floor(a)*3;
      const sample=offset=>{
        const i=j+offset;
        return mix(mix(texture[i],texture[i+3],a-floor(a)),mix(texture[i+stride],texture[i+stride+3],a-floor(a)),b-floor(b))/255;
      };
      paper=sample(0);
      metal=sample(1);
      accent=sample(2);
      const slope=profile(u+.5)-profile(u-.5);
      const tilt=(.84+.47*slope)/sqrt(1+slope*slope);
      const shadow=exp(-d/53)*.37+.22*exp(-d/6);
      const reflected=.09*bell((d-154)/146);
      const sheen=bell((sx-314)/184)*bell((v-86)/169);
      if(sx>0){
        const dy=v-86+(sx-314)*.44;
        const cloud=grain(sx/52,dy/27)+.49*grain(sx/13,dy/10)+.17*grain(sx/4,dy/4);
        dust=sheen*(.48*bell((dy+17*cloud)/61)+.36*bell((dy-35+28*cloud)/73))*(1+.55*cloud);
        const r=hypot(sx-314,v-86);
        starLight=bell(r/81)*.18+bell(r/21)*.65+bell(r/7);
      }
      light=(night?1.07+.25*sheen:.973)*(.39+.69*tilt+reflected-shadow);
      light=max(.19,light+.025*cos(.007*v+.014*u));
      if(!night && light>.99)light=.99+.068*(1-exp(-12*(light-.99)));
      if(night)specular+=8*reflected+2*bell((d-173)/210)+2*sheen;
      specular+=16*bell((d-699.05)/.81);
      burnish=bell((u-v*.32-286)/65)+.7*bell((u+v*.4+370)/89);
      // Waxed cotton, laid in the valley of the saddle stitch.
      const phase=(v+9021)%84, seam=abs(u-.66*sin(v/27));
      light*=1-.36*bell(seam/3.8)*bell((phase-8)/5)-.27*bell(seam/3.4)*bell((phase-76)/5);
      if (phase>8 && phase<76 && seam<3.8) {
        const thread=bell(seam/1.28)*ramp((phase-8)/4)*ramp((76-phase)/4);
        specular+=(night?110:87)*thread*(.83+.17*sin(v*2+u*1.5));
      }
    }
    const target=(py*W+px)*3;
    for(let k=0;k<3;k++){
      const shade=night ? .53+.47*light : light;
      let value=base[k]*light;
      value+=(night?[22,27,45][k]:[-3,-2,0][k])*dust;
      value=mix(value,palette.pen[k]*shade,paper);
      value=mix(value,palette.gold[k]*shade+burnish*(night ? 1 : .49)*[47,52,55][k],metal);
      value=mix(value,palette.highlight[k]*shade,accent);
      if(night)value+=starLight*[119,91,60][k];
      rgb[target+k]=255*clamp((value+specular+textureNoise+.5)/255);
    }
  }
  return sharp(rgb,{raw:{width:W,height:H,channels:3}});
}

async function exportAtlas() {
  for(const compact of [false,true]) {
    const scale=compact ? 2 : 4;
    const texture=await inkMap(scale,compact);
    for(const night of [false,true]) {
      const stem="atlas"+(night?"-night":"")+(compact?"-compact":"");
      const art=render(scale,night,texture);
      for(const density of [1,2]) {
        const file=stem+(density===2?"@2x":"")+".webp";
        await art.clone().resize((compact ? 720 : 1440)*density)
          .webp({quality:95,effort:5,smartSubsample:true})
          .toFile(join(__dirname,"../public/assets",file));
      }
    }
  }
}
// Keep the engraved grid, binding and star field fixed under the live curves.
async function exportMotion(){
  for(const compact of [true,false]){
    const scale=compact ? 2 : 3;
    const texture=await inkMap(scale,compact,true);
    for(const night of [false,true]){
      const name='atlas-motion'+(night?'-night':'')+(compact?'-compact':'')+'.webp';
      await render(scale,night,texture).resize(compact?1120:2240)
        .webp({quality:94,effort:5,smartSubsample:true})
        .toFile(join(__dirname,'../public/assets',name));
    }
  }
}
if (process.argv.includes('--motion-only')) exportMotion();
else exportAtlas().then(exportMotion);
