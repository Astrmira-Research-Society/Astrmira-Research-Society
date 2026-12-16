// Drawing units are shared by the 240 × 150 book plates. Coordinates are [x, y].
const tau = 2 * Math.PI;
const { sin, cos, exp, sqrt, abs, PI } = Math;
const num = (x) => +x.toFixed(2);
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
const many = (n, f) => range(n, f).join('');
const each = (list, f) => list.map(f).join('');
const sample = (f, n = 48) => range(n + 1, (i) => f(i / n));
const pair = ([x, y]) => num(x) + ',' + num(y);
const add = ([x, y], [a, b]) => [x + a, y + b];
const mid = ([x, y], [a, b], f = 0.5) => [x + (a - x) * f, y + (b - y) * f];
const polar = ([x, y], r, t, ry = r) => [x + r * cos(t), y + ry * sin(t)];
const orbit = (p, r, n, t = -PI / 2, ry = r) => range(n, (i) => polar(p, r, t + (tau * i) / n, ry));
const d = (pts) => 'M' + pts.map(pair).join(' ');
const ink = 'i',
  gold = 'g',
  fine = 'f';
function attr(c, o, w) {
  const opacity = o === 1 ? '' : ` opacity="${num(o)}"`;
  const stroke = w === 1 ? '' : ` stroke-width="${num(w)}"`;
  return ` class="${c}"${opacity}${stroke}`;
}
const path = (s, c = ink, w = 1, o = 1, dash = '') =>
  `<path d="${s}"${attr(c, o, w)}${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const line = (a, b, ...style) => path(d([a, b]), ...style);
const poly = (pts, ...style) => path(d(pts), ...style);
const loop = (pts, ...style) => path(d(pts) + 'Z', ...style);
const fill = (pts, c = ink, o = 0.1) =>
  '<path d="' + d(pts) + 'Z"' + attr(c, o, 1) + ' fill="currentColor" stroke="none"/>';
const dot = ([x, y], r = 2.6, c = ink, o = 1) =>
  `<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}"${attr(c, o, 1)} stroke="none" fill="currentColor"/>`;
// Round caps let a whole sample cloud share a single path.
const dots = (pts, r = 2.6, c = ink, o = 1) =>
  path(
    each(pts, (p) => 'M' + pair(p) + 'h0'),
    c,
    2 * r,
    o,
  );
const ring = ([x, y], r, c = ink, w = 1, o = 1, ry = r) =>
  `<ellipse cx="${num(x)}" cy="${num(y)}" rx="${num(r)}" ry="${num(ry)}"${attr(c, o, w)}/>`;
const box = (x, y, w, h, ...style) =>
  loop(
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    ...style,
  );
const band = (x, y, w, h, c = gold, o = 0.12) =>
  fill(
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    c,
    o,
  );
const guide = (a, b) => line(a, b, fine, 0.8, 0.5, '2 4');
const axis = (x, y, w, n = 0) =>
  line([x, y], [x + w, y], fine, 0.9, 0.65) +
  (n
    ? path(
        many(n + 1, (i) => 'M' + pair([x + (w * i) / n, y - 3]) + 'v6'),
        fine,
        0.9,
        0.7,
      )
    : '');
const target = (p, c = gold, r = 3) => ring(p, r + 3, c, 1, 0.8) + dot(p, r, c);
const arrow = (a, b, c = gold, w = 1.65, size = 5) => {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return line(a, b, c, w) + poly([polar(b, size, t + 2.58), b, polar(b, size, t - 2.58)], c, w);
};
const links = (pts, edges, ...style) => each(edges, ([i, j]) => line(pts[i], pts[j], ...style));
const grid = (x, y, w, h, n, m = n) =>
  path(
    range(n + 1, (i) =>
      d([
        [x + (w * i) / n, y],
        [x + (w * i) / n, y + h],
      ]),
    ).join('') +
      range(m + 1, (i) =>
        d([
          [x, y + (h * i) / m],
          [x + w, y + (h * i) / m],
        ]),
      ).join(''),
    fine,
    0.7,
    0.4,
  );

// Only emit keyframes used in this drawing. The unanimated attributes are its still.
let rules;
function animate(body, frames, seconds = 6, ease = 'ease-in-out', delay = 0, base = '') {
  const id = 'm' + rules.length;
  const keys = each(frames, (v, i) => num((i * 100) / (frames.length - 1)) + '%{' + v + '}');
  rules.push(`@keyframes ${id}{${keys}}
:is(#preview,#play):target~.plate .${id}{animation:${id} ${seconds}s ${ease} ${delay}s infinite}`);
  return `<g class="${id}" ${base}>${body}</g>`;
}
const move = (body, offsets, ...timing) =>
  animate(
    body,
    offsets.map((p) => 'transform:translate(' + num(p[0]) + 'px,' + num(p[1]) + 'px)'),
    ...timing,
  );
const fade = (body, levels, seconds = 6, delay = 0, still = levels[0]) =>
  animate(
    body,
    levels.map((o) => 'opacity:' + o),
    seconds,
    'ease-in-out',
    delay,
    'opacity="' + still + '"',
  );
const rotate = (body, p, angles, seconds = 6, ease = 'ease-in-out') =>
  animate(
    body,
    angles.map((a) => 'transform:rotate(' + num(a) + 'deg)'),
    seconds,
    ease,
    0,
    'style="transform-origin:' + num(p[0]) + 'px ' + num(p[1]) + 'px"',
  );
const scaleY = (body, y, values, seconds = 6, ease = 'ease-in-out') =>
  animate(
    body,
    values.map((v) => 'transform:scaleY(' + v + ')'),
    seconds,
    ease,
    0,
    'style="transform-origin:0 ' + y + 'px"',
  );
// A graduated stroke, starting at the first coordinate. Keep the underlying geometry visible.
function draw(pts, c = gold, w = 1.9, seconds = 6, delay = 0) {
  const body = '<path d="' + d(pts) + '"' + attr(c, 1, w) + ' pathLength="100"/>';
  return animate(
    body,
    [0, -100, -201].map((v) => 'stroke-dashoffset:' + v),
    seconds,
    'ease-in-out',
    delay,
    'stroke-dasharray="100 101"',
  );
}
// The round end of a very short dash is a marker travelling on the exact path.
function trace(pts, seconds = 6, r = 3.8, closed = false) {
  const body = '<path d="' + d(pts) + '"' + attr(gold, 1, r * 2) + ' pathLength="100"/>';
  const offsets = closed ? [0, -99.98] : [0, -99.98, 0];
  return animate(
    body,
    offsets.map((v) => 'stroke-dashoffset:' + v),
    seconds,
    closed ? 'linear' : 'ease-in-out',
    0,
    'stroke-dasharray=".02 101"',
  );
}
function render(fn) {
  rules = [];
  const body = fn();
  const image = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150">
<style><![CDATA[
.plate{--i:#173f56;--f:#50778e;--g:#99552a}.i{color:var(--i)}.f{color:var(--f)}.g{color:var(--g)}
:is(#cover,#preview):target~.plate{--i:#304c5e;--f:#557284;--g:#816851}
@media(prefers-color-scheme:dark){:is(#cover,#preview):target~.plate{--i:#b7ccda;--f:#90abbe;--g:#d2bfa4}}
@media(prefers-reduced-motion:no-preference){
${rules.join('\n')}
}
]]></style>
<g id="cover"/><g id="preview"/><g id="play"/>
<g class="plate" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">
${body}
</g>
</svg>
`;
  if (/NaN|Infinity|undefined/.test(image)) throw new Error('Invalid SVG geometry');
  return image;
}
module.exports = {
  render,
  tau,
  sin,
  cos,
  exp,
  sqrt,
  abs,
  PI,
  num,
  range,
  many,
  each,
  sample,
  add,
  mid,
  polar,
  orbit,
  ink,
  gold,
  fine,
  path,
  line,
  poly,
  loop,
  fill,
  dot,
  dots,
  ring,
  box,
  band,
  guide,
  axis,
  target,
  arrow,
  links,
  grid,
  animate,
  move,
  fade,
  rotate,
  scaleY,
  draw,
  trace,
};
