// Use the very same paths and CSS keyframes as the animated bookplates.
// The SVG is a geometry/timing source only. No bitmap or SVG is displayed.
import { clamp, lerp, TAU } from './forms';

export async function loadPlate(figure: string, size: number, signal: AbortSignal) {
  const res = await fetch('/figures/' + encodeURIComponent(figure) + '.svg', { signal });
  if (!res.ok) throw new Error('Missing figure ' + figure);
  const text = await res.text();
  signal.throwIfAborted();
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const svg = doc.querySelector('svg');
  const style = svg?.querySelector('style');
  if (!svg || !style || !svg.querySelector('.plate')) throw new Error('Invalid figure ' + figure);
  // Some plates store a whole row of dots as round-capped zero-length
  // segments. getTotalLength() quite correctly returns zero for those.
  for (const path of svg.querySelectorAll<SVGPathElement>('path[d*="h0"]')) {
    const d = path.getAttribute('d')!;
    if (!/^(M[-.\d]+,[-.\d]+h0)+$/.test(d)) continue;
    const dots = document.createElementNS(svg.namespaceURI, 'g');
    for (const attr of path.attributes) if (attr.name !== 'd') dots.setAttribute(attr.name, attr.value);
    dots.setAttribute('stroke', 'none');
    dots.setAttribute('fill', 'currentColor');
    for (const [, x, y] of d.matchAll(/M([-.\d]+),([-.\d]+)h0/g)) {
      const dot = document.createElementNS(svg.namespaceURI, 'circle');
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', y);
      dot.setAttribute('r', String(Number(path.getAttribute('stroke-width') || 1) / 2));
      dots.append(dot);
    }
    path.replaceWith(dots);
  }
  // Isolate repeated ids and animation names. Drive the clock ourselves so
  // pause, visibility and reduced motion apply to particles and ink together.
  style.textContent = style
    .textContent!.replaceAll(':is(#preview,#play):target~.plate', '.plate')
    .replace('@media(prefers-reduced-motion:no-preference)', '@media all');
  const host = document.createElement('div');
  host.style.cssText =
    'position:fixed;inset:0 auto auto 0;visibility:hidden;pointer-events:none;contain:strict;width:240px;height:150px';
  host.setAttribute('aria-hidden', 'true');
  host.attachShadow({ mode: 'closed' }).append(svg);
  document.body.append(host);
  try {
    const plate = sample(svg, size);
    return { ...plate, dispose: () => host.remove() };
  } catch (error) {
    host.remove();
    throw error;
  }
}

export type Plate = Awaited<ReturnType<typeof loadPlate>>;

function sample(svg: SVGSVGElement, size: number) {
  const animations = svg.getAnimations({ subtree: true });
  const effects = new Map<Element, Set<string>>();
  for (const anim of animations) {
    anim.pause();
    const effect = anim.effect as KeyframeEffect;
    effects.set(effect.target!, new Set(effect.getKeyframes().flatMap(Object.keys)));
  }
  const shapes = Array.from(svg.querySelectorAll<SVGGeometryElement>('.plate :is(path,circle,ellipse,rect)'));
  const parts = shapes
    .map((node) => {
      const style = getComputedStyle(node);
      const width = parseFloat(style.strokeWidth);
      const gold = node.closest('.g') !== null,
        guide = node.closest('.f') !== null;
      const length = node.getTotalLength();
      const units = node.pathLength.baseVal || length;
      const dash = style.strokeDasharray.split(',').map((t) => parseFloat(t));
      const tracer = dash[0] < 0.1;
      const disk = node instanceof SVGCircleElement && style.fill !== 'none' ? node : null;
      const radius = disk ? disk.r.baseVal.value : width * 0.5;
      const alpha = guide ? 0.62 : gold ? 1 : 0.92;
      const weight = tracer
        ? width * 18
        : disk
          ? radius * radius * 3.8
          : length * Math.sqrt(width) * Math.sqrt(alpha);
      let fixed = alpha,
        transforms = false;
      const fades: CSSStyleDeclaration[] = [];
      let offset: CSSStyleDeclaration | undefined;
      for (let el: Element | null = node; el && el !== svg; el = el.parentElement) {
        const keys = effects.get(el);
        const css = getComputedStyle(el);
        if (keys?.has('opacity')) fades.push(css);
        else fixed *= Number(css.opacity);
        if (keys?.has('transform')) transforms = true;
        if (keys?.has('strokeDashoffset')) offset = css;
      }
      return {
        node,
        weight,
        length,
        dash,
        units,
        radius,
        disk,
        tracer,
        gold,
        transforms,
        fades,
        offset,
        fixed,
      };
    })
    .filter((p) => p.weight > 0);
  const total = parts.reduce((s, p) => s + p.weight, 0);
  if (!total) throw new Error('Empty plate');
  const bounds = svg.querySelector<SVGGElement>('.plate')!.getBBox();
  const unit = Math.min(1.56 / bounds.width, 1.23 / bounds.height, 0.012);
  const cx = bounds.x + bounds.width / 2,
    cy = bounds.y + bounds.height / 2;
  const xyz = new Float32Array(3 * size);
  // Signed radiance: positive silver-blue, negative gold. The renderer can
  // move the same points between a strand and a diagram without a crossfade.
  const ink = new Float32Array(size);
  const distance = new Float32Array(size);
  const origin = new Float32Array(size * 2);
  let seed = 47731;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let used = 0,
    first = 0;
  const updates: (() => void)[] = [];
  const paths = new Map<string, DOMPoint[]>();
  const density = clamp(Math.sqrt(total / 2400), 0.54, 1.85);
  for (const p of parts) {
    const start = first;
    used += p.weight;
    const end = (first = Math.round((used * size) / total));
    const { node, radius, length, disk, tracer } = p;
    // Traced strokes often retrace a base path. Reuse its table. Curves can
    // be sampled less densely than the sharp corners of polygonal paths.
    const d = node.getAttribute('d') || '';
    const steps = Math.max(1, Math.ceil(length * (/[cqst]/i.test(d) ? 0.25 : 1.4)));
    let rail = paths.get(d);
    if (!rail) {
      rail =
        disk || tracer
          ? []
          : Array.from({ length: steps + 1 }, (_, i) => node.getPointAtLength((length * i) / steps));
      if (d && rail.length) paths.set(d, rail);
    }
    for (let i = start; i < end; i++) {
      const f = (i - start + random()) / (end - start);
      const t = f * steps,
        j = Math.floor(t);
      const a = random() * TAU,
        fuzz = random();
      const core = radius * (disk || tracer ? random() ** 0.7 : random() ** 2);
      const r = core + fuzz ** 10 * (disk || tracer ? 2.2 : 1.8);
      // A move-to in a compound path must not leave a luminous bridge.
      const gap =
        rail.length &&
        Math.hypot(rail[j].x - rail[j + 1].x, rail[j].y - rail[j + 1].y) > length / steps + 0.05;
      const mix = gap ? Math.round(t - j) : t - j;
      const x = disk ? disk.cx.baseVal.value : tracer ? 0 : lerp(rail[j].x, rail[j + 1].x, mix);
      const y = disk ? disk.cy.baseVal.value : tracer ? 0 : lerp(rail[j].y, rail[j + 1].y, mix);
      origin[i * 2] = x + r * Math.cos(a);
      origin[i * 2 + 1] = y + r * Math.sin(a);
      distance[i] = f * p.units;
      // A shallow folded field with real depth, and a fine halo outside it.
      xyz[3 * i + 2] =
        0.12 * Math.sin((x - cx) * 0.026) +
        0.075 * Math.cos((y - cy) * 0.051) +
        (random() - 0.5) * (0.011 + 0.14 * fuzz ** 6) +
        (p.gold ? 0.047 : 0);
    }
    const [on, off] = p.dash,
      cycle = on + off;
    const update = (init = false) => {
      let alpha = p.fixed * density * (p.gold ? -1 : 1);
      for (const css of p.fades) alpha *= Number(css.opacity);
      const offset = p.offset ? parseFloat(p.offset.strokeDashoffset) : 0;
      const write = init || p.transforms || tracer;
      const m = write ? node.getCTM() : null;
      const tip = tracer ? node.getPointAtLength(clamp(-offset / p.units) * length) : null;
      for (let i = start; i < end; i++) {
        if (write && m) {
          const x = origin[i * 2] + (tip?.x ?? 0),
            y = origin[i * 2 + 1] + (tip?.y ?? 0);
          xyz[i * 3] = (m.a * x + m.c * y + m.e - cx) * unit;
          xyz[i * 3 + 1] = (cy - m.b * x - m.d * y - m.f) * unit;
        }
        const hidden = !tracer && cycle && (((distance[i] + offset) % cycle) + cycle) % cycle > on;
        ink[i] = hidden ? 0 : alpha;
      }
    };
    update(true);
    if (p.fades.length || p.transforms || p.offset) updates.push(update);
  }
  let clock = -2;
  function tick(seconds: number) {
    if (clock === seconds) return false;
    clock = seconds;
    for (const anim of animations) {
      if (seconds < 0) anim.cancel();
      else anim.currentTime = seconds * 1000;
    }
    for (const update of updates) update();
    return true;
  }
  tick(0);
  return { xyz, ink, tick, moves: parts.some((p) => p.transforms || p.tracer) };
}
