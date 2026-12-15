// Astrmira — fore edges in grazing light.
// Offline renderer. Run "node design/folio.cjs" with sharp installed to export both themes.
// All dimensions are in the same 1774 × 887 space as assets/mira.svg.
const sharp = require("sharp");
const {join} = require("node:path");
const {min, max, floor, exp, hypot} = Math;
const output = join(__dirname, "../public/assets");
const width = 1774, height = 887;
// A low-resolution optical map lets the browser replace the clouds in the
// finished poster without repainting the individual leaves, stars or grain.
const mapSize = {width, height, channels:4};
const skyMap = Buffer.alloc(width*height*4);

// Stations along the book. Each row is the top edge of ONE sheet from left
// to right. A natural cubic spline through a row gives it a continuous bend.
// The widest gaps transmit extra light from the shared galaxy.
const x = [0, 200, 400, 600, 800, 1000, 1160, 1280, 1400, 1520, 1640, 1774];
const pages = [
  [938,902,851,765,644,436,220, 93, 30, 28, 67,138],
  [949,913,863,781,660,455,242,118, 64, 51, 88,169],
  [954,918,868,785,665,463,253,128, 75, 62, 97,176],
  [959,923,873,790,672,484,291,178,119, 99,121,185],
  [963,927,877,794,677,493,302,191,131,106,126,190],
  [974,938,888,806,697,532,365,267,197,159,159,204],
  [978,942,892,810,701,540,375,278,206,166,167,210],
  [983,947,897,815,708,551,393,298,230,192,190,221],
  [999,963,914,827,723,581,434,349,284,234,215,232], // upper sky
  [1004,968,919,831,728,597,467,383,312,267,241,247], // middle sky
  [1011,975,926,837,737,613,488,401,330,282,253,257],
  [1021,985,936,846,746,628,508,421,352,301,269,270],
  [1026,990,941,851,751,639,521,432,362,312,280,282], // lower sky
  [1034,998,949,857,760,650,539,452,388,346,321,318],
  [1039,1003,954,862,765,657,548,462,401,363,341,341],
  [1044,1008,959,867,770,664,557,474,415,373,349,348],
  [1053,1017,968,875,780,676,572,495,440,400,371,365],
  [1062,1026,977,883,788,690,602,537,475,431,398,380],
  [1082,1043,986,907,816,722,646,597,550,509,474,451],
  [1111,1084,1038,962,887,812,753,719,693,670,652,635],
  [1120,1091,1047,970,895,823,770,742,715,693,672,657],
  [1126,1097,1052,975,901,830,778,749,722,701,684,677],
  [1143,1117,1073,997,919,855,809,778,749,733,724,718],
  [1157,1130,1085,1008,932,872,827,796,774,763,766,780]
];
// The two thin leaves turning behind the bound stack.
const fly = [
  [893,853,797,699,478,184,166,103,81,95,133,200],
  [903,865,814,716,531,278,202,147,130,156,197,242],
  [915,877,829,735,565,383,283,203,172,182,230,261],
  [925,888,840,751,584,421,311,248,224,229,262,290]
];

// Tridiagonal solve for the second derivatives at the stations.
function spline(y) {
  const n = x.length, m = Array(n).fill(0), k = Array(n).fill(0);
  for (let j=1; j<n-1; j++) {
    const a=x[j]-x[j-1], b=x[j+1]-x[j];
    const r=1/(2*(a+b)-a*k[j-1]);
    k[j]=b*r;
    m[j]=(6*((y[j+1]-y[j])/b-(y[j]-y[j-1])/a)-a*m[j-1])*r;
  }
  for (let j=n-2; j>0; j--) m[j]-=k[j]*m[j+1];
  return u=>{
    let j=0;
    while(j<n-2 && u>x[j+1]) j++;
    const h=x[j+1]-x[j], t=(u-x[j])/h, s=1-t;
    return y[j]*s+y[j+1]*t+((s*s*s-s)*m[j]+(t*t*t-t)*m[j+1])*h*h/6;
  };
}
const stack = pages.map(spline), loose = fly.map(spline);

// Each sheet has its own exposure at the lip, in the recess, tint from
// reflected light, and exposed thickness. The sky sits in the cooler recesses.
const finish = [
  [243,221, .15,1.26], [242,205,.45,1.5], [236,191,.65,1.15],
  [246,213,.5,1.56], [232,175,.47,1.07], [237,192,.29,1.34],
  [224,157,-.1,1.10], [232,180,.12,1.56],
  [204,132,-.94,1.35], [200,117,-1,1.39],
  [229,187,-.04,1.36], [243,208,.2,1.57], [193,116,-1,1.21],
  [197,139,-.52,1.12], [217,166,-.22,1.09], [210,153,-.29,1.24],
  [229,182,-.08,1.63], [224,181,.02,1.82], [230,175,.04,2.15],
  [222,181,.21,1.43], [236,195,.33,1.93], [224,183,.19,1.65],
  [233,195,.23,1.92], [224,175,.05,2.12]
];
const turning = [[241,219,.16,1.38],[234,208,.4,1.3],null,[235,208,.33,1.16]];

// The clamped leaves travel in pairs. Interpolate the companion in
// local sheet coordinates so the individual edges always stay apart.
const pairs = [
  [0, .62, .80, [239,197,.28,1.02]],
  [4, .38, .27, [232,182,.72,1.14]],
  [7, .46, .35, [227,170,-.28,1.22]],
  [10,.45, .27, [229,197,.14,1.4]],
  [15,.51, .66, [214,150,-.26,1.08]],
  [16,.49, .31, [220,168,-.07,1.24]],
  [17,.17, .09, [218,179,.09,1.44]],
  [21,.42, .25, [221,193,.36,1.46]]
];
const paper=[], stocks=[];
for(let i=0;i<stack.length;i++){
  paper.push(stack[i]);
  stocks.push([...finish[i],i]);
  for(const [j,start,end,stock] of pairs){
    if(i!==j)continue;
    paper.push(u=>mix(stack[j](u),stack[j+1](u),mix(start,end,smooth((u-830)/735))));
    stocks.push([...stock,j+.5]);
  }
}
const clamp = t=>min(1,max(0,t));
const mix = (a,b,t)=>a+(b-a)*t;
const smooth = t=>clamp(t)**2*(3-2*clamp(t));
const bell = x=>exp(-x*x);

// Value noise stretched along the grain of the paper. A fixed table makes
// the surface repeatable at each export scale, with no photographic input.
let seed=1961;
const table=Float32Array.from({length:512*512},()=>((seed=seed*16807%2147483647)/1073741824-1));
function noise(u,v) {
  const i=floor(u), j=floor(v), a=smooth(u-i), b=smooth(v-j);
  const left=i&511, right=(i+1)&511, top=(j&511)*512, bottom=((j+1)&511)*512;
  return mix(mix(table[top+left],table[top+right],a),mix(table[bottom+left],table[bottom+right],a),b);
}

// Once per column, project a sheet's thickness along its normal. Vary
// incident light slowly across the bend, separately from the fine fibres.
function surface(curves, stock, i, u) {
  const f=curves[i], top=f(u), bottom=curves[i+1]?.(u) ?? top+178;
  if (!stock[i]) return {top,bottom,blank:true};
  const [lip,base,tint,thickness,leaf=i]=stock[i];
  const slope=f(u+.5)-f(u-.5), cosine=1/hypot(1,slope);
  const rim=thickness*(.90+.21*noise(u/292,i*9+.7))/cosine;
  const back=curves===loose;
  const depth=bottom-top;
  const left=1-smooth((u-435)/705);
  const fold=bell((u-1120-leaf*6)/245);
  const reflected=bell((u-1450-leaf*13)/280);
  const warmth=tint>0 ? tint*(.75+.76*fold) : tint*(1-left*.92)*(.36+.64*bell((u-1450)/305));
  const skylight = back ? .13 : .33*left;
  const opening=leaf===8 || leaf===9 || leaf===12;
  const dark = back ? 0 : fold*(leaf<4?7:11) - reflected*(leaf===11?7:1);
  const swing = noise(u/373,i*27);
  const grazing=bell((u-880-leaf*22)/144);
  const transmission=bell((u-1280+leaf*48)/253);
  const lightPool=back ? 0 : 22*swing+8*noise(u/155,i*27);
  const shadeWeight=leaf>4 && leaf<16 ? 1:.52;
  const occlusion=max(0,1-depth*cosine/23)*shadeWeight;
  const edge=mix(lip-dark*.58+lightPool*.53-8*occlusion+7*transmission,246,skylight);
  const shade=mix(base-dark+lightPool-32*occlusion-14*grazing*shadeWeight,213,skylight);
  const glint = min(254,246-max(0,223-edge)*.72+14*swing+7*noise(u/91,i*21)+9*grazing);
  const hard = .6+.48*noise(u/340,39*i+248);
  const cast=clamp(.48+.54*noise(u/360,i*37+.55));
  const tintFade=clamp(reflected+fold*.79);
  // Soft illumination through the turning leaf and a narrow band of
  // reflected skylight where the open pages turn away from the binding.
  const spill=back ? 0 : (leaf<8 ? 14 : 5)*bell((u+top*.43-1370)/123);
  const recess=(1-smooth((depth*cosine-4)/40))*(.4+cast*.6);
  const sunlight = back ? 0 : (leaf<8 ? 20 : 7)*bell((u+top*.32-1143)/122);
  const translucency=bell((u-924-20*i)/153);
  return {top,bottom,depth,edge,shade,glint,warmth,cosine,rim,i:leaf,opening,hard,cast,tintFade,translucency,spill,recess,sunlight,
    tooth:min(1,.24+depth/32)*(back ? .56:1), offset:i*36.51, back};
}

// Validate both the bend and the thickness of the cut edge. A crossing or
// a rim wider than its sheet would hide the next sheet in the illustration.
function inspectEdges(curves, stock) {
  let gap=Infinity, clear=Infinity;
  for(let i=0;i<curves.length-1;i++) {
    for(let px=0;px<width*4;px++) {
      const u=px/4;
      const p=surface(curves,stock,i,u);
      if(p.top>=height || p.blank) continue;
      if(p.depth<=p.rim) throw Error(`Sheet ${i}: rim meets the next edge at ${u}`);
      gap=min(gap,p.depth*p.cosine);
      clear=min(clear,(p.depth-p.rim)*p.cosine);
    }
  }
  console.log(curves.length, "curves. Minimum spacing:",gap.toFixed(2),"of which visible face:",clear.toFixed(2));
}

// One continuous arc in book coordinates. The sky has its own curvature,
// separate from the stack, and never restarts at a sheet boundary.
const galacticPlane = spline([1000,951,895,841,762,632,490,392,302,223,177,162]);
// A few more prominent stars give the outer field depth. Keep their
// cores circular even where the page curves steeply through the frame.
const featureStars=[
  [1005,315,.38], [1050,565,.41], [1182,536,.74], [1267,296,.65],
  [1331,208,.32], [1377,472,.51], [1554,176,.89], [1584,461,.3],
  [1688,256,.46]
];
function nightSky(u) {
  const rise=smooth((u-576)/613);
  const centre=galacticPlane(u);
  const cos=1/hypot(1,galacticPlane(u+.5)-galacticPlane(u-.5));
  const bulge=bell((u-1345)/223);
  return {
    centre,cos,rise,bulge,
    nearby:featureStars.filter(([x,,size])=>Math.abs(u-x)<size*24),
    fill:bell((u-1140)/610),
    width:61+bulge*53+49*bell((u-1630)/240),
    core:bell((u-1360)/119), blue:bell((u-1510)/234),
    amber:bell((u-1459)/75), tail:bell((u-1025)/216)
  };
}

// One point source per irregular cell, with very few bright ones.
function skyDust(u,v) {
  const x=u/2.4, y=v/2.4;
  const j=(Math.imul(floor(x),73856093)^Math.imul(floor(y),19349663))&262143;
  const px=x-floor(x)-.5-table[j]*.38;
  const py=y-floor(y)-.5-table[j^3729]*.38;
  const flux=(.5+.5*table[j^5947])**5;
  return (40+flux*250)*exp(-(px*px+py*py)/(.009+.035*flux));
}

// More distant points extend past the luminous arm, leaving dark sky
// between them. The bright points carry small round optical halos.
function distantStars(u,v) {
  const x=u/11, y=v/11;
  const j=(Math.imul(floor(x),197831)^Math.imul(floor(y),70489))&262143;
  const power=(table[j]+1)*.5;
  if(power<.62) return 0;
  const px=11*(x-floor(x)-.5-.35*table[j^3767]);
  const py=11*(y-floor(y)-.5-.35*table[j^20193]);
  const q=px*px+py*py, flux=power**15;
  return (exp(-q/(.14+.73*flux))*300+exp(-q/5)*29)*flux;
}

function nightPixel(rgb,pos,p,u,v,sky,dither,t=0,rim=0,fibre=0,record=false) {
  const {rise,fill,core,blue,amber,tail,bulge}=sky;
  const shade=fill*bell((v-456)/511);
  let r=8+6*shade, g=14+11*shade, b=23+21*shade;
  if(p && !p.blank) {
    const i=p.i;
    const band=bell((i-9.5)/6.8);
    const exposure=.22+.78*rise;
    const key=exposure*(.32+.68*fill);
    const silver=(p.glint-158)/86;
    const edge=(1-t)*(1-.32*t);
    const contact=exp(-(p.bottom-v)*p.cosine/2.1);
    const flash=core+.62*blue+.38*tail;
    const moon=key*(.9+.32*noise(u/240,19*i));
    let face=(.28+.64*edge)*moon*(.62+(p.edge-170)/125);
    let glint=rim*moon*(.23+.77*silver);
    if(p.back) {
      face*=.71;
      glint*=.48;
    }
    const tone=fibre*(.3+.58*moon)+dither*.55;
    const light=face*(1-contact*.58);
    r=6+light*39+glint*64+tone;
    g=11+light*53+glint*78+tone;
    b=20+light*73+glint*97+tone;
    if(!p.back) {
      const scatter=band*flash;
      const reflection=scatter*(.11+.23*edge+.28*rim);
      const fire=bell((i-11)/4.4)*(.6*core+amber*.49+.14*tail);
      const warm=fire*(.4+.5*edge+rim)*(.76+.38*noise(u/67,i*5));
      r+=reflection*(40+21*core)+warm*65;
      g+=reflection*(56+16*core)+warm*54;
      b+=reflection*(84+12*core)+warm*49;
    }
  }

  // Sample the clouds in a single shared coordinate system. Only the
  // transmission of the paper changes as we cross a page.
  const h=(v-sky.centre)*sky.cos;
  if (rise>0 && Math.abs(h)<sky.width*5) {
    const large=noise(u/117,h/53);
    const small=noise(u/62,h/32)+.6*noise(u/27,h/16)+.38*noise(u/11,h/9)
      +.26*noise(u/4,h/3)+.12*noise(u/1.6,h/1.5);
    const warp=large*.23+small*.15;
    const z=h/sky.width+warp;
    const haze=bell(z/1.55);
    const glow=bell((z+.06)/.91);
    const arms=bell((z-.24)/.3)+.85*bell((z+.34)/.19);
    const dust=bell((z+.046+small*.064)/.15);
    const cloud=max(0,(glow*.59+arms*.71)*(1+.43*small+.22*large)-.5*dust);
    const gas=smooth((u-620)/452)*(.43*bulge+.6*blue+.68*tail);
    const hot=(.53*core+.37*amber+.14*tail)*bell((z-.19)/.56);
    // Thin sheets pass more light than their cut edges and foreground faces.
    const visible=p && !p.blank;
    const transmission=visible
      ? (p.back ? .52 : .30+.53*t+(p.opening ? .17 : 0))*(1-.64*rim)
      : .37;
    const bright=gas*cloud*transmission;
    const cool=gas*haze;
    const warm=hot*bright;
    // Transmission, existing cool and warm emissions, signed distance to the arm.
    if(record && u>640){
      const j=(floor(v)*width+floor(u))*4;
      if(Math.abs(h)<sky.width*2.15){
        skyMap[j]=255*clamp(gas*transmission);
        skyMap[j+1]=255*clamp(bright*.5);
        skyMap[j+2]=255*clamp(warm);
      }
      // Extend the distance outside the active band to avoid a false edge
      // when neighbouring texels are interpolated on a smaller screen.
      skyMap[j+3]=255*clamp(.5+.2*h/sky.width);
    }
    const sparks=skyDust(u,v)*(.3+.6*transmission)*gas*(.12*haze+.71*cloud);
    let stars=sparks+distantStars(u,v)*bell(h/302)*(.41+rise*.40)*smooth((u-625)/394)*(1-rim);
    for (const [x,y,size] of sky.nearby) {
      const dx=(u-x)/size, dy=(v-y)/size;
      if(Math.abs(dy)>24) continue;
      const rr=dx*dx+dy*dy;
      const cross=bell(dx/.52)*bell(dy/8)+bell(dy/.53)*bell(dx/6);
      stars+=size*(68*cross+32*exp(-rr/92)+96*exp(-rr/8))+302*exp(-rr/2.3);
    }
    r+=cool*12+bright*(36+blue*30)+warm*132+stars;
    g+=cool*14+bright*57+warm*96+stars;
    b+=cool*30+bright*100+warm*28+stars;
  }
  rgb[pos]=nightTone(r,dither);
  rgb[pos+1]=nightTone(g,dither);
  rgb[pos+2]=nightTone(b,dither);
}

function nightTone(c,dither) {
  // Leave headroom for the few sharp stars in the SVG layer.
  const luminance=c<174 ? c : 174+72*(1-exp((174-c)/72));
  return max(0,luminance+.5+dither*.64);
}

async function render(scale, night=false) {
  const w=width*scale,h=height*scale, rgb=Buffer.alloc(w*h*3);
  for(let px=0;px<w;px++) {
    const u=(px+.5)/scale;
    const row=paper.map((_,i)=>surface(paper,stocks,i,u));
    const rear=loose.map((_,i)=>surface(loose,turning,i,u));
    const environment=247.5-5.5*bell((u-1190)/700);
    const sky=night && nightSky(u);
    let a=0,b=0;
    for (let py=0;py<h;py++) {
      const v=(py+.5)/scale;
      while (a+1<row.length && v>=row[a+1].top) a++;
      while (b+1<rear.length && v>=rear[b+1].top) b++;
      const p=v>=row[0].top ? row[a] : v>=rear[0].top ? rear[b] : null;
      const dither=table[(px*131+py*11939)&262143];
      const pos=(py*w+px)*3;
      let light, tint=0;
      if(!p || p.blank) {
        if(night) { nightPixel(rgb,pos,p,u,v,sky,dither,0,0,0,scale===1); continue; }
        light=environment+2*v/height+noise(u/2,v/2)*.92+noise((u+v)/31,v/9)*.57;
      } else {
        const y=v-p.top, d=y*p.cosine;
        const t=clamp((y-p.rim)/(p.depth-p.rim));
        const grainV=p.offset+d*.97+.04*u+noise(u/35,v/51)*1.35;
        const grain=noise(u*.34,grainV*1.46)*3.6+noise(u*.89,grainV*2.1)*2.8+
          noise(u*.117,grainV*.57)*1.6+noise(u*.044,grainV*.12)*1.22;
        const tooth=grain*p.tooth*(.51+.9*(1-t));
        const line = 1-smooth(.5+(p.cosine*(y-p.rim)+.08*grain)/.86);
        if(night) { nightPixel(rgb,pos,p,u,v,sky,dither,t,line,tooth,scale===1); continue; }
        // Paper has a flat cut face followed by a broad matte surface.
        // Occlusion is strongest just before the next sheet.
        const darkening=mix(t*(1.88-.88*t),t*t,p.hard);
        const falloff=smooth((t-p.cast*.5)/.48);
        const contact=exp(-(p.depth-y)*p.cosine/1.25);
        const bounce=bell((t-.84)/.19)*p.cast*(p.opening?5:15);
        const bevel=exp(-max(0,y-p.rim)*p.cosine/1.65);
        const occlusion=mix(darkening,falloff,p.back ? .06:p.i>=17 ? .14 : .23);
        light=mix(p.edge,p.shade,occlusion)+tooth*1.59+bounce
          -(p.back?2:19*p.hard)*contact+(p.opening?8:6)*bevel;
        if(!p.back) light+=p.translucency*(1-t)*7+p.sunlight*(.32+.68*t)-p.spill*(.28+.72*t);
        light-=20*contact*p.recess+10*p.recess*exp(-max(0,y-p.rim)*p.cosine/.89);
        if(p.back) light+=5*bell((u+v*.44-1014)/79)-5*bell((u-1137)/158);
        if(p.i>16) light+=13*bell((u-.22*v-971)/260)-7*bell((u-.2*v-1429)/264);
        if (p.opening) light=mix(light,208-20*t,.48*(1-p.tintFade));
        const shine=p.glint+grain*.66-4.6*bell((d-.27)/.15);
        light=mix(light,shine,line);
        tint=p.warmth*(1-line)*(.28+.72*darkening);
        if(p.back) light=mix(light,environment,.30*(1-smooth((u-570)/452)));
        if(!p.back && p.i<6) tint+=.22*bell((u-1100)/297);
      }
      const value=light+.87*dither;
      rgb[pos]=min(255,value+max(0,tint)*5+min(0,tint)*15+.5);
      rgb[pos+1]=min(255,value+max(0,tint)*2.2+.5);
      rgb[pos+2]=min(255,value-1-max(0,tint)*9-min(0,tint)*17+.5);
    }
  }
  // A shallow plane of focus keeps the outer leaves soft while the
  // central cut edges and the unprinted foreground retain their fibres.
  const raw={width:w,height:h,channels:3};
  const soft=await sharp(rgb,{raw}).blur(1.06*scale).raw().toBuffer();
  for (let px=0;px<w;px++) {
    const u=(px+.5)/scale;
    const bundle=stack[0](u);
    const focus=stack[9](u);
    const foreground=stack[19](u);
    for(let py=0;py<h;py++) {
      const v=(py+.5)/scale;
      const back=.76*smooth((focus-v)/max(1,focus-bundle+16));
      const front=.58*smooth((v-foreground+12)/110);
      const flanks=.25*bell((u-521)/323);
      const amount=min(.93,back+front+flanks);
      let k=(py*w+px)*3;
      for(let c=k;c<k+3;c++) rgb[c]=mix(rgb[c],soft[c],amount)+.5;
    }
  }
  return sharp(rgb,{raw});
}
async function exportPaper() {
  inspectEdges(paper,stocks);
  inspectEdges(loose,turning);
  for(const night of [false,true]) {
    const art=await render(4,night);
    for(const w of [3548,720]){
      const file="folio"+(night?"-night":"")+(w===720?"-small":"")+".webp";
      await art.clone().resize(w).webp({quality:94,effort:5}).toFile(join(output,file));
    }
  }
}
async function exportMotion() {
  await render(1,true);
  await sharp(skyMap,{raw:mapSize}).webp({lossless:true,effort:5})
    .toFile(join(output,'folio-light.webp'));
}
if (process.argv.includes('--motion-only')) exportMotion();
else exportPaper().then(exportMotion);
