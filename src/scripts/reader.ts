import ui from '../i18n/reader.json';
import { linkToLibrary } from './linkToLibrary';
import type { Original } from '../data/manuscript';
import type { stack } from './pdf';
import type { volumeReader } from './volumeReader';

const el = <T extends HTMLElement = HTMLElement>(s: string, base: ParentNode = document) =>
  base.querySelector<T>(s)!;
const many = <T extends HTMLElement = HTMLElement>(s: string, base: ParentNode = document) =>
  Array.from(base.querySelectorAll<T>(s));
const byId = (id: string) => document.getElementById(id);
const { body, documentElement: root } = document;
const params = new URLSearchParams(location.search);
const study = body.dataset.study!;
const flow = body.dataset.flow === 'yes';
const contributions = document.querySelector<HTMLDetailsElement>('#contributions');
const findings = many('[data-evidence]', contributions ?? document);
const isFinding = (id: string) => id === 'contributions' || id.startsWith('result-');
const primary = el('#primary'),
  pane = el('.reading-pane'),
  article = el('#transcript'),
  original = el('#facsimile'),
  drawer = el('.drawer'),
  margin = el('.margin'),
  compare = el('#comparison'),
  second = el('#paired-view');
const embedded = parent !== window;
const store = (key: string, value: unknown) => {
  try {
    localStorage.setItem('ars-' + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};
function load<T>(key: string, defaultValue: T): T {
  try {
    return JSON.parse(localStorage.getItem('ars-' + key) || 'null') ?? defaultValue;
  } catch {
    return defaultValue;
  }
}
const lang = (root.dataset.readerLanguage || 'en') as keyof typeof ui;
const u = ui[lang];
const libraryPath = '/' + lang + '/research/';
const overview = el<HTMLAnchorElement>('#overview');
overview.href = el<HTMLAnchorElement>('.running').href = libraryPath + study + '/';
linkToLibrary(overview, libraryPath);
for (const node of many('[data-ui]')) node.textContent = u[node.dataset.ui as keyof typeof u];
for (const node of many('[data-title]')) {
  const label = u[node.dataset.title as keyof typeof u];
  node.title = label;
  node.setAttribute('aria-label', label);
}
el('#theme').dataset.light = u.light;
el('#theme').dataset.dark = u.dark;
const bar = el('.reader-bar');
const actions = el('#reader-actions');
const secondaryTools = el('.secondary-tools');
const compact = matchMedia('(max-width: 900px)');
function arrangeTools() {
  if (actions.matches(':popover-open')) actions.hidePopover();
  // Move the same controls so the mode, theme and comparison state survive resizing.
  const target = compact.matches ? el('#copy-position') : el('#focus-mode');
  target.before(secondaryTools);
}
arrangeTools();
compact.addEventListener('change', arrangeTools);
actions.addEventListener('click', (event) => {
  const target = event.target as Element;
  if (target.closest('a,button') && !target.closest('.pdf-zoom')) actions.hidePopover();
});
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const narrow = () => innerWidth <= 1050;
const readingId = study + (location.pathname.endsWith('/expanded/') ? '-expanded' : '');
const currentKey = 'position-' + readingId;
let volume: ReturnType<typeof volumeReader> | undefined;
const pref = load('reading', { size: 20, width: 792, spacing: 1.65, font: 'Newsreader', stock: '' });
type Place = { id: string; pdf: boolean; fraction: number };
type Destination = { page: number; y: number };
type Sheet = ReturnType<typeof stack>;
type RecordNote = { place: Place; label: string; quote?: string; note?: string; offset?: number };
let info: Original, mainPdf: Sheet | undefined, pairedPdf: Sheet | undefined;
let pdf = !flow || params.get('format') === 'pdf';
let ready = false,
  section = '',
  chapterLabel = '',
  zoom = 1;
let pins: string[] = [],
  previewId = '';
type NavItem = { name: string; id: string; level: number; at?: number; key?: string };
let nav: NavItem[] = [];
const navButtons: HTMLButtonElement[] = [];
const historyTrail: Place[] = [];
const notes: RecordNote[] = load('notes-' + readingId, []);
const find = el<HTMLInputElement>('#find-text');
find.placeholder = u.find;
let hideToast: number;
function notify(message: string) {
  const node = el('.toast');
  node.textContent = message;
  node.hidden = false;
  clearTimeout(hideToast);
  hideToast = window.setTimeout(() => (node.hidden = true), 1900);
}
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    notify(u.copied);
  } catch {
    window.prompt(u.copy, text);
  }
}
function pulse(target: HTMLElement) {
  if (target.classList.contains('ar-plate')) return;
  target.classList.remove('landed');
  requestAnimationFrame(() => target.classList.add('landed'));
}
primary.addEventListener('animationend', (e) => {
  if (e.animationName === 'arrive') (e.target as Element).classList.remove('landed');
});
function move(target: HTMLElement, delta: number) {
  primary.scrollTop += target.getBoundingClientRect().top - pane.getBoundingClientRect().top - delta;
}
function position(): Place {
  const rect = pane.getBoundingClientRect();
  const top = rect.top + Math.min(70, rect.height * 0.13);
  let node: HTMLElement | undefined;
  if (pdf) {
    node = mainPdf?.pageAt(top);
  } else {
    const point = document.elementFromPoint(rect.left + rect.width / 2, top);
    const near = point?.closest<HTMLElement>('#transcript [id]:not(#typeset)');
    node = near || blockAt(top);
  }
  if (!node) return { id: pdf ? 'page-1' : 'start', fraction: 0, pdf };
  const box = node.getBoundingClientRect();
  return { id: node.id, pdf, fraction: (rect.top - box.top) / Math.max(1, box.height) };
}
const blocks = many<HTMLElement>('#transcript :is(h1,h2,h3,h4,p,figure,.statement,.proof,.ar-equation)[id]');
function blockAt(y: number) {
  let l = 0,
    r = blocks.length - 1;
  while (l < r) {
    const m = (l + r) >> 1;
    if (blocks[m].getBoundingClientRect().bottom < y) l = m + 1;
    else r = m;
  }
  return blocks[l];
}
function stable(run: () => void) {
  const before = ready ? position() : null;
  run();
  if (before) restorePosition(before);
}
function restorePosition(p: Place) {
  const target = byId(p.id);
  if (!target) return;
  if (contributions && isFinding(p.id)) contributions.open = true;
  if (p.id === 'start' && !p.fraction) {
    primary.scrollTop = 0;
    return;
  }
  move(target, -p.fraction * target.getBoundingClientRect().height);
}
function textOf(target: Element) {
  // Skip the visual duplicate of each equation without cloning a formula tree.
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
      return (node as Element).matches(
        '.katex-html,.eq-no,.ar-note,.ar-result,annotation,button:not(.ar-symbol)',
      )
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_SKIP;
    },
  });
  let text = '';
  while (walker.nextNode()) text += walker.currentNode.nodeValue;
  return text.replace(/\s+/g, ' ').trim();
}
function here() {
  if (!pdf) return position().id;
  return mainPdf?.pageAt(pane.getBoundingClientRect().top + 90)?.id ?? 'page-1';
}
const toc = el('#toc');
function drawNav() {
  nav = volume
    ? info.toc.map((item, i) => ({
        name: item.title,
        level: item.level,
        id: (pdf ? 'page-' : 'text-') + item.page,
        at: item.at,
        key: volume!.data.anchors[i].key,
      }))
    : pdf
      ? info?.toc.length
        ? info.toc.map((item) => ({ name: item.title, id: 'page-' + item.page, level: item.level }))
        : Array.from({ length: Number(body.dataset.pages) }, (_, i) => ({
            name: u.page + ' ' + (i + 1),
            id: 'page-' + (i + 1),
            level: 1,
          }))
      : many('#transcript :is(h2,h3,h4)[id]').map((h) => ({
          name: (h.dataset.num ? h.dataset.num + '  ' : '') + textOf(h),
          id: h.id,
          level: Number(h.tagName.slice(1)) - 1,
        }));
  if (!pdf) nav.unshift({ id: 'start', name: el('h1').textContent!, level: 1 });
  if (!pdf && contributions)
    nav.splice(volume ? 1 : 2, 0, { id: contributions.id, name: u.contributions, level: 1 });
  toc.replaceChildren();
  navButtons.length = 0;
  let group: HTMLElement | undefined;
  section = '';
  for (const [i, item] of nav.entries()) {
    const b = document.createElement('button');
    b.textContent = item.name;
    b.dataset.level = String(item.level);
    b.dataset.target = item.key || item.id;
    b.onclick = () => {
      if (narrow()) panel('');
      go(item.key || item.id);
    };
    navButtons.push(b);
    if (volume && item.level < 3) group = undefined;
    if (volume && item.level === 2 && nav[i + 1]?.level === 3) {
      const row = document.createElement('div'),
        children = document.createElement('div');
      row.className = 'chapter-row';
      const toggle = document.createElement('button');
      toggle.ariaLabel = item.name;
      children.id = 'children-' + item.key;
      toggle.setAttribute('aria-controls', children.id);
      function setOpen(open: boolean) {
        toggle.ariaExpanded = String(open);
        children.hidden = !open;
      }
      setOpen(false);
      toggle.onclick = () => setOpen(!!children.hidden);
      b.addEventListener('click', () => setOpen(true));
      row.append(b, toggle);
      toc.append(row, children);
      group = children;
    } else (group ?? toc).append(b);
  }
  graduations();
  tick();
}
const slider = el<HTMLInputElement>('.ruler input'),
  hint = el('.ruler output');
let marks: number[] = [];
function graduations() {
  const div = el('.graduations'),
    total = Math.max(primary.scrollHeight - primary.clientHeight, 1);
  const y = pane.getBoundingClientRect().top;
  const focus = volume ? primary.clientHeight * 0.22 : 68;
  marks = nav.map((a) => {
    const box = byId(a.id)?.getBoundingClientRect();
    const offset = box ? box.top - y + (a.at ?? 0) * box.height : 0;
    return Math.max(0, Math.min(1, (offset + primary.scrollTop - focus) / total));
  });
  div.replaceChildren();
  marks.forEach((f, i) => {
    const item = document.createElement('i');
    item.style.top = f * 100 + '%';
    if (nav[i].level > 1) item.style.width = '90%';
    div.append(item);
  });
}
const ruler = el('.ruler'),
  needle = el('.needle', ruler);
let hoverY: number | undefined;
let scrub: number | undefined;
let hintFrame = 0;
function showHint(height: number) {
  if (hoverY === undefined) return;
  const f = hoverY / height;
  const idx = marks.findLastIndex((n) => n <= f);
  hint.hidden = false;
  const title = nav[Math.max(0, idx)]?.name || u.contents;
  if (hint.textContent !== title) hint.textContent = title;
  hint.style.transform = 'translateY(calc(' + Math.min(0.88, Math.max(0.12, f)) * height + 'px - 50%))';
}
function pointAtRuler(e: PointerEvent) {
  hoverY = e.offsetY;
  if (!hintFrame) {
    hintFrame = requestAnimationFrame(() => {
      hintFrame = 0;
      showHint(ruler.clientHeight);
    });
  }
  if (slider.hasPointerCapture(e.pointerId)) {
    scrub = Math.max(0, Math.min(1, hoverY / ruler.clientHeight));
    requestTick();
  }
}
slider.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  // Use the same scale as the chapter marks, all the way to both endpoints.
  e.preventDefault();
  slider.focus({ preventScroll: true });
  slider.setPointerCapture(e.pointerId);
  pointAtRuler(e);
});
slider.addEventListener('pointermove', pointAtRuler);
slider.addEventListener('pointerup', pointAtRuler);
ruler.addEventListener('pointerleave', () => {
  hoverY = undefined;
  hint.hidden = true;
});
slider.oninput = () => {
  scrub = slider.valueAsNumber / 1000;
  requestTick();
};
function atPdf(id: string): Destination {
  if (id.startsWith('page-')) return { page: Number(id.slice(5)), y: 0 };
  let n = byId(id);
  if (n?.dataset.evidence) return { page: Number(n.dataset.evidence), y: 0 };
  if (n && !n.dataset.page)
    n =
      n.closest<HTMLElement>('[data-page]') ||
      mapped.findLast((e) => e.compareDocumentPosition(n!) & Node.DOCUMENT_POSITION_FOLLOWING) ||
      null;
  return { page: Number(n?.dataset.page || 1), y: Number(n?.dataset.at || 0) };
}
const mapped = many('#transcript [data-page]');
function atWeb(page: number, y: number) {
  const before = mapped.findLast((el) => Number(el.dataset.page) + Number(el.dataset.at) <= page + y + 0.02);
  const first = mapped.find((el) => Number(el.dataset.page) === page);
  return (!y && first ? first : before)?.id || 'start';
}
let resumeTimer: number,
  lastScroll = 0,
  frame = 0;
const lock = el('#lock');
function requestTick() {
  if (!frame) frame = requestAnimationFrame(tick);
}
function tick() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  const height = ruler.clientHeight;
  const distance = Math.max(1, primary.scrollHeight - primary.clientHeight);
  if (scrub !== undefined) {
    primary.scrollTop = distance * scrub;
    scrub = undefined;
  }
  const f = Math.max(0, Math.min(1, primary.scrollTop / distance));
  const idx = Math.max(
    0,
    marks.findLastIndex((n) => n <= f + 0.0001),
  );
  const item = nav[idx];
  const cur = volume ? 'page-' + readingPoint().page : pdf ? here() : '';
  if (ready && pairedPdf && lock.getAttribute('aria-pressed') === 'true') {
    const loc = atPdf(cur || here());
    pairedPdf.go(loc.page, loc.y);
  }
  // Progress belongs only to the ruler. A root custom property invalidates the
  // inherited style of tens of thousands of typeset nodes on every frame.
  needle.style.transform = 'translateY(calc(' + f * height + 'px - 50%))';
  const value = Math.round(f * 1000);
  if (slider.valueAsNumber !== value) slider.valueAsNumber = value;
  if (item && section !== idx + cur) {
    section = idx + cur;
    toc.querySelector('.current')?.classList.remove('current');
    navButtons[idx]?.classList.add('current');
    const prefix = volume
      ? volume.chapterLabel(+cur.slice(5)) + '　'
      : pdf
        ? cur.slice(5) + ' / ' + info?.sizes.length + '　'
        : '';
    chapterLabel = prefix + item.name;
    el('#chapter').textContent = item.id === 'start' ? u.contents : chapterLabel;
    el('.mobile-chapter span').textContent = chapterLabel;
  }
  if (ready && !embedded) {
    clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(savePosition, 380);
  }
}
function savePosition() {
  store(currentKey, { ...position(), revision: volume?.data.revision });
  volume?.save();
}
primary.addEventListener(
  'scroll',
  () => {
    requestTick();
    lastScroll = primary.scrollTop;
  },
  { passive: true },
);
function chromeVisibility(hide: boolean) {
  if (
    body.classList.contains('quiet') ||
    !drawer.hidden ||
    !margin.hidden ||
    !compare.hidden ||
    actions.matches(':popover-open')
  )
    return;
  bar.classList.toggle('retracted', hide && lastScroll > 180);
}
primary.addEventListener(
  'wheel',
  (e) => {
    if (Math.abs(e.deltaY) > 3) chromeVisibility(e.deltaY > 0);
  },
  { passive: true },
);
let touchY = 0;
primary.addEventListener('touchstart', (e) => (touchY = e.touches[0].clientY), { passive: true });
primary.addEventListener(
  'touchmove',
  (e) => {
    const y = e.touches[0].clientY;
    if (Math.abs(y - touchY) > 25) {
      chromeVisibility(y < touchY);
      touchY = y;
    }
  },
  { passive: true },
);
document.addEventListener('pointermove', (e) => {
  if (e.clientY < 55) chromeVisibility(false);
});
primary.addEventListener('pointerdown', () => chromeVisibility(false));
const observer = new ResizeObserver(() => {
  graduations();
  tick();
});
observer.observe(article);
observer.observe(primary);
observer.observe(original);
function panel(id: string) {
  chromeVisibility(false);
  const close = !id || (!drawer.hidden && !el('#' + id).hidden);
  stable(() => {
    if (narrow() && !close) margin.hidden = true;
    drawer.hidden = close;
    for (const n of many(':scope > :not(.drawer-head)', drawer)) n.hidden = n.id !== id;
    if (!close) {
      el('h2', drawer).textContent = (
        { toc: u.contents, settings: u.settings, annotations: u.notes, search: u.find } as Record<
          string,
          string
        >
      )[id];
      if (id === 'annotations') drawNotes();
    }
  });
  for (const b of many('[data-panel]'))
    b.setAttribute('aria-expanded', String(!close && id === b.dataset.panel));
  if (!close && id === 'search') find.focus();
  if (!close && id === 'toc') {
    const current = el('.current', toc);
    const parent = current?.parentElement;
    const row = parent?.classList.contains('chapter-row') ? parent : parent?.previousElementSibling;
    if (row?.classList.contains('chapter-row')) {
      row.querySelector<HTMLButtonElement>('button[aria-expanded=false]')?.click();
    }
    current?.scrollIntoView({ block: volume ? 'center' : 'nearest' });
  }
}
for (const btn of many('[data-panel]')) btn.onclick = () => panel(btn.dataset.panel!);
el('.drawer-head button', drawer).onclick = () => panel('');
function remember() {
  const current = position();
  historyTrail.push(current);
  el('#retrace').hidden = false;
  return current;
}
function deepLink(id: string, at = 0) {
  const address = new URL(location.href);
  address.hash = id;
  address.searchParams.delete('at');
  if (at && volume && id.startsWith('page-')) address.searchParams.set('at', at.toFixed(5));
  if (pdf) address.searchParams.set('format', 'pdf');
  else if (volume?.landmarks.has(id)) address.searchParams.set('format', 'text');
  else address.searchParams.delete('format');
  return address.href;
}
function go(id: string, push = true, percent = 0) {
  const landmark = volume?.landmarks.get(id);
  const target = byId(landmark ? (pdf ? 'page-' : 'text-') + landmark.page : id);
  if (!target) return;
  if (push) remember();
  if (contributions && isFinding(id)) contributions.open = true;
  if (target instanceof HTMLDetailsElement) target.open = true;
  if (landmark) {
    if (pdf) mainPdf?.go(landmark.page, landmark.at);
    else move(target, primary.clientHeight * 0.22 - target.getBoundingClientRect().height * landmark.at);
  } else if (id.startsWith('page-')) mainPdf?.go(+id.slice(5), percent, !!percent && !volume);
  else {
    move(target, id === 'start' ? 0 : 45);
    if (!reduced.matches && target !== contributions)
      pulse(target.matches('.extracted-text section') ? el('h2', target) : target);
  }
  history.replaceState(null, '', deepLink(id, percent));
  tick();
}
el('#retrace').onclick = async () => {
  const p = historyTrail.pop();
  if (!p) return;
  if (pdf !== p.pdf) await mode(p.pdf);
  restorePosition(p);
  history.replaceState(null, '', deepLink(p.id));
  el('#retrace').hidden = !historyTrail.length;
  const target = byId(p.id);
  if (target && !reduced.matches) pulse(target);
};
function applyPrefs() {
  article.style.setProperty('--read-size', pref.size === 20 ? '' : pref.size + 'px');
  article.style.setProperty('--leading', pref.spacing === 1.65 ? '' : String(pref.spacing));
  article.style.setProperty(
    '--face',
    pref.font === 'Inter' ? 'var(--sans)' : pref.font === 'Georgia' ? 'Georgia,serif' : '',
  );
  article.style.width = pref.width + 'px';
  original.style.setProperty('--measure', pref.width * zoom + 'px');
  second.style.setProperty('--measure', pref.width + 'px');
  if (root.dataset.stock !== pref.stock) root.dataset.stock = pref.stock;
  for (const b of many('.stocks button'))
    b.setAttribute('aria-pressed', String(b.dataset.stock === (pref.stock || root.dataset.theme)));
}
// Feedback on the slider is immediate. Reflow a formula-heavy paper when
// the handle pauses or is released, not for every intermediate number.
let preferenceFrame = 0;
function commitPreferences() {
  if (!preferenceFrame) return;
  cancelAnimationFrame(preferenceFrame);
  preferenceFrame = 0;
  stable(applyPrefs);
  store('reading', pref);
}
for (const input of many<HTMLInputElement | HTMLSelectElement>('[data-pref]')) {
  const key = input.dataset.pref as 'size' | 'width' | 'spacing' | 'font';
  input.value = String(pref[key]);
  const tag = input.parentElement?.querySelector('output');
  if (tag) tag.value = input.value;
  input.oninput = () => {
    if (key === 'font') pref.font = input.value;
    else pref[key] = Number(input.value);
    if (tag) tag.value = input.value;
    cancelAnimationFrame(preferenceFrame);
    preferenceFrame = requestAnimationFrame(() => {
      preferenceFrame = requestAnimationFrame(commitPreferences);
    });
  };
  input.onchange = commitPreferences;
}
for (const button of many('.stocks button'))
  button.onclick = () => {
    const stock = button.dataset.stock!;
    pref.stock = stock === 'warm' ? 'warm' : '';
    if (root.dataset.theme !== (stock === 'warm' ? 'light' : stock)) el('#theme').click();
    store('reading', pref);
    applyPrefs();
  };
el('#theme').addEventListener('click', () => {
  if (document.activeElement === el('#theme')) {
    pref.stock = '';
    applyPrefs();
    store('reading', pref);
  }
});
new MutationObserver(applyPrefs).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
function focusMode() {
  stable(() => {
    bar.inert = body.classList.toggle('quiet');
    bar.classList.remove('retracted');
    panel('');
    margin.hidden = true;
  });
}
el('#focus-mode').onclick = focusMode;
el('#expand').onclick = async () => {
  try {
    if (!document.fullscreenElement) await root.requestFullscreen();
    else await document.exitFullscreen();
  } catch {}
  focusMode();
};
primary.addEventListener('click', (e) => {
  if (
    body.classList.contains('quiet') &&
    !(e.target as Element).closest('button,a,input,img') &&
    getSelection()?.isCollapsed
  )
    focusMode();
});
function readingPoint() {
  if (pdf && mainPdf) return mainPdf.readingPoint();
  const p = atPdf(here());
  const box = byId('text-' + p.page)?.getBoundingClientRect();
  if (box?.height)
    p.y = Math.max(
      0,
      Math.min(
        0.9999,
        (pane.getBoundingClientRect().top + primary.clientHeight * 0.22 - box.top) / box.height,
      ),
    );
  return p;
}
el('#copy-position').onclick = () => {
  const point = volume && pdf && readingPoint();
  copy(point ? deepLink('page-' + point.page, point.y) : deepLink(here()));
};
function showMode() {
  article.hidden = pdf;
  original.hidden = !pdf;
  el('.pdf-zoom').hidden = !pdf;
  const button = el('#mode');
  el('span', button).textContent = pdf ? (flow ? u.reader : u.transcript) : u.original;
  button.title = el('span', button).textContent!;
  button.setAttribute('aria-label', button.title);
  for (const x of many('#settings label')) x.hidden = pdf && !x.querySelector('[data-pref="width"]');
}
async function mode(next: boolean) {
  pdf = next;
  showMode();
  if (!pdf && mainPdf) {
    mainPdf.stop();
    mainPdf = undefined;
  } else if (pdf && !mainPdf) {
    const m = await import('./pdf');
    if (!pdf || mainPdf) return;
    mainPdf = m.stack(original, primary, info, (p, y) => go('page-' + p, true, y), schedulePaint, u.error);
  }
  primary.scrollTop = 0;
  drawNav();
  if (find.value || query) lookup();
  else paint();
}
// A PDF extraction maps whole pages, not individual lines. Keep the exact
// PDF position if the return trip stays on the same page.
let pdfPlace: Place | undefined;
async function jumpMode(id?: string) {
  const before = remember();
  if (!flow && before.pdf) pdfPlace = before;
  const to = before.pdf && flow && mainPdf ? mainPdf.readingPoint() : atPdf(id ?? before.id);
  await mode(!before.pdf);
  if (pdf === before.pdf) return;
  if (pdf && !flow && pdfPlace && atPdf(pdfPlace.id).page === to.page) {
    restorePosition(pdfPlace);
    history.replaceState(null, '', deepLink(pdfPlace.id));
    tick();
    return;
  }
  const textId = !flow && to.page === 1 ? 'start' : atWeb(to.page, to.y);
  go(pdf ? 'page-' + to.page : textId, false, to.y);
}
el('#mode').onclick = () => jumpMode();
// The index belongs to the HTML edition. Keep a way back to the reader's
// previous location, including when the paper opened in PDF mode.
async function visit(id: string) {
  const toPdf = id.startsWith('page-') || !!volume?.landmarks.has(id);
  if (!ready || (!toPdf && !byId(id))) return;
  remember();
  if (pdf !== toPdf) await mode(toPdf);
  go(id, false);
  chromeVisibility(false);
}
el('#show-results')?.addEventListener('click', () => {
  if (narrow() && !drawer.hidden) panel('');
  void visit('contributions');
});
contributions?.addEventListener('click', (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>('a');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !ready) return;
  // Only the current edition's PDF can be opened in this reading pane.
  if (link.classList.contains('expanded-evidence')) return;
  event.preventDefault();
  event.stopPropagation();
  const source = link.closest<HTMLElement>('[data-evidence]');
  void visit(
    source && link.classList.contains('evidence') ? 'page-' + source.dataset.evidence : link.hash.slice(1),
  );
});
contributions?.addEventListener('toggle', () => {
  if (!contributions.open && isFinding(location.hash.slice(1))) {
    history.replaceState(null, '', deepLink('summary'));
  }
  graduations();
  requestTick();
});
for (const button of many('[data-original]')) button.onclick = () => jumpMode(button.dataset.original!);
many('.pdf-zoom button').forEach(
  (b, i) =>
    (b.onclick = () => {
      zoom = Math.min(3, Math.max(1, zoom + (i ? 0.25 : -0.25)));
      stable(() => {
        original.style.setProperty('--magnify', zoom * 100 + '%');
        original.style.setProperty('--measure', pref.width * zoom + 'px');
        el('.pdf-zoom output').textContent = zoom * 100 + '%';
      });
    }),
);
const pair = el<HTMLSelectElement>('#paired');
el('#swap').onclick = () => {
  el('.desk').classList.toggle('swapped');
};
let revision = 0;
function stopPair() {
  revision++;
  pairedPdf?.stop();
  pairedPdf = undefined;
  second.replaceChildren();
}
async function pairing() {
  stopPair();
  const id = pair.value;
  lock.hidden = id !== 'pdf';
  const before = revision;
  if (id === 'pdf') {
    const stack = (await import('./pdf')).stack;
    if (before !== revision) return;
    const wrap = document.createElement('div');
    wrap.className = 'pdf-stack';
    second.append(wrap);
    pairedPdf = stack(
      wrap,
      second,
      info,
      (p, y) => {
        lock.setAttribute('aria-pressed', 'false');
        pairedPdf?.go(p, y, true);
      },
      () => {},
      u.error,
    );
    const loc = atPdf(here());
    pairedPdf.go(loc.page, loc.y, true);
  } else {
    const frame = document.createElement('iframe');
    frame.title = pair.selectedOptions[0].text;
    frame.src =
      id === 'same' ? location.pathname + '?lang=' + lang + '#' + here() : '/papers/' + id + '/?lang=' + lang;
    second.append(frame);
  }
}
function split() {
  stable(() => {
    compare.hidden = !compare.hidden;
    el('#divider').hidden = compare.hidden;
    el('#compare').setAttribute('aria-pressed', String(!compare.hidden));
    if (!compare.hidden) {
      drawer.hidden = true;
      margin.hidden = true;
    }
  });
  if (compare.hidden) stopPair();
  else void pairing();
}
pair.onchange = pairing;
el('#compare').onclick = split;
el('#close-comparison').onclick = split;
lock.onclick = () => {
  lock.setAttribute('aria-pressed', String(lock.getAttribute('aria-pressed') !== 'true'));
  tick();
};
const divider = el('#divider');
let splitFrame = 0;
let splitBasis = '';
function resizeSplit() {
  cancelAnimationFrame(splitFrame);
  splitFrame = 0;
  if (splitBasis && splitBasis !== compare.style.flexBasis) {
    stable(() => (compare.style.flexBasis = splitBasis));
  }
}
divider.onpointerdown = (e) => {
  divider.setPointerCapture(e.pointerId);
};
divider.onpointermove = (e) => {
  if (!divider.hasPointerCapture(e.pointerId)) return;
  const f = innerWidth <= 740 ? 1 - e.clientY / innerHeight : 1 - e.clientX / innerWidth;
  const fraction = el('.desk').classList.contains('swapped') ? 1 - f : f;
  splitBasis = Math.round(Math.min(0.73, Math.max(0.27, fraction)) * 100) + '%';
  if (!splitFrame) splitFrame = requestAnimationFrame(resizeSplit);
};
divider.onlostpointercapture = resizeSplit;
function clipping(id: string) {
  const target = byId(id)!;
  const div = document.createElement('div');
  div.className = 'clipping';
  const copy = target.cloneNode(true) as HTMLElement;
  for (const node of [copy, ...many('[id]', copy)]) node.removeAttribute('id');
  for (const b of many('button', copy)) b.replaceWith(...b.childNodes);
  div.append(copy);
  if (target.matches('h2,h3,h4') && target.nextElementSibling) {
    const p = document.createElement('p');
    p.textContent = textOf(target.nextElementSibling).slice(0, 480);
    div.append(p);
  }
  return div;
}
function preview(id: string) {
  if (!id || !byId(id)) return;
  if (byId(id)!.classList.contains('alias')) id = byId(id)!.nextElementSibling?.id || id;
  previewId = id;
  stable(() => {
    if (narrow()) drawer.hidden = true;
    margin.hidden = false;
    const area = el('.preview', margin);
    area.replaceChildren(clipping(id));
    el('#pin').hidden = pins.includes(id);
    el('.open-at').hidden = false;
    if (!reduced.matches)
      area.animate(
        [
          { opacity: 0, translate: '0 7px' },
          { opacity: 1, translate: 'none' },
        ],
        { duration: 270 },
      );
  });
}
for (const base of [article, margin])
  base.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const id = decodeURIComponent(link.hash.slice(1));
    if (volume?.landmarks.has(id)) go(id);
    else preview(id);
  });
el('#pin').onclick = () => {
  const id = previewId;
  if (!id || pins.includes(id)) return;
  pins.push(id);
  const container = document.createElement('section'),
    btn = document.createElement('button');
  btn.className = 'unpin';
  btn.textContent = '× ' + u.pin;
  btn.onclick = () => {
    pins = pins.filter((x) => x !== id);
    container.remove();
    if (!pins.length && !el('.preview', margin).children.length) stable(() => (margin.hidden = true));
  };
  container.append(btn, clipping(id));
  el('.pins', margin).append(container);
  el('.preview', margin).replaceChildren();
  el('#pin').hidden = true;
};
el('.open-at').onclick = () => {
  if (narrow() || !pins.length) stable(() => (margin.hidden = true));
  go(previewId);
};
el('#dismiss').onclick = () => stable(() => (margin.hidden = true));
const imageView = el<HTMLDialogElement>('#image-view'),
  big = el<HTMLImageElement>('img', imageView);
imageView.querySelector('button')!.onclick = () => imageView.close();
big.onclick = () => big.classList.toggle('zoom');
function inspectMath(node: HTMLElement) {
  const latex = node.querySelector('annotation')?.textContent;
  const paragraph = node.closest<HTMLElement>('p[id],h2[id],h3[id],section[id],.statement[id]');
  if (!latex || !paragraph) return;
  const targets = new Set<HTMLElement>();
  for (const a of many('annotation', article)) {
    if (a.textContent !== latex) continue;
    const b = a.closest<HTMLElement>('p[id],h2[id],h3[id],.statement[id]');
    if (b) targets.add(b);
  }
  previewId = paragraph.id;
  stable(() => {
    if (narrow()) drawer.hidden = true;
    margin.hidden = false;
    el('#pin').hidden = pins.includes(previewId);
    el('.open-at').hidden = false;
    const tex = document.createElement('button');
    tex.className = 'tex-copy';
    tex.textContent = latex;
    tex.setAttribute('aria-label', u.copy + ' LaTeX');
    tex.onclick = () => copy(latex);
    const list = document.createElement('div');
    list.className = 'occurrences';
    for (const part of targets) {
      const b = document.createElement('button');
      const t = textOf(part);
      b.textContent = t.slice(0, 165) + (t.length > 165 ? '…' : '');
      b.onclick = () => {
        if (narrow()) panelClose();
        go(part.id);
      };
      list.append(b);
    }
    el('.preview', margin).replaceChildren(tex, list);
  });
}
function panelClose() {
  stable(() => (margin.hidden = true));
}
article.addEventListener('click', (e) => {
  const target = e.target as Element;
  const statement = target.closest('.statement>p:first-child>strong:first-child');
  if (statement) {
    preview(statement.closest('.statement')!.id);
    return;
  }
  const term = target.closest<HTMLElement>('.math.inline, .native-equation');
  if (term && !target.closest('a,button') && getSelection()?.isCollapsed) {
    inspectMath(term);
    return;
  }
  if (target instanceof HTMLImageElement) {
    big.src = target.src;
    big.alt = target.alt;
    big.classList.remove('zoom');
    imageView.showModal();
  }
  const formula = target.closest('.math.display');
  if (formula && !target.closest('button') && getSelection()?.isCollapsed) {
    const tex = formula.querySelector('annotation')?.textContent;
    if (tex) void copy(tex);
  }
});
const byText = (s: string) => s.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
function indexSections() {
  return blocks
    .filter((node) => !node.matches('.statement,.proof') || !node.querySelector('p'))
    .map((node) => {
      const label =
        node.dataset.num || node.dataset.eq || node.querySelector<HTMLElement>('[data-eq]')?.dataset.eq || '';
      return { id: node.id, label, content: (label + ' ' + textOf(node)).trim() };
    });
}
let sections: ReturnType<typeof indexSections> | undefined;
let query = '',
  after: number;
function lookup() {
  const q = byText(find.value);
  const results = document.createDocumentFragment();
  query = q;
  let number = 0;
  function match(id: string, s: string, location: string, y = 0) {
    const k = byText(s).indexOf(q);
    if (k < 0) return;
    const btn = document.createElement('button'),
      title = document.createElement('b');
    title.textContent = location;
    const from = Math.max(k - 35, 0),
      end = k + q.length + 75;
    btn.append(
      title,
      document.createElement('br'),
      (from ? '…' : '') + s.slice(from, end) + (s.length > end ? '…' : ''),
    );
    btn.onclick = () => {
      if (narrow()) panel('');
      if (isFinding(id)) void visit(id);
      else go(id, true, y);
    };
    results.append(btn);
    number++;
  }
  if (q) {
    for (const row of findings) match(row.id, textOf(row), u.contributions);
  }
  if (q && pdf) {
    info.text.forEach((s, i) => match('page-' + (i + 1), s.replace(/\s+/g, ' '), u.page + ' ' + (i + 1)));
    info.anchors.forEach(([n, p, y]) => match('page-' + p, n.replace('.', ' '), u.page + ' ' + p, y));
  } else if (q) {
    sections ??= indexSections();
    for (const { id, label, content } of sections) {
      match(id, content, label ? '§ ' + label : '');
    }
  }
  el('.hits').replaceChildren(results);
  el('output', el('#search')).textContent = q ? String(number) : '';
  paint();
}
find.oninput = () => {
  clearTimeout(after);
  after = window.setTimeout(lookup, 145);
};
const draft = el<HTMLDialogElement>('#draft'),
  toolbar = el('.selection');
function drawNotes() {
  const area = el('.marks');
  area.replaceChildren();
  for (const item of notes) {
    const row = document.createElement('div'),
      btn = document.createElement('button'),
      del = document.createElement('button');
    btn.textContent = item.label;
    del.className = 'remove';
    del.textContent = u.delete;
    btn.onclick = async () => {
      if (item.place.pdf !== pdf) {
        remember();
        await mode(item.place.pdf);
      } else remember();
      if (narrow()) panel('');
      restorePosition(item.place);
      const node = byId(item.place.id);
      if (node && !reduced.matches) pulse(node);
    };
    del.onclick = () => {
      notes.splice(notes.indexOf(item), 1);
      saveNotes();
    };
    row.append(btn);
    if (item.note) {
      const note = document.createElement('small');
      note.textContent = item.note;
      row.append(note);
    }
    row.append(del);
    area.append(row);
  }
}
function saveNotes() {
  if (!store('notes-' + readingId, notes)) notify(u.error);
  else notify(u.notes + ' · ' + notes.length);
  drawNotes();
  paint();
}
function bookmark() {
  const place = position();
  const match = notes.findIndex((n) => !n.quote && n.place.id === place.id);
  if (match >= 0) notes.splice(match, 1);
  else
    notes.unshift({
      place,
      label:
        chapterLabel +
        ' · ' +
        (pdf ? u.page + ' ' + place.id.slice(5) : textOf(byId(place.id)!).slice(0, 76)),
    });
  saveNotes();
}
el('#bookmark').onclick = bookmark;
el('.add-place').onclick = bookmark;
// Keep a text-to-DOM index only for material that has actually been searched.
// Evicted PDF layers and their indexes can be collected together.
function indexText(node: Element) {
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(t) {
      if (t.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
      return (t as Element).matches('.katex-mathml,annotation,button')
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_SKIP;
    },
  });
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  return {
    texts,
    content: texts
      .map((t) => t.data)
      .join('')
      .toLowerCase(),
  };
}
const indexes = new WeakMap<Element, ReturnType<typeof indexText>>();
function addMatches(highlight: Highlight, node: Element, word: string, offset = 0, once = false) {
  let index = indexes.get(node);
  if (!index) {
    index = indexText(node);
    indexes.set(node, index);
  }
  const { texts, content } = index;
  const key = word.toLowerCase();
  if (!key) return;
  // Matches are ordered. Continue at the previous end instead of walking
  // from the first node again for every occurrence of a common word.
  let cursor = 0,
    base = 0;
  for (let i = content.indexOf(key, offset); i >= 0; i = content.indexOf(key, i + key.length)) {
    while (cursor < texts.length && base + texts[cursor].length <= i) base += texts[cursor++].length;
    const startContainer = texts[cursor],
      startOffset = i - base;
    const end = i + key.length;
    while (cursor < texts.length && base + texts[cursor].length < end) base += texts[cursor++].length;
    if (!texts[cursor]) break;
    highlight.add(
      new StaticRange({
        startContainer,
        startOffset,
        endContainer: texts[cursor],
        endOffset: end - base,
      }),
    );
    if (once) break;
  }
}
let paintFrame = 0;
function schedulePaint() {
  if (!paintFrame && (query || notes.some((n) => n.quote && n.place.pdf))) {
    paintFrame = requestAnimationFrame(paint);
  }
}
function paint() {
  if (paintFrame) cancelAnimationFrame(paintFrame);
  paintFrame = 0;
  if (!('highlights' in CSS) || !window.Highlight) return;
  const highlights = new Highlight();
  for (const item of notes) {
    if (!item.quote || item.place.pdf !== pdf) continue;
    const node = byId(item.place.id);
    if (!node) continue;
    const scope = pdf ? node.querySelector('.textLayer') : node;
    if (scope) addMatches(highlights, scope, item.quote, item.offset || 0, true);
  }
  if (highlights.size) CSS.highlights.set('notes', highlights);
  else CSS.highlights.delete('notes');
  if (query) {
    const results = new Highlight();
    for (const scope of pdf ? many('.textLayer', original) : [article]) addMatches(results, scope, query);
    CSS.highlights.set('results', results);
  } else CSS.highlights.delete('results');
}
let selection: RecordNote | undefined;
function selectText() {
  const sel = getSelection();
  if (!sel?.rangeCount || sel.isCollapsed || !primary.contains(sel.anchorNode)) {
    toolbar.hidden = true;
    return;
  }
  const range = sel.getRangeAt(0);
  const base = range.startContainer.parentElement?.closest<HTMLElement>(
    '.leaf, [id]:is(p,h2,h3,h4,figure),.statement,.ar-equation',
  );
  if (!base) return;
  const quote = sel.toString().trim();
  if (!quote) return;
  const calc = range.cloneRange();
  calc.selectNodeContents(base);
  calc.setEnd(range.startContainer, range.startOffset);
  const before = calc.cloneContents();
  before.querySelectorAll('.katex-mathml,annotation,button').forEach((n) => n.remove());
  const block = base.getBoundingClientRect(),
    box = range.getBoundingClientRect();
  selection = {
    place: { id: base.id, pdf, fraction: (box.top - block.top - 48) / Math.max(block.height, 1) },
    label: quote,
    quote,
    offset: before.textContent?.length,
  };
  toolbar.hidden = false;
  toolbar.style.left =
    Math.max(
      6,
      Math.min(innerWidth - toolbar.offsetWidth - 8, box.left + box.width / 2 - toolbar.offsetWidth / 2),
    ) + 'px';
  toolbar.style.top = Math.max(5, box.top - toolbar.offsetHeight - 8) + 'px';
}
primary.addEventListener('pointerup', () => setTimeout(selectText, 45));
primary.addEventListener('keyup', selectText);
toolbar.addEventListener('pointerdown', (e) => e.preventDefault());
document.addEventListener('pointerdown', (e) => {
  if (!toolbar.contains(e.target as Node)) toolbar.hidden = true;
});
toolbar.onclick = async (e) => {
  const action = (e.target as HTMLElement).dataset.ui;
  if (!selection || !action) return;
  const item = selection;
  toolbar.hidden = true;
  if (action === 'copy') await copy(item.quote!);
  else if (action === 'link') await copy(deepLink(item.place.id));
  else if (action === 'cite') await copy('“' + item.quote + '” — ' + el('.source-citation').textContent);
  else {
    if (action === 'note') {
      const area = el<HTMLTextAreaElement>('textarea', draft);
      area.value = '';
      draft.returnValue = '';
      draft.showModal();
      await new Promise<void>((r) => draft.addEventListener('close', () => r(), { once: true }));
      if (draft.returnValue !== 'save') return;
      item.note = area.value.trim();
    }
    notes.unshift(item);
    saveNotes();
  }
  getSelection()?.removeAllRanges();
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (draft.open || imageView.open || actions.matches(':popover-open')) return;
    if (!toolbar.hidden) toolbar.hidden = true;
    else if (!drawer.hidden) panel('');
    else if (!margin.hidden) stable(() => (margin.hidden = true));
    else if (body.classList.contains('quiet')) focusMode();
    else if (!compare.hidden) split();
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
    e.preventDefault();
    if (actions.matches(':popover-open')) actions.hidePopover();
    if (body.classList.contains('quiet')) focusMode();
    if (drawer.hidden || el('#search').hidden) panel('search');
    find.focus();
    find.select();
  }
});
async function init() {
  applyPrefs();
  const data = byId('volume-data');
  if (data)
    volume = (await import('./volumeReader')).volumeReader(
      JSON.parse(data.textContent!),
      lang,
      study,
      readingPoint,
      copy,
    );
  const res = await fetch('pages.json');
  if (!res.ok) throw new Error('Missing page metadata');
  info = await res.json();
  const id = decodeURIComponent(location.hash.slice(1));
  const last = !embedded && !id && !params.has('format')
    ? load<Place & { revision?: string } | null>(currentKey, null) : null;
  const revised = volume && last && last.revision !== volume.data.revision;
  const chapter = revised ? volume?.resumeChapter() : undefined;
  if (volume && params.has('q')) find.value = params.get('q')!;
  await mode(
    id
      ? id.startsWith('page-') || (params.get('format') !== 'text' && !!volume?.landmarks.has(id))
      : (last?.pdf ?? pdf),
  );
  await document.fonts.ready;
  const offset = Number(params.get('at'));
  if (id && byId(id)) go(id, false, volume && offset > 0 && offset <= 1 ? offset : 0);
  else if (chapter) {
    go((pdf ? 'page-' : 'text-') + chapter.page, false, chapter.at);
    notify(u.resume);
  } else if (!revised && last && byId(last.id)) {
    restorePosition(last);
    if (primary.scrollTop > 120) notify(u.resume);
  }
  ready = true;
  graduations();
  tick();
  window.addEventListener('hashchange', () => {
    const s = decodeURIComponent(location.hash.slice(1));
    if (isFinding(s) || /^page-\d+$/.test(s) || volume?.landmarks.has(s)) void visit(s);
    else if (byId(s)) go(s);
  });
  window.addEventListener('pagehide', () => {
    commitPreferences();
    if (!embedded) savePosition();
  });
}
init().catch((e) => {
  console.error(e);
  article.hidden = false;
  original.hidden = true;
  notify(u.error + ' · PDF');
});
