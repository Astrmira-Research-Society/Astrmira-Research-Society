import { clamp, lerp, samples as S, TAU, type Vec } from './forms';

export type Frame = {
  width: number;
  height: number;
  unit: number;
  dpi: number;
  night: boolean;
  matrix: number[];
  time: number;
  amount: number;
  selection: [number, number, number, number];
  from: Float32Array;
  to: Float32Array;
  lift: Float32Array;
};

// CPU picking and the annotated foreground use the shader's exact projection.
export function project(frame: Frame, n: number): Vec {
  const { matrix: m, from, to, amount: r } = frame,
    i = n * 3;
  const x = lerp(from[i], to[i], r),
    y = lerp(from[i + 1], to[i + 1], r);
  const z = lerp(from[i + 2], to[i + 2], r) + frame.lift[n] * r * (1 - r);
  const d = m[2] * x + m[5] * y + m[8] * z,
    f = frame.unit / (1 - d * 0.189);
  return [
    frame.width * 0.5 + (m[0] * x + m[3] * y + m[6] * z) * f,
    frame.height * 0.489 - (m[1] * x + m[4] * y + m[7] * z) * f,
    d,
  ];
}

const vertex = `
 precision highp float;
 attribute vec3 oldPos,newPos;
 attribute vec2 lane;
 attribute vec4 seed;
 uniform mat3 camera;
 uniform vec2 screen;
 uniform float time,amount,dpi,dark,energy,attention;
 uniform mediump float pass;
 uniform vec3 selectLane;
 varying mediump vec3 light;
 void main(){
  float j=lane.x,t=lane.y;
  float h=6.2831853;
  vec3 p=mix(oldPos,newPos,amount);
  float order=2.0*amount-1.0;
  p.z+=.125*sin(j*h*2.+t*h)*(1.-order*order);
  float spot=(selectLane.z<0.)?1.:step(selectLane.x,j)*step(j,selectLane.y);
  float picked=1.-smoothstep(.001,.01,abs(selectLane.z-j));
  float tone=mix(1.,mix(.255,1.26,spot),attention);
  float q=sin(6.28318*(1.85*j+.9*t)+time*.11);
  float band=sin(11.*j+5.*t-time*.136);
  float wave=pow(.5+.5*cos(h*(t-.089*j)-time*1.07),10.);
  float silk=.56+.35*pow(.5+.5*cos(6.283185*(j*4.+.69*t)+time*.112),3.)+.09*band;
  float thread=(.5+.5*cos(j*802.8));
  float metal=smoothstep(.75,.99,cos(j*32.4+1.4*t))*.33;
  metal=max(metal,smoothstep(.51,1.,sin(j*6.28-2.17*t+time*.112))*.79);
  vec3 v=seed.xyz-.5;
  if(pass>0.5){
    float d=(.009+.088*seed.w*seed.w*seed.w)*(.36+.64*abs(band));
    if(pass>1.5)d=.055+seed.w*seed.w*.25;
    if(pass>2.5)d=.014;
    p+=v*d;
  }
  vec3 pos=camera*p;
  float f=1./(1.-pos.z*.189);
  float z=clamp(.5+.56*pos.z,0.,1.);
  gl_Position=vec4(pos.xy*f*screen+vec2(.0,.022),0.,1.);
  float value=(.36+.65*z+.72*z*z)*silk*(.57+.53*thread)*(.88+.45*wave);
  vec3 ice=mix(vec3(.093,.265,.635),vec3(.73,.94,1.),.16+.57*z+.25*q);
  ice=mix(ice,vec3(.23,.74,.82),.32*max(.0,band));
  if(dark<.5)ice=mix(vec3(.91,.77,.54),vec3(.7,.49,.25),.35+.35*q);
  vec3 brass=dark>.5?vec3(1.,.655,.37):vec3(.41,.72,.955);
  vec3 pearl=dark>.5?vec3(.945,.983,1.):vec3(.91,.78,.55);
  float w=max(metal,max(picked,.69*spot)*attention);
  vec3 color=mix(ice,brass,w);
  gl_PointSize=1.;
  float strength=.42*min(2.25,dpi)*value;
  if(pass>.5){
    gl_PointSize=(.52+1.03*pow(seed.x,5.))*dpi*f;
    strength=(.085+.89*pow(seed.y,3.))*(.56+z)*(.68+1.18*wave);
    color=mix(color,pearl,seed.w*.45);
    if(pass>1.5){
      gl_PointSize=(.42+.9*pow(seed.x,5.))*dpi*f;
      strength=(.14+.76*seed.z)*(.37+.76*z);
    }
    if(pass>2.5){
      gl_PointSize=4.8*dpi*f;
      strength=.028*value*mix(.55,1.5,wave);
    }
  }
  light=color*strength*energy*tone*(dark>.5?1.:.94);
 }`;
const fragment = `
 precision mediump float;
 varying mediump vec3 light;
 uniform float pass;
 void main(){
  float a=1.;
  if(pass>.5){
    vec2 d=gl_PointCoord.xy*2.-1.;
    a=1.-smoothstep(.085,1.,dot(d,d));
    if(pass>2.5)a*=a;
  }
  gl_FragColor=vec4(light*a,1.);
 }`;

type Painter = { set: (frame: Frame) => void; draw: (frame: Frame) => void };
function webgl(gl: WebGLRenderingContext, N: number, seeds: Float32Array): Painter {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) ?? 'Shader');
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? 'WebGL');
  gl.useProgram(program);
  function attribute(name: string, n: number) {
    const loc = gl.getAttribLocation(program, name),
      buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0);
    return (values: Float32Array) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
    };
  }
  const from = attribute('oldPos', 3),
    to = attribute('newPos', 3);
  const lanes = new Float32Array(N * S * 2);
  for (let i = 0; i < N * S; i++) {
    lanes[2 * i] = (Math.floor(i / S) + 0.5) / N;
    lanes[2 * i + 1] = (i % S) / (S - 1);
  }
  attribute('lane', 2)(lanes);
  attribute('seed', 4)(seeds);
  const wide = N * S > 65536;
  const indexed = !wide || gl.getExtension('OES_element_index_uint');
  const lineCount = N * (S - 1) * 2;
  if (indexed) {
    const lines = wide ? new Uint32Array(lineCount) : new Uint16Array(lineCount);
    let k = 0;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < S - 1; j++) {
        lines[k++] = i * S + j;
        lines[k++] = i * S + j + 1;
      }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, lines, gl.STATIC_DRAW);
  }
  const uni: Record<string, WebGLUniformLocation | null> = {};
  for (const key of [
    'camera',
    'screen',
    'time',
    'amount',
    'pass',
    'dpi',
    'dark',
    'energy',
    'selectLane',
    'attention',
  ])
    uni[key] = gl.getUniformLocation(program, key);
  gl.enable(gl.BLEND);
  return {
    set(frame) {
      from(frame.from);
      to(frame.to);
    },
    draw({ matrix, amount, unit, width, height, time, dpi, night, selection }) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      if (night) gl.clearColor(12 / 255, 19 / 255, 29 / 255, 1);
      else gl.clearColor(252 / 255, 252 / 255, 251 / 255, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendFunc(night ? gl.ONE : gl.ZERO, gl.ONE_MINUS_SRC_COLOR);
      gl.uniformMatrix3fv(uni.camera, false, matrix);
      gl.uniform2f(uni.screen, (2 * unit) / width, (2 * unit) / height);
      gl.uniform1f(uni.time, time);
      gl.uniform1f(uni.amount, amount);
      gl.uniform1f(uni.dpi, dpi);
      gl.uniform1f(uni.dark, night ? 1 : 0);
      gl.uniform1f(uni.energy, (120 / N) * Math.min(1.26, (width / 680) ** 0.64));
      gl.uniform3f(uni.selectLane, selection[0], selection[1], selection[2]);
      gl.uniform1f(uni.attention, selection[3]);
      gl.uniform1f(uni.pass, 0);
      if (indexed) gl.drawElements(gl.LINES, lineCount, wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
      else for (let i = 0; i < N; i++) gl.drawArrays(gl.LINE_STRIP, i * S, S);
      for (const pass of [1, 2, 3]) {
        gl.uniform1f(uni.pass, pass);
        gl.drawArrays(gl.POINTS, 0, N * S);
      }
    },
  };
}

function canvas2d(c: CanvasRenderingContext2D, N: number, seeds: Float32Array): Painter {
  const brightness = 120 / N;
  return {
    set() {},
    draw(frame) {
      const { width, height, night, selection: range } = frame;
      c.setTransform(c.canvas.width / width, 0, 0, c.canvas.height / height, 0, 0);
      c.globalAlpha = 1;
      c.clearRect(0, 0, width, height);
      c.globalCompositeOperation = night ? 'lighter' : 'source-over';
      for (let i = 0; i < N; i++) {
        const a = (i + 0.5) / N;
        const on = range[2] < 0 || (a >= range[0] && a <= range[1]);
        const tint = i % 23 === 5 || (a > 0.23 && a < 0.29) || (a > 0.57 && a < 0.61);
        const warmth = tint ? 1 : on ? range[3] : 0;
        const color = night
          ? 'rgb(' +
            lerp(135, 255, warmth) +
            ',' +
            lerp(199, 196, warmth) +
            ',' +
            lerp(254, 141, warmth) +
            ')'
          : 'rgb(' +
            lerp(37, 170, warmth) +
            ',' +
            lerp(74, 113, warmth) +
            ',' +
            lerp(122, 68, warmth) +
            ')';
        c.fillStyle = c.strokeStyle = color;
        const attenuation = brightness * (on ? 1 : 1 - 0.81 * range[3]);
        c.lineWidth = 0.65;
        c.beginPath();
        for (let j = 0; j < S; j += 2) {
          const z = i * S + j,
            q = project(frame, z);
          c.lineTo(q[0], q[1]);
          if (seeds[z * 4 + 1] > 0.64) {
            c.globalAlpha = clamp(attenuation * (0.42 + 0.33 * q[2]) * (0.4 + seeds[z * 4 + 2] * 0.78));
            const d = 0.34 + seeds[z * 4] ** 4;
            c.fillRect(q[0] + (seeds[z * 4] - 0.5) * 8, q[1] + (seeds[z * 4 + 2] - 0.5) * 8, d, d);
          }
        }
        c.globalAlpha = clamp(attenuation * (0.17 + (0.21 * (i % 7)) / 6));
        c.stroke();
      }
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
    },
  };
}

export function renderer(canvas: HTMLCanvasElement, count: number, frame: Frame, redraw: () => void) {
  let seed = 151209;
  const seeds = new Float32Array(count * S * 4);
  for (let i = 0; i < seeds.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    seeds[i] = seed / 4294967296;
  }
  for (let i = 0; i < count * S; i++)
    frame.lift[i] = 0.5 * Math.sin(TAU * ((2 * (Math.floor(i / S) + 0.5)) / count + (i % S) / (S - 1)));
  let painter: Painter;
  function useCanvas() {
    const surface = canvas.cloneNode(false) as HTMLCanvasElement;
    canvas.replaceWith(surface);
    painter = canvas2d(surface.getContext('2d')!, count, seeds);
    redraw();
  }
  const gl = canvas.getContext('webgl', {
    antialias: true,
    alpha: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (gl) {
    try {
      painter = webgl(gl, count, seeds);
      canvas.addEventListener('webglcontextlost', useCanvas, { once: true });
    } catch (error) {
      console.warn('Research map: switching to Canvas 2D', error);
      useCanvas();
    }
  } else useCanvas();
  return { set: () => painter.set(frame), draw: () => painter.draw(frame) };
}
