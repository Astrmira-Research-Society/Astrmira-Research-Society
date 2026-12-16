import * as pdfjs from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { Original } from '../data/manuscript';
pdfjs.GlobalWorkerOptions.workerSrc = worker;
let file: Promise<pdfjs.PDFDocumentProxy> | undefined;
function documentFile() {
  return (file ??= pdfjs.getDocument({
    url: new URL('paper.pdf', location.href).href,
    useSystemFonts: true,
  }).promise);
}
export function stack(
  host: HTMLElement,
  scroller: HTMLElement,
  info: Original,
  visit: (page: number, y: number) => void,
  paint: () => void,
  errorText: string,
) {
  const visible = new Set<HTMLElement>();
  const pending = new Map<HTMLElement, number>();
  const leaves = info.sizes.map((ratio, i) => {
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    leaf.style.setProperty('--ratio', String(ratio));
    leaf.dataset.page = String(i + 1);
    if (host.id === 'facsimile') leaf.id = 'page-' + (i + 1);
    host.append(leaf);
    return leaf;
  });
  let generation = 0;
  async function draw(leaf: HTMLElement) {
    const width = leaf.clientWidth;
    if (!width || !visible.has(leaf) || leaf.dataset.rendered === String(width)) return;
    const id = ++generation;
    pending.set(leaf, id);
    leaf.dataset.rendered = String(width);
    const n = Number(leaf.dataset.page);
    try {
      const doc = await documentFile(),
        page = await doc.getPage(n);
      if (pending.get(leaf) !== id) return;
      const scale = width / page.getViewport({ scale: 1 }).width;
      const view = page.getViewport({ scale }),
        ratio = Math.max(1.65, window.devicePixelRatio);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(view.width * ratio);
      canvas.height = Math.round(view.height * ratio);
      const text = document.createElement('div');
      text.className = 'textLayer';
      text.style.setProperty('--total-scale-factor', String(scale));
      const layer = new pdfjs.TextLayer({
        container: text,
        textContentSource: page.streamTextContent(),
        viewport: view,
      });
      const raster = page.render({ canvas, viewport: view, transform: [ratio, 0, 0, ratio, 0, 0] });
      const [links] = await Promise.all([page.getAnnotations(), raster.promise, layer.render()]);
      if (pending.get(leaf) !== id) return;
      const mark = leaf.querySelector<HTMLElement>('.pdf-mark');
      leaf.replaceChildren(canvas, text);
      if (mark) leaf.append(mark);
      for (const link of links) {
        if (link.subtype !== 'Link' || !link.rect) continue;
        const [x, y, x2, y2] = link.rect;
        const rect = [...view.convertToViewportPoint(x, y), ...view.convertToViewportPoint(x2, y2)];
        let button: HTMLButtonElement | HTMLAnchorElement;
        if (link.url && /^https?:\/\//.test(link.url)) {
          button = document.createElement('a');
          button.href = link.url;
          button.target = '_blank';
          button.rel = 'noopener';
          button.setAttribute('aria-label', link.url);
        } else {
          const target = info.anchors.find(([label]) => label === link.dest);
          if (!target) continue;
          button = document.createElement('button');
          button.className = 'pdf-link';
          button.setAttribute('aria-label', link.dest);
          button.addEventListener('click', () => visit(target[1], target[2]));
        }
        button.style.cssText =
          'left:' +
          Math.min(rect[0], rect[2]) +
          'px;top:' +
          Math.min(rect[1], rect[3]) +
          'px;width:' +
          Math.abs(rect[0] - rect[2]) +
          'px;height:' +
          Math.abs(rect[1] - rect[3]) +
          'px';
        leaf.append(button);
      }
      paint();
    } catch (e) {
      if (pending.get(leaf) !== id) return;
      console.error(e);
      const a = document.createElement('a');
      a.textContent = errorText + ' · PDF ↗';
      a.href = 'paper.pdf#page=' + n;
      a.style.cssText = 'inset:10%;color:var(--blue)';
      leaf.replaceChildren(a);
    }
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const leaf = e.target as HTMLElement;
        if (e.isIntersecting) {
          visible.add(leaf);
          void draw(leaf);
        } else {
          visible.delete(leaf);
          pending.delete(leaf);
          delete leaf.dataset.rendered;
          for (const c of leaf.querySelectorAll('canvas')) c.width = 0;
          leaf.replaceChildren();
        }
      }
    },
    { root: scroller, rootMargin: '80% 0px' },
  );
  const resize = new ResizeObserver(() => {
    for (const leaf of visible) void draw(leaf);
  });
  leaves.forEach((l) => observer.observe(l));
  resize.observe(host);
  function go(n: number, y = 0, mark = false) {
    const leaf = leaves[n - 1];
    if (!leaf) return;
    const bounds = leaf.getBoundingClientRect();
    const dy =
      bounds.top -
      scroller.getBoundingClientRect().top +
      (y ? y * bounds.height - scroller.clientHeight * 0.22 : -15);
    scroller.scrollTop += dy;
    if (mark) {
      const flag = document.createElement('div');
      flag.className = 'pdf-mark';
      flag.style.top = y * 100 + '%';
      leaf.append(flag);
      setTimeout(() => flag.remove(), 3000);
    }
  }
  return {
    go,
    leaves,
    stop() {
      observer.disconnect();
      resize.disconnect();
      pending.clear();
      visible.clear();
      host.replaceChildren();
    },
  };
}
