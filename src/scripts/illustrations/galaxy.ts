import fragment from './nebula.frag?raw';
import { onMotionAllowed, playback } from './playback';

const vertex = `#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID << 1) & 2,gl_VertexID & 2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(2.*p-1.,0.,1.);
}`;

const canvas = document.querySelector<HTMLCanvasElement>('.mira canvas')!;
const paper = canvas.parentElement!;

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) || 'Unable to shade the galaxy');
  gl.useProgram(program);
  return program;
}

async function start(gl: WebGL2RenderingContext) {
  const program = compile(gl);
  function bind(unit: number, name: string, repeat = false) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const mode = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mode);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, mode);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  }
  bind(0, 'poster');
  bind(1, 'noiseGrid', true);
  let seed = 1961;
  const noise = Uint8Array.from(
    { length: 512 * 512 },
    () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 256,
  );
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 512, 512, 0, gl.RED, gl.UNSIGNED_BYTE, noise);

  const response = await fetch('/assets/folio-light.webp');
  const field = await createImageBitmap(await response.blob(), {
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none',
  });
  bind(2, 'field');
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, field);
  field.close();
  const clock = gl.getUniformLocation(program, 'time');
  const theme = gl.getUniformLocation(program, 'night');
  let current = '';
  let loaded = false;
  function sync() {
    const url = getComputedStyle(paper, '::before').backgroundImage.match(
      /^url\(["']?(.+?)["']?\)$/,
    )?.[1];
    if (!url || current === url) return;
    current = url;
    loaded = false;
    canvas.classList.remove('painted');
    const img = new Image();
    img.onload = () => {
      if (url !== current || gl.isContextLost()) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      loaded = true;
    };
    img.src = url;
  }
  new MutationObserver(sync).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  new ResizeObserver(() => {
    const width = Math.max(paper.clientWidth, paper.clientHeight * 2);
    canvas.height = Math.round(Math.min(887, (width * devicePixelRatio) / 2));
    canvas.width = canvas.height * 2;
    gl.viewport(0, 0, canvas.width, canvas.height);
    sync();
  }).observe(paper);
  sync();
  playback(canvas, (t, night) => {
    if (!loaded || gl.isContextLost()) return;
    gl.uniform1f(clock, t);
    gl.uniform1i(theme, Number(night));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!canvas.classList.contains('painted')) canvas.classList.add('painted');
  });
}

onMotionAllowed(() => {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!gl) return;
  canvas.addEventListener('webglcontextlost', () => canvas.classList.remove('painted'));
  start(gl).catch(() => canvas.classList.remove('painted'));
});
