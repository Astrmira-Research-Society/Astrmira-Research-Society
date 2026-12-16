import * as pdfjs from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { Original } from '../data/manuscript';
pdfjs.GlobalWorkerOptions.workerSrc = worker;

// The primary view and its comparison can display the same PDF. Keep its
// worker alive only while at least one of them is mounted.
let file: pdfjs.PDFDocumentLoadingTask | undefined;
let users = 0;

export function stack(
  host: HTMLElement,
  scroller: HTMLElement,
  info: Original,
  visit: (page: number, y: number) => void,
  paint: () => void,
  errorText: string,
) {
  const task = (file ??= pdfjs.getDocument({
    url: new URL('paper.pdf', location.href).href,
    useSystemFonts: true,
  }));
  users++;
  // The view can close before the first visible page has requested the file.
  // A mounted view reports load failures through draw() below.
  void task.promise.catch(() => {});
  const destinations = new Map(info.anchors.map((anchor) => [anchor[0], anchor]));
  const viewport = host.id === 'facsimile' ? scroller.parentElement! : scroller;
  const visible = new Set<HTMLElement>();
  const pending = new Map<HTMLElement, AbortController>();
  let stopped = false;
  const leaves = info.sizes.map((ratio, i) => {
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    leaf.style.setProperty('--ratio', String(ratio));
    leaf.dataset.page = String(i + 1);
    if (host.id === 'facsimile') leaf.id = 'page-' + (i + 1);
    host.append(leaf);
    return leaf;
  });

  function clearCanvas(leaf: HTMLElement) {
    const canvas = leaf.querySelector('canvas');
    if (canvas) canvas.width = canvas.height = 0;
  }
  function release(leaf: HTMLElement) {
    pending.get(leaf)?.abort();
    pending.delete(leaf);
    delete leaf.dataset.rendered;
    clearCanvas(leaf);
    leaf.replaceChildren();
    paint();
  }
  async function draw(leaf: HTMLElement, width: number, ratio: number) {
    const key = width + '@' + ratio;
    if (!width || leaf.dataset.rendered === key) return;
    pending.get(leaf)?.abort();
    const job = new AbortController();
    pending.set(leaf, job);
    leaf.dataset.rendered = key;
    const n = Number(leaf.dataset.page);
    let page: pdfjs.PDFPageProxy | undefined;
    let canvas: HTMLCanvasElement | undefined;
    try {
      const doc = await task.promise;
      if (job.signal.aborted) return;
      page = await doc.getPage(n);
      if (job.signal.aborted) return;
      const scale = width / page.getViewport({ scale: 1 }).width;
      const view = page.getViewport({ scale });
      canvas = document.createElement('canvas');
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
      job.signal.addEventListener(
        'abort',
        () => {
          raster.cancel();
          layer.cancel();
        },
        { once: true },
      );
      const [links] = await Promise.all([page.getAnnotations(), raster.promise, layer.render()]);
      if (job.signal.aborted) return;
      const fragment = document.createDocumentFragment();
      fragment.append(canvas, text);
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
          const target = destinations.get(link.dest);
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
        fragment.append(button);
      }
      const mark = leaf.querySelector('.pdf-mark');
      if (mark) fragment.append(mark);
      clearCanvas(leaf);
      leaf.replaceChildren(fragment);
      paint();
    } catch (e) {
      if (job.signal.aborted) return;
      job.abort();
      console.error(e);
      const a = document.createElement('a');
      a.textContent = errorText + ' · PDF ↗';
      a.href = 'paper.pdf#page=' + n;
      a.style.cssText = 'inset:10%;color:var(--blue)';
      clearCanvas(leaf);
      leaf.replaceChildren(a);
    } finally {
      if (canvas && !canvas.isConnected) canvas.width = canvas.height = 0;
      if (pending.get(leaf) === job) pending.delete(leaf);
      if (!stopped) page?.cleanup();
    }
  }

  // During a fast scrub or a resize, keep the previous bitmap until the new
  // viewport actually stays in place for a frame. Normal scrolling still preloads.
  let frame = 0;
  let lastY = scroller.scrollTop;
  let lastWidth = 0;
  function renderVisible() {
    frame = 0;
    if (!visible.size || stopped) return;
    const y = scroller.scrollTop;
    const width = leaves[0].clientWidth;
    if (!width || !scroller.clientHeight) return;
    const skipping = Math.abs(y - lastY) >= scroller.clientHeight;
    const resizing = lastWidth && lastWidth !== width;
    lastY = y;
    lastWidth = width;
    if (skipping || resizing) {
      schedule();
      return;
    }
    const ratio = window.devicePixelRatio || 1;
    for (const leaf of visible) void draw(leaf, width, ratio);
  }
  function schedule() {
    if (!frame && !stopped) frame = requestAnimationFrame(renderVisible);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (stopped) return;
      for (const entry of entries) {
        const leaf = entry.target as HTMLElement;
        if (entry.isIntersecting) visible.add(leaf);
        else if (visible.delete(leaf)) release(leaf);
      }
      schedule();
    },
    { root: scroller, rootMargin: '80% 0px' },
  );
  const resize = new ResizeObserver(schedule);
  leaves.forEach((leaf) => observer.observe(leaf));
  resize.observe(leaves[0]);

  function pageAt(y: number) {
    let lo = 0,
      hi = leaves.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (leaves[mid].getBoundingClientRect().bottom <= y) lo = mid + 1;
      else hi = mid;
    }
    return leaves[lo];
  }
  // Resolve the same point on a return trip as the one used to position a formula.
  const focusOffset = () => viewport.clientHeight * 0.22;
  function readingPoint() {
    const focus = viewport.getBoundingClientRect().top + focusOffset();
    const leaf = pageAt(focus);
    const bounds = leaf.getBoundingClientRect();
    return {
      page: Number(leaf.dataset.page),
      y: Math.max(0, (focus - bounds.top) / Math.max(1, bounds.height)),
    };
  }
  function go(n: number, y = 0, mark = false) {
    const leaf = leaves[n - 1];
    if (!leaf) return;
    const bounds = leaf.getBoundingClientRect();
    const dy =
      bounds.top -
      viewport.getBoundingClientRect().top +
      (y ? y * bounds.height - focusOffset() : -15);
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
    pageAt,
    readingPoint,
    stop() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      visible.forEach(release);
      visible.clear();
      host.replaceChildren();
      if (--users === 0) {
        file = undefined;
        void task.destroy();
      }
    },
  };
}
