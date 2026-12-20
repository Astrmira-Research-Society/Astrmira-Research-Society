import { engrave, type Point } from './plates';
import type { Topic } from '../../data/research';

export const motion = matchMedia('(prefers-reduced-motion: no-preference)');

export function plotChart(plot: HTMLElement, select: (id: string) => void) {
  const frame = plot.querySelector<HTMLElement>('.sky-window')!;
  const plane = plot.querySelector<HTMLElement>('.sky-plane')!;
  const canvas = plane.querySelector('canvas')!;
  const wires = plane.querySelector<SVGSVGElement>('.sky-wires')!;
  const stars = plane.querySelector<HTMLElement>('.sky-stars')!;
  const tip = plot.querySelector<HTMLAnchorElement>('.sky-tip')!;
  const zoomOut = plot.querySelector<HTMLButtonElement>('[data-zoom=out]')!;
  let nodes: HTMLButtonElement[] = [];
  let points: Point[] = [];
  let topic: Topic;
  let selected = -1;
  let related: string[] = [];
  let scale = 1,
    tx = 0,
    ty = 0;
  let drag: { id: number; x: number; y: number; moving: boolean } | undefined;

  function position(x: number, y: number) {
    const edge = (frame.clientWidth * (scale - 1)) / 2;
    tx = Math.min(edge, Math.max(-edge, x));
    ty = Math.min(edge, Math.max(-edge, y));
    plane.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
    plane.style.setProperty('--inverse', String(1 / scale));
    frame.classList.toggle('magnified', scale > 1);
    zoomOut.disabled = scale === 1;
    tip.hidden = true;
  }
  function center() {
    const point = points[selected];
    const k = (scale * frame.clientWidth) / 2;
    if (!point || scale === 1) return position(0, 0);
    position(-point[0] * k, -point[1] * k);
  }
  for (const button of plot.querySelectorAll<HTMLButtonElement>('[data-zoom]')) {
    button.onclick = () => {
      const action = button.dataset.zoom;
      scale = action === 'reset' ? 1 : Math.max(1, scale * (action === 'in' ? 1.4 : 1 / 1.4));
      if (scale < 1.001) scale = 1;
      center();
    };
  }
  frame.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || scale === 1) return;
    drag = { id: e.pointerId, x: e.clientX - tx, y: e.clientY - ty, moving: false };
  };
  frame.onpointermove = (e) => {
    if (e.pointerId !== drag?.id || !e.buttons) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (!drag.moving) {
      if (Math.hypot(x - tx, y - ty) < 5) return;
      frame.setPointerCapture(e.pointerId);
      drag.moving = true;
    }
    position(x, y);
  };
  window.addEventListener('pointerup', () => (drag = undefined));
  window.addEventListener('pointercancel', () => (drag = undefined));

  document.addEventListener('pointerdown', (e) => {
    if (!tip.contains(e.target as Node)) tip.hidden = true;
  });
  function hint(node: HTMLButtonElement, href?: string) {
    if (drag?.moving) return;
    tip.querySelector('bdi')!.textContent = node.getAttribute('aria-label');
    if (href) tip.href = href;
    else tip.removeAttribute('href');
    tip.setAttribute('aria-hidden', String(!href));
    tip.hidden = false;
    const box = frame.getBoundingClientRect(),
      dot = node.getBoundingClientRect();
    const x = dot.left + dot.width / 2 - box.left,
      y = dot.top + dot.height / 2 - box.top;
    tip.style.left = Math.max(0, Math.min(x - tip.offsetWidth / 2, box.width - tip.offsetWidth)) + 'px';
    tip.style.top = (y < tip.offsetHeight + 24 ? y + 22 : y - 22 - tip.offsetHeight) + 'px';
  }

  function mark() {
    wires.replaceChildren();
    nodes.forEach((node, i) => {
      const current = i === selected;
      node.setAttribute('aria-pressed', String(current));
      node.tabIndex = current ? 0 : -1;
      const near = related.includes(node.dataset.id!);
      node.classList.toggle('near', near);
      if (!near) return;
      const [x, y] = points[selected],
        [u, v] = points[i];
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute(
        'd',
        'M' +
          x +
          ' ' +
          y +
          'Q' +
          ((x + u) / 2 + 0.12 * (v - y)) +
          ' ' +
          ((y + v) / 2 - 0.12 * (u - x)) +
          ' ' +
          u +
          ' ' +
          v,
      );
      path.setAttribute('pathLength', '1');
      path.setAttribute('vector-effect', 'non-scaling-stroke');
      wires.appendChild(path);
    });
  }
  function draw() {
    if (plot.hidden || !topic) return;
    points = engrave(canvas, topic, nodes.length);
    const nearest = Math.min(
      ...points.flatMap(([x, y], i) => points.slice(i + 1).map(([a, b]) => Math.hypot(x - a, y - b))),
    );
    stars.style.setProperty('--hit', Math.min(44, Math.max(23, nearest * canvas.clientWidth * 0.49)) + 'px');
    nodes.forEach((node, i) => {
      const [x, y] = points[i];
      node.style.left = 50 + 50 * x + '%';
      node.style.top = 50 + 50 * y + '%';
    });
    mark();
    center();
  }
  new ResizeObserver(() => {
    if (!plot.hidden && canvas.width !== Math.round(canvas.clientWidth * (devicePixelRatio || 1))) draw();
  }).observe(frame);
  new MutationObserver(draw).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  function show(
    id: Topic,
    works: HTMLAnchorElement[],
    work: HTMLAnchorElement,
    links: string[],
    from?: Point[],
  ) {
    const changed = topic !== id || plot.hidden;
    plot.hidden = false;
    topic = id;
    related = links;
    selected = works.indexOf(work);
    tip.hidden = true;
    if (!changed) {
      mark();
      if (scale > 1) {
        const bounds = frame.getBoundingClientRect(),
          spot = nodes[selected].getBoundingClientRect();
        if (
          spot.left < bounds.left ||
          spot.top < bounds.top ||
          spot.right > bounds.right ||
          spot.bottom > bounds.bottom
        )
          center();
      }
      return;
    }
    scale = 1;
    nodes = works.map((link, i) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.dataset.id = link.dataset.work;
      node.setAttribute('aria-label', link.textContent!.trim());
      node.onpointerenter = (e) => {
        if (e.pointerType === 'mouse') hint(node);
      };
      node.onpointerleave = node.onblur = () => {
        if (!tip.hasAttribute('href')) tip.hidden = true;
      };
      node.onfocus = () => {
        if (node.matches(':focus-visible')) hint(node);
      };
      node.onclick = (e) => {
        select(link.dataset.work!);
        if (e.pointerType === 'touch' || e.pointerType === 'pen') hint(node, link.href);
      };
      node.onkeydown = (e) => {
        const step = ['ArrowDown', 'ArrowRight'].includes(e.key)
          ? 1
          : ['ArrowLeft', 'ArrowUp'].includes(e.key)
            ? -1
            : 0;
        if (!step) return;
        e.preventDefault();
        const j = (i + step + nodes.length) % nodes.length;
        select(works[j].dataset.work!);
        nodes[j].focus({ preventScroll: true });
      };
      return node;
    });
    stars.replaceChildren(...nodes);
    draw();
    if (!motion.matches) return;
    const box = plane.getBoundingClientRect(),
      radius = box.width / 2;
    const duration = from?.length ? 780 : 480;
    canvas.animate(
      [
        { opacity: 0, transform: 'scale(.82) rotate(-9deg)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration, easing: 'cubic-bezier(.22,.62,.22,1)' },
    );
    // Only animate transforms. Geometry and the engraving stay still during travel.
    nodes.forEach((node, i) => {
      const [x, y] = points[i];
      const [a, b] = from?.[i % from.length] ?? [box.left + radius, box.top + radius];
      const dx = a - box.left - radius * (1 + x),
        dy = b - box.top - radius * (1 + y);
      node.animate(
        [
          { translate: dx + 'px ' + dy + 'px', opacity: from ? 1 : 0 },
          { translate: '0px 0px', opacity: 1 },
        ],
        { duration: duration + (i % 4) * 30, easing: 'cubic-bezier(.32,.04,.15,1)' },
      );
    });
    if (links.length)
      wires.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], duration);
  }
  return show;
}
