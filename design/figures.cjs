// Generate portable line drawings. The same file has a still, a cloth cover and a motion state.
const fs = require('node:fs');
const { join } = require('node:path');
const output = join(__dirname, '../public/figures');
fs.mkdirSync(output, { recursive: true });

const tau = 2 * Math.PI;
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const pair = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2);
const pt = (a, r) => pair(120 + r * Math.sin(a), 75 - r * Math.cos(a));
const path = (d, cls = '', w = 1, o = 1) =>
  '<path d="' +
  d +
  '" class="' +
  cls +
  '" stroke-width="' +
  w +
  '" opacity="' +
  o +
  '" pathLength="1"/>';
const dot = (p, r, cls = '', o = 1) =>
  '<circle cx="' +
  p.split(' ')[0] +
  '" cy="' +
  p.split(' ')[1] +
  '" r="' +
  r +
  '" stroke="none" fill="currentColor" opacity="' +
  o +
  '" class="' +
  cls +
  '"/>';
const circle = (r, o = 0.55, dash = '') =>
  '<circle cx="120" cy="75" r="' +
  r +
  '" stroke-width=".7" opacity="' +
  o +
  '" stroke-dasharray="' +
  (dash || 'none') +
  '"/>';
const dial = () =>
  circle(69, 0.32) +
  seq(84, (i) =>
    path(
      'M' + pt((i * tau) / 84, i % 7 ? 67.4 : 65) + 'L' + pt((i * tau) / 84, 69),
      '',
      0.7,
      i % 7 ? 0.36 : 0.82,
    ),
  );
const tracks = (curve, n = 96) => 'M' + seq(n + 1, (i) => (i ? 'L' : '') + pair(...curve(i / n)));
const drawings = {
  graph() {
    const v = (i) => pt((i * tau) / 7, 53);
    return (
      dial() +
      circle(53) +
      circle(27, 0.36, '2 3') +
      seq(
        7,
        (i) =>
          path('M' + v(i) + 'L' + v(i + 2) + 'M' + v(i) + 'L' + v(i + 1), '', 0.6, 0.37) +
          dot(v(i), 2.7, 'trace'),
      ) +
      [1, 4, 6]
        .map((i, k) => {
          const a = (i * tau) / 7,
            r = k === 2 ? 63 : 59;
          return (
            '<g class="ray r' +
            k +
            '">' +
            path('M120 75L' + v(i), 'glint', 1.6) +
            path(
              'M' + pt(a - Math.PI / 3, r) + 'A' + r + ' ' + r + ' 0 0 1 ' + pt(a + Math.PI / 3, r),
              'glint',
              1.65,
            ) +
            seq(3, (t) => dot(v(i + t - 1), 3.4, 'glint')) +
            '</g>'
          );
        })
        .join('') +
      dot('120 75', 3.7, 'trace') +
      dot('120 75', 1.5, 'glint')
    );
  },
  paths() {
    const wave = (s, t) => [
      12 + 216 * t,
      75 +
        (16 + 24 * Math.sin(Math.PI * t)) * Math.sin(12 * t + 2 * s) * Math.sin(4.8 * t + 0.3) +
        14 * Math.cos(20 * t - s) +
        9 * s,
    ];
    const line = tracks((t) => wave(0, t));
    return (
      path('M6 75H234M120 8V142', '', 0.7, 0.42) +
      seq(23, (i) =>
        path(
          tracks((t) => wave(i / 11 - 1, t)),
          '',
          0.75,
          0.45,
        ),
      ) +
      path(line, 'trace', 1.35) +
      '<g class="sample">' +
      seq(3, (i) => {
        const [x, y] = wave(0, 0.38 + 0.12 * i);
        return path('M' + x + ' 17V133', 'glint', 0.7, 0.72) + dot(pair(x, y), 3, 'glint');
      }) +
      '</g>' +
      path(line, 'runner glint', 2.1)
    );
  },
  window() {
    const rows = ['101101001', '010011001'];
    return (
      seq(2, (k) => {
        const y = k ? 101 : 49;
        return seq(9, (i) => {
          const x = 20 + i * 25,
            bit = +rows[k][i],
            cy = y + (bit ? -12 : 12);
          return (
            path('M' + x + ' ' + (y - 12) + 'v24', '', 0.8, 0.35) +
            dot(pair(x, y), 0.95) +
            dot(pair(x, cy), 2.8, i > 5 ? 'glint' : 'trace') +
            (i === 8
              ? ''
              : path(
                  'M' +
                    x +
                    ' ' +
                    cy +
                    'C' +
                    (x + 12) +
                    ' ' +
                    cy +
                    ' ' +
                    (x + 13) +
                    ' ' +
                    (y + (+rows[k][i + 1] ? -12 : 12)) +
                    ' ' +
                    (x + 25) +
                    ' ' +
                    (y + (+rows[k][i + 1] ? -12 : 12)),
                  i >= 6 ? 'glint' : '',
                  1.1,
                  0.87,
                ))
          );
        });
      }) +
      path('M8 75H232', '', 0.6, 0.42) +
      '<g class="window">' +
      path('M158 21h74v108h-74Z', 'glint', 1.1) +
      path('M158 75h74', 'glint', 0.95) +
      '</g>'
    );
  },
  time() {
    return (
      path('M10 75H230M120 6V144', '', 0.65, 0.56) +
      seq(
        19,
        (i) =>
          '<ellipse cx="120" cy="75" rx="90" ry="39" stroke-width=".72" opacity=".55" transform="rotate(' +
          (i - 9) * 3.25 +
          ' 120 75)"/>',
      ) +
      '<ellipse cx="120" cy="75" rx="90" ry="39" class="glint" stroke-width="1.45"/><g class="timemark">' +
      path('M120 36V114M115 42L120 36L125 42M115 108L120 114L125 108', 'glint', 1.2) +
      dot('120 36', 3.4, 'glint') +
      dot('120 114', 3.4, 'glint') +
      '</g>'
    );
  },
  ranks() {
    return (
      path('M9 75H231M120 7V143', '', 0.8, 0.32) +
      '<g class="plane">' +
      seq(
        3,
        (j) =>
          '<g transform="translate(0 ' +
          ((j - 1) * 15 - 8) +
          ')">' +
          seq(13, (i) => {
            const t = i / 12,
              x = t * 106,
              y = t * 65;
            return path(
              'M' +
                (23 + x) +
                ' ' +
                (82 - y * 0.49) +
                'l88 34M' +
                (23 + 88 * t) +
                ' ' +
                (82 + 34 * t) +
                'l106 -31.85',
              '',
              0.7,
              j === 1 ? 0.93 : 0.3,
            );
          }) +
          '</g>',
      ) +
      '</g>' +
      path('M23 75H217', 'glint seam', 1.6)
    );
  },
  zeros() {
    return (
      dial() +
      circle(55) +
      circle(46, 0.45, '1 3') +
      path('M28 75H211M120 7V143', '', 0.75, 0.6) +
      seq(2, (i) =>
        seq(21, (k) => {
          const a = Math.PI / 2 + (i ? -1 : 1) * (0.29 + ((Math.PI - 0.34) * k) / 20);
          return (
            path('M' + pt(a, 11) + 'L' + pt(a, 55), '', 0.68, 0.38) +
            dot(pt(a, 55), k ? 2.15 : 3.2, k ? 'trace' : 'glint')
          );
        }),
      ) +
      '<g class="sector">' +
      path('M173 59.25L120 75L173 90.75M158.3 63.55A40 40 0 0 1 158.3 86.45', 'glint', 1.4) +
      '</g>' +
      dot('175 75', 1.7, 'glint')
    );
  },
};

const styles = `
.plate { color:#47738a;--engrave:#13394e;--metal:#8a552a }
.glint { color:var(--metal) }
.trace { color:var(--engrave) }
:is(#cover,#preview):target ~ .plate { color:#557283;--engrave:#344e60;--metal:#78695a }
@media(prefers-color-scheme:dark){
  :is(#cover,#preview):target ~ .plate { color:#8ea6b7;--engrave:#afc3d1;--metal:#c1b9a9 }
}
:is(#cover,#preview):target ~ .plate .ray circle { fill:var(--engrave) }
@media(prefers-reduced-motion:no-preference){
  :is(#play,#preview):target ~ .plate :is(.ray,.sample,.runner,.window,.timemark,.plane,.seam,.sector){
    animation-duration:7s;animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-delay:.46s;animation-fill-mode:both;
    transform-origin:120px 75px
  }
  :is(#play,#preview):target ~ .plate .r0{animation-name:abFirst}
  :is(#play,#preview):target ~ .plate .r1{animation-name:abSecond}
  :is(#play,#preview):target ~ .plate .r2{animation-name:abThird}
  :is(#play,#preview):target ~ .plate .sample{animation-name:abWindow}
  :is(#play,#preview):target ~ .plate .runner{animation-name:abTravel;stroke-dasharray:.14 .86}
  :is(#play,#preview):target ~ .plate .window{animation-name:abSlide}
  :is(#play,#preview):target ~ .plate .timemark{animation-name:abTime;transform:translateX(calc(90px * sin(var(--ars-phase))))}
  :is(#play,#preview):target ~ .plate .timemark path{transform-origin:120px 75px;transform:scaleY(cos(var(--ars-phase)))}
  :is(#play,#preview):target ~ .plate .timemark circle:first-of-type{transform:translateY(calc(39px * (1 - cos(var(--ars-phase)))))}
  :is(#play,#preview):target ~ .plate .timemark circle:last-of-type{transform:translateY(calc(39px * (cos(var(--ars-phase)) - 1)))}
  :is(#play,#preview):target ~ .plate .plane{animation-name:abFlatten}
  :is(#play,#preview):target ~ .plate .seam{animation-name:abRank}
  :is(#play,#preview):target ~ .plate .sector{animation-name:abAngle}
}
@keyframes abFirst{0%,100%{opacity:0}12%,88%{opacity:1}}
@keyframes abSecond{0%,26%,100%{opacity:0}38%,88%{opacity:1}}
@keyframes abThird{0%,52%,100%{opacity:0}64%,88%{opacity:1}}
@keyframes abWindow{0%,7%,97%,100%{opacity:.14}28%,74%{opacity:1}}
@keyframes abTravel{0%,100%{stroke-dashoffset:0}50%{stroke-dashoffset:-.86}}
@keyframes abSlide{0%,100%{transform:translateX(-150px)}22%{transform:translateX(-100px)}45%{transform:translateX(-50px)}64%,85%{transform:translateX(0)}}
@property --ars-phase{syntax:"<angle>";inherits:true;initial-value:0deg}
@keyframes abTime{0%,100%{--ars-phase:-64deg}50%{--ars-phase:64deg}}
@keyframes abFlatten{0%,14%,100%{transform:scaleY(1)}48%,69%{transform:scaleY(0)}}
@keyframes abRank{0%,27%,91%,100%{opacity:0}47%,69%{opacity:1}}
@keyframes abAngle{0%,100%{transform:rotate(-95deg);opacity:0}12%{opacity:.4}52%,78%{transform:rotate(0);opacity:1}88%{transform:rotate(0);opacity:0}}
`;
Object.assign(drawings, require('./collection.cjs')({seq,pair,pt,path,circle,dot,dial,tau}));
for (const [key, draw] of Object.entries(drawings)) {
  const image = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150">
<style><![CDATA[${styles}]]></style>
<g id="cover"/><g id="play"/><g id="preview"/>
<g class="plate" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">
${draw().replaceAll('><', '>\n<')}
</g>
</svg>\n`;
  fs.writeFileSync(join(output, key + '.svg'), image);
}
