#version 300 es
precision highp float;

in vec2 uv;
out vec4 frag;
uniform sampler2D poster;
uniform sampler2D field;
uniform sampler2D noiseGrid;
uniform float time;
uniform bool night;

float bell(float x) { return exp(-x*x); }
float noiseAt(vec2 p) {
  vec2 samplePos = floor(p) + smoothstep(0.,1.,fract(p)) + .5;
  return texture(noiseGrid, samplePos / 512.).r * 2. - 1.;
}

void main() {
  // Same frame and object-position as the static illustration. Leave the paper
  // outside the translucent arm untouched at its full print resolution.
  vec4 mask = texture(field,uv);
  float u = uv.x*1774.;
  float offset = (mask.a-.5)*5.;
  if (mask.r<.002 || abs(offset)>1.94) { frag=vec4(0.);return; }
  float taper = (1.-smoothstep(1.22,1.93,abs(offset)))*smoothstep(735.,980.,u);
  float bulge=bell((u-1345.)/223.);
  float h=offset*(61.+bulge*53.+49.*bell((u-1630.)/240.));

  // Each scale carries the next one at a different velocity. All of the
  // cut edges sample the same evolving cloud, even across separate leaves.
  float t=time;
  float body=noiseAt(vec2((u-14.2*t)/112.,h/58.+.075*t));
  float fold=noiseAt(vec2((u-21.7*t)/50.+body*.89,h/29.+body*.4-.064*t));
  float filament=noiseAt(vec2((u-10.1*t)/25.+.81*fold,h/15.+.61*body+.37*fold));
  float fine=noiseAt(vec2(.089*u-1.46*t+fold,h*.123+filament*.56-.083*t));
  float grain=noiseAt(vec2(.203*u-2.66*t+.59*filament,h/4.5+fine*.58));
  float f=fold+.61*filament+.36*fine+.19*grain;
  float z=offset+.135*cos(u*.006-.28*t)+.053*sin(u*.027-.46*t)+body*.19+f*.132;
  float arms=bell((z-.2)/.34)+.79*bell((z+.35)/.19);
  float seam=bell((z+.062+.057*filament)/.129);
  float cloud=max(0.,(bell(z/.91)*.56+arms*.68)*(1.+f*.47+body*.27)-.49*seam);
  float heat=.53*bell((u-1360.)/119.)+.37*bell((u-1459.)/75.)+.14*bell((u-1025.)/216.);
  float light=cloud*mask.r;
  float hot=light*heat*(.82+.26*sin(u*.015-t*.55))*bell((z-.14)/.61);
  vec3 paper=texture(poster,uv).rgb;
  vec3 change;
  float blend=taper*smoothstep(.0,.14,mask.r);
  if(night){
    // Replace the original diffuse glow, preserving the drawn grain,
    // reflections and stationary points of starlight in the poster.
    vec3 blue=vec3(34.+27.*bell((u-1510.)/234.),54.,91.);
    vec3 base=paper*255.;
    // Undo the highlight roll-off in folio.cjs before changing its radiance.
    vec3 raw=min(base,174.)-72.*log(max(vec3(.01),1.-max(base-174.,0.)/72.));
    vec3 original=vec3(36.+30.*bell((u-1510.)/234.),57.,100.)*(2.*mask.g)
                  +vec3(132.,96.,28.)*mask.b;
    vec3 radiance=max(raw*.47,raw-original*.88)+blue*light+vec3(136.,97.,36.)*hot;
    radiance=min(radiance,174.)+72.*(1.-exp(-max(radiance-174.,0.)/72.));
    change=(radiance-base)*(1.-smoothstep(.91,.99,paper.r));
  }else{
    float ink=smoothstep(.012,.12,paper.b-paper.r);
    change=(.16+.84*ink)*(vec3(42.,36.,23.)*light+vec3(42.,24.,0.)*hot+
             vec3(-43.,-22.,8.)*mask.r*bell(z/1.37));
  }
  frag=vec4(clamp(paper+change/255.,0.,1.)*blend,blend);
}
