export {};

const sky = document.querySelector<HTMLElement>('.sky')!;
const view = sky.querySelector<HTMLElement>('.sky-view')!;
const chart = sky.querySelector<SVGSVGElement>('.chart')!;
const plane = chart.querySelector<SVGGElement>('.sky-plane')!;
const index = sky.querySelector<HTMLElement>('.sky-index')!;
const lists = Array.from(sky.querySelectorAll<HTMLElement>('[data-list]'));
const readout = sky.querySelector<HTMLElement>('.sky-info')!;
const zoomOut = sky.querySelector<HTMLButtonElement>('[data-zoom="out"]')!;
const reset = sky.querySelector<HTMLButtonElement>('[data-zoom="reset"]')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 940px)');
const groups = Array.from(chart.querySelectorAll<SVGGElement>('[data-group]'));
const wires = Array.from(chart.querySelectorAll<SVGLineElement>('[data-link]'), (line) => ({
  line,
  ids: line.dataset.link!.split(' '),
}));
const points = Array.from(chart.querySelectorAll<SVGAElement>('[data-work]'));
const rows = Array.from(sky.querySelectorAll<HTMLAnchorElement>('.sky-register a[data-work]'));
const topics = Array.from(sky.querySelectorAll<HTMLAnchorElement | SVGAElement>('[data-topic]'));
const workRows = new Map(rows.map((row) => [row.dataset.work!, row]));

type Camera = { x: number; y: number; k: number };
const home = { x: 500, y: 320, k: 1 };
let camera = home,
  destination = home,
  frame = 0;
let selected = '';
let active: HTMLAnchorElement | SVGAElement | undefined;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function draw(next: Camera) {
  if (camera.k !== next.k) plane.style.setProperty('--glyph', String(next.k ** -0.72));
  camera = next;
  const { x, y, k } = next;
  plane.setAttribute('transform', `translate(500 320) scale(${k}) translate(${-x} ${-y})`);
}
function travel(next: Camera, smooth = true) {
  cancelAnimationFrame(frame);
  destination = next;
  chart.classList.toggle('pannable', next.k > 1);
  zoomOut.disabled = next.k === 1;
  reset.textContent = Math.round(next.k * 100) + '%';
  if (!smooth || reduced.matches) {
    draw(next);
    return;
  }
  const start = performance.now(),
    from = camera;
  // Interpolate the window in map coordinates, keeping the destination
  // inside it throughout a long move to an outlying group.
  function step(now: number) {
    const t = clamp((now - start) / 520, 0, 1);
    if (t === 1) {
      draw(next);
      return;
    }
    const s = t * t * (3 - 2 * t);
    draw({
      x: from.x + (next.x - from.x) * s,
      y: from.y + (next.y - from.y) * s,
      k: 1 / ((1 - s) / from.k + s / next.k),
    });
    frame = requestAnimationFrame(step);
  }
  frame = requestAnimationFrame(step);
}
function fit(id: string): Camera {
  const stars = points.filter((p) => p.closest('g[data-group]')?.getAttribute('data-group') === id);
  if (!stars.length) return home;
  const xs = stars.map((p) => Number(p.dataset.x)),
    ys = stars.map((p) => Number(p.dataset.y));
  const x = (Math.min(...xs) + Math.max(...xs)) / 2,
    y = (Math.min(...ys) + Math.max(...ys)) / 2;
  const radius = Math.max(...xs.map((px, i) => Math.hypot((px - x) / 458, (ys[i] - y) / 278)));
  return { x, y, k: radius ? 0.72 / radius : 3 };
}
const focusCameras = new Map(lists.map((list) => [list.dataset.list!, fit(list.dataset.list!)]));
function clear() {
  if (!active) return;
  active = undefined;
  readout.hidden = true;
  sky.querySelectorAll('.muted,.lit,.hot').forEach((el) => el.classList.remove('muted', 'lit', 'hot'));
}
function inspect(node: HTMLAnchorElement | SVGAElement) {
  if (active === node || drag?.moved || camera.k !== destination.k) return;
  clear();
  active = node;
  const work = node.dataset.work;
  const topic =
    node.dataset.topic ||
    node.closest('[data-group]')?.getAttribute('data-group') ||
    node.closest('[data-list]')?.getAttribute('data-list');
  const near = new Set(work ? [work] : []);
  for (const { line, ids } of wires) {
    const hit = work
      ? ids.includes(work)
      : workRows.get(ids[0])?.closest('[data-list]')?.getAttribute('data-list') === topic;
    line.classList.add(hit ? 'lit' : 'muted');
    if (hit) ids.forEach((id) => near.add(id));
  }
  for (const group of groups) group.classList.toggle('muted', group.dataset.group !== topic);
  for (const link of topics) link.classList.toggle('lit', link.dataset.topic === topic);
  if (!work) {
    if (chart.contains(node)) {
      const row = index.querySelector<HTMLElement>('[data-topic="' + topic + '"]')!;
      tooltip(node, row.querySelector('span')!.textContent!, '');
    }
    return;
  }
  for (const star of points) {
    const id = star.dataset.work!;
    star.classList.toggle('hot', id === work);
    star.classList.toggle('lit', near.has(id));
    if (near.size > 1 && !near.has(id)) star.classList.add('muted');
  }
  const row = workRows.get(work)!;
  row.classList.add('lit');
  for (const id of near) {
    if (id !== work) workRows.get(id)?.querySelector('i')?.classList.add('lit');
  }
  if (!chart.contains(node)) return;
  tooltip(node, row.querySelector('span')!.textContent!, row.dataset.by!);
}
function tooltip(node: Element, title: string, byline: string) {
  readout.querySelector('strong')!.textContent = title;
  readout.querySelector('span')!.textContent = byline;
  readout.hidden = false;
  const box = view.getBoundingClientRect(),
    dot = node.querySelector('.star-core, .reticle')!.getBoundingClientRect();
  const x = dot.x + dot.width / 2 - box.x,
    y = dot.y + dot.height / 2 - box.y;
  readout.style.left = clamp(x - readout.offsetWidth / 2, 0, box.width - readout.offsetWidth) + 'px';
  readout.style.top = (y > readout.offsetHeight + 21 ? y - readout.offsetHeight - 18 : y + 18) + 'px';
}

function show(id: string, smooth = true) {
  const list = lists.find((l) => l.dataset.list === id);
  clear();
  selected = list ? id : '';
  chart.classList.toggle('is-focused', !!list);
  index.hidden = !!list;
  for (const l of lists) l.hidden = l !== list;
  for (const group of groups) group.classList.toggle('outside', !!list && group.dataset.group !== id);
  for (const { line, ids } of wires)
    line.classList.toggle('outside', !!list && !ids.every((work) => list.contains(workRows.get(work)!)));
  if (list) list.querySelector('.sky-works')!.scrollTop = 0;
  travel(list ? focusCameras.get(id)! : home, smooth);
}
function select(id: string, keyboard = false) {
  const previous = selected;
  const url = new URL(location.href);
  url.hash = id;
  if (id !== selected) history.replaceState(history.state, '', url);
  show(id);
  if (keyboard || chart.contains(document.activeElement)) {
    const focus = id
      ? '.sky-list:not([hidden]) .sky-back'
      : '.sky-index [data-topic="' + previous + '"]';
    sky.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
  }
  if (compact.matches) {
    const top = sky.querySelector('.sky-heading')!.getBoundingClientRect().top;
    if (top < 0) window.scrollBy({ top: top - 12, behavior: reduced.matches ? 'instant' : 'smooth' });
  }
}
for (const a of [...topics, ...points, ...rows]) {
  a.addEventListener('pointerenter', (event) => {
    if ((event as PointerEvent).pointerType === 'mouse') inspect(a);
  });
  a.addEventListener('focus', () => {
    if (a.matches(':focus-visible')) inspect(a);
  });
  for (const event of ['pointerleave', 'blur'])
    a.addEventListener(event, () => {
      if (active === a) clear();
    });
  a.addEventListener('click', (event) => {
    const e = event as MouseEvent;
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const id = a.dataset.topic;
    if (id) {
      e.preventDefault();
      select(id, e.detail === 0);
    } else if (
      !selected &&
      chart.contains(a) &&
      (compact.matches || (e as PointerEvent).pointerType === 'touch')
    ) {
      e.preventDefault();
      select(a.closest('g[data-group]')!.getAttribute('data-group')!);
    }
  });
}
sky
  .querySelectorAll('.sky-back')
  .forEach((b) => b.addEventListener('click', (e) => select('', (e as MouseEvent).detail === 0)));
sky.querySelectorAll<HTMLButtonElement>('[data-zoom]').forEach(
  (button) =>
    (button.onclick = () => {
      clear();
      const k = destination.k * (button === zoomOut ? 1 / 1.35 : 1.35);
      if (button === reset || k <= 1.00001) select('');
      else travel({ ...destination, k });
    }),
);
document.addEventListener('keydown', (e) => {
  if (
    e.key === 'Escape' &&
    (selected || destination.k > 1) &&
    !document.querySelector('.language-picker[open]')
  )
    select('', true);
});

// Capture only after movement so a tap on a paper is still a native link.
let drag: { id: number; x: number; y: number; start: Camera; moved: boolean; units: number } | undefined;
chart.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0 || destination.k <= 1 || camera.k !== destination.k) return;
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    start: camera,
    moved: false,
    units: 1000 / chart.clientWidth / camera.k,
  };
});
chart.addEventListener('dragstart', (e) => e.preventDefault());
chart.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId || !e.buttons) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 5) return;
  if (!drag.moved) {
    drag.moved = true;
    clear();
    chart.setPointerCapture(e.pointerId);
    chart.classList.add('panning');
  }
  const { x, y, k } = drag.start;
  const { units } = drag;
  const bounds = focusCameras.get(selected) ?? home;
  const rx = selected ? 330 / bounds.k : 500 * (1 - 1 / k);
  const ry = selected ? 195 / bounds.k : 320 * (1 - 1 / k);
  cancelAnimationFrame(frame);
  destination = {
    x: clamp(x - dx * units, bounds.x - rx, bounds.x + rx),
    y: clamp(y - dy * units, bounds.y - ry, bounds.y + ry),
    k,
  };
  frame = requestAnimationFrame(() => draw(destination));
});
let blockClick = false;
for (const event of ['pointerup', 'pointercancel'])
  window.addEventListener(event, (e) => {
    if (!drag || drag.id !== (e as PointerEvent).pointerId) return;
    blockClick = drag.moved;
    drag = undefined;
    chart.classList.remove('panning');
    if (blockClick) setTimeout(() => (blockClick = false), 0);
  });
chart.addEventListener(
  'click',
  (e) => {
    if (blockClick) e.preventDefault();
  },
  true,
);
window.addEventListener('hashchange', () => show(location.hash.slice(1)));
window.addEventListener('resize', clear);
window.addEventListener('pageshow', () => clear());
show(location.hash.slice(1), false);
