import { createScene } from './sky/scene';
import { clamp, glyph } from './sky/forms';

type Entry = { item: View; kind?: string };
type View = {
  path: string;
  title: string;
  original: string;
  depth: number;
  shape: string;
  titles: string[];
  entries: Entry[];
  parent?: View;
  link?: HTMLAnchorElement;
};
const sky = document.querySelector<HTMLElement>('.sky')!;
const pick = <T extends HTMLElement = HTMLElement>(s: string) => sky.querySelector<T>(s)!;
const catalog = pick('#sky-catalogue');
const heading = pick('h1');
const original = pick('.sky-original');
const count = pick('.sky-count');
const back = pick<HTMLButtonElement>('.sky-back');
const crumbs = pick('.sky-path');
const topic = pick<HTMLAnchorElement>('.sky-visit');
const actions = pick('.sky-actions');
const abstract = pick<HTMLButtonElement>('.sky-abstract');
const excerpt = pick('#sky-excerpt');
const list = pick('.sky-list');
const pager = pick('.sky-pager');
const related = pick('.sky-related');
const drawing = pick('.sky-scene');
const arrow = pick<HTMLTemplateElement>('#sky-arrow').content;
const strings: Record<string, string> = JSON.parse(sky.dataset.labels!);
const chinese = sky.hasAttribute('data-zh');
const motion = matchMedia('(prefers-reduced-motion:no-preference)');
const night = () => document.documentElement.dataset.theme === 'dark';
const views = new Map<string, View>();
const papers = new Map<string, View>();
const overview: View = {
  path: '',
  title: heading.textContent!,
  original: chinese ? 'Research Atlas' : '',
  shape: 'all',
  depth: 0,
  titles: [],
  entries: [],
};
views.set('', overview);

function add(
  parent: View,
  path: string,
  title: string,
  original: string,
  shape: string,
  link?: HTMLAnchorElement,
) {
  const view: View = {
    path,
    title,
    original,
    shape,
    parent,
    link,
    depth: parent.depth + 1,
    entries: [],
    titles: [],
  };
  parent.entries.push({ item: view });
  views.set(path, view);
  return view;
}
for (const section of catalog.querySelectorAll<HTMLElement>('[data-field]')) {
  const code = section.dataset.field!;
  const field = add(
    overview,
    'field/' + code,
    section.querySelector('h2')!.textContent!,
    chinese ? section.dataset.en! : '',
    code,
  );
  for (const group of section.querySelectorAll<HTMLElement>('[data-topic]')) {
    const id = group.dataset.topic!,
      a = group.querySelector<HTMLAnchorElement>('h3 a')!;
    const topic = add(field, id, a.textContent!, group.dataset.en!, id === 'astro' ? 'lenses' : id, a);
    for (const link of group.querySelectorAll<HTMLAnchorElement>('[data-work]')) {
      const key = link.dataset.work!,
        title = link.textContent!;
      const work = add(topic, id + '/' + key, title, link.dataset.original!, 'solo/' + id, link);
      papers.set(key, work);
      for (const node of [work, topic, field, overview]) node.titles.push(title);
    }
  }
}
for (const paper of papers.values()) {
  const links = new Map<View, string[]>();
  for (const kind of ['cites', 'citedBy', 'related']) {
    for (const id of paper.link!.dataset[kind]?.split(' ') ?? []) {
      const item = papers.get(id);
      if (item)
        links.set(item, [...(links.get(item) ?? []), kind === 'related' ? strings.links : strings[kind]]);
    }
  }
  paper.entries = Array.from(links, ([item, kinds]) => ({ item, kind: kinds.join(' · ') }));
  if (links.size) paper.shape = 'paper';
}
const rowsPerPage = [7, 7, 4, 3];
const number = (n: number) => String(n).padStart(2, '0');
const scene = createScene(drawing, papers.size, open, (index) => {
  for (const link of list.querySelectorAll<HTMLElement>('[data-index]'))
    link.classList.toggle('hit', Number(link.dataset.index) === index);
});
let current: View;
let page = 0;
function element(tag: string, cls = '', text = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
function reveal(node: HTMLElement, dy = 7) {
  if (!motion.matches) return;
  node.getAnimations().forEach((a) => a.cancel());
  node.animate(
    [
      { opacity: 0.08, transform: 'translateY(' + dy + 'px)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 440, easing: 'cubic-bezier(.22,.72,.18,1)' },
  );
}
function mapLink(item: View, label: string) {
  const link = document.createElement('a');
  link.href = '#' + item.path;
  link.textContent = label;
  link.addEventListener('click', (e) => {
    if (e.button || e.altKey || e.shiftKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    navigate(item);
  });
  return link;
}
function renderList() {
  list.replaceChildren();
  const step = rowsPerPage[current.depth],
    end = Math.ceil(current.entries.length / step);
  page = clamp(page, 0, Math.max(0, end - 1));
  current.entries.slice(page * step, (page + 1) * step).forEach(({ item, kind }, i) => {
    const index = i + page * step;
    const row = mapLink(item, '');
    row.dataset.index = String(index);
    if (current.depth < 2) {
      const sign = document.createElement('canvas');
      sign.setAttribute('aria-hidden', 'true');
      sign.dataset.glyph = item.shape;
      glyph(sign, item.shape, night());
      row.append(sign);
    } else row.append(element('span', 'sky-ordinal', number(index + 1)));
    const label = element('span', 'sky-label');
    if (kind) label.append(element('span', 'sky-kind', kind));
    label.append(element('bdi', '', item.title));
    row.append(label);
    const tail = element('span', 'sky-tail');
    if (current.depth < 2) tail.append(element('span', 'sky-number', String(item.titles.length)));
    else tail.append(element('i'));
    tail.append(arrow.cloneNode(true));
    row.append(tail);
    row.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') scene.highlight(index);
    };
    row.onpointerleave = () => {
      if (!row.matches(':focus-visible')) scene.clear();
    };
    row.onfocus = () => {
      if (row.matches(':focus-visible')) scene.highlight(index);
    };
    row.onblur = scene.clear;
    list.append(row);
  });
  pager.hidden = end < 2;
  pager.querySelector('span')!.textContent = number(page + 1) + ' / ' + number(end);
}
function renderHeading() {
  const { depth, parent, title, link, entries } = current;
  sky.dataset.depth = String(depth);
  back.hidden = !parent;
  const linked = depth === 3 && views.get(history.state?.skyFrom)?.depth === 3;
  back.classList.toggle('linked', linked);
  back.querySelector('bdi')!.textContent = linked
    ? strings.previous
    : parent === overview
      ? strings.overview
      : (parent?.title ?? '');
  crumbs.replaceChildren();
  const ancestors: View[] = [];
  for (let a = parent; a; a = a.parent) ancestors.unshift(a);
  for (const ancestor of ancestors) crumbs.append(mapLink(ancestor, ancestor.title));
  heading.textContent = title;
  original.hidden = !current.original || current.original === title;
  original.textContent = current.original;
  count.replaceChildren();
  topic.hidden = depth !== 2;
  actions.hidden = depth !== 3;
  if (depth === 2) topic.href = link!.href;
  if (depth !== 3) {
    const n = depth === 0 ? entries.reduce((sum, e) => sum + e.item.entries.length, 0) : entries.length;
    const unit = document.documentElement.lang === 'zh-CN' ? ' 个专题' : ' 個專題';
    const topicCount = chinese
      ? n + unit
      : document.documentElement.lang === 'en' && n === 1
        ? '1 topic'
        : strings.topics + ' ' + n;
    if (depth < 2) count.append(element('span', '', topicCount), element('i'));
    const total = current.titles.length;
    count.append(
      element('span', '', chinese ? total + ' 篇' + strings.points : strings.points + ' ' + total),
    );
  } else {
    const data = link!.dataset;
    const authors = element('div', 'sky-authors', data.by);
    authors.dir = 'ltr';
    count.append(authors, element('bdi', '', data.date));
    if (Number(data.pages) > 0)
      count.append(element('i'), element('bdi', '', data.pages + ' ' + strings.pages));
    pick<HTMLAnchorElement>('.sky-view').href = link!.href;
    const read = pick<HTMLAnchorElement>('.sky-read');
    read.href = data.read!;
    read.querySelector('span')!.textContent = data.source ?? strings.read;
  }
  related.hidden = depth !== 3;
  related.textContent = entries.length ? strings.links + '  ·  ' + entries.length : strings.empty;
  excerpt.hidden = true;
  abstract.setAttribute('aria-expanded', 'false');
  for (const link of document.querySelectorAll<HTMLAnchorElement>('.language-picker [data-language]'))
    link.hash = location.hash;
}
const abstracts = new Map<string, string>();
abstract.onclick = async () => {
  excerpt.hidden = !excerpt.hidden;
  abstract.setAttribute('aria-expanded', String(!excerpt.hidden));
  if (excerpt.hidden) return;
  const { work, doi } = current.link!.dataset;
  const text = excerpt.querySelector('p')!,
    source = excerpt.querySelector('a')!;
  source.href = 'https://doi.org/' + doi;
  source.textContent = doi!;
  text.textContent = abstracts.get(work!) ?? strings.loading;
  if (!abstracts.has(work!)) {
    try {
      const res = await fetch('/papers/' + work + '/metadata.json' + (import.meta.env.DEV ? '/' : ''));
      if (!res.ok) throw Error(res.statusText);
      const data = await res.json();
      abstracts.set(work!, data.abstract);
    } catch {
      if (current.link?.dataset.work === work) text.textContent = strings.error;
    }
  }
  if (current.link?.dataset.work !== work || excerpt.hidden) return;
  text.textContent = abstracts.get(work!) ?? strings.error;
  reveal(excerpt);
  excerpt.scrollIntoView({ block: 'nearest', behavior: motion.matches ? 'smooth' : 'instant' });
};

function display(next: View) {
  if (next === current) return;
  const old = current;
  const viaKeys = sky.contains(document.activeElement) && document.activeElement?.matches(':focus-visible');
  const index = old?.entries.findIndex((entry) => entry.item === next) ?? -1;
  let source = old;
  while (source?.parent && source.depth > next.depth + 1) source = source.parent;
  const priorIndex = next.entries.findIndex((entry) => entry.item === source);
  const bands = (next.entries.length ? next.entries : [{ item: next }]).map(({ item }) => ({
    label: item.title,
    titles: item.titles,
  }));
  current = next;
  page = history.state?.skyPage ?? Math.max(0, Math.floor(priorIndex / rowsPerPage[next.depth]));
  drawing.hidden = false;
  const step = next.depth - (old?.depth ?? 0);
  scene.change(next.shape, bands, step, step < 0 ? priorIndex : index, () => {
    renderHeading();
    renderList();
    catalog.hidden = true;
    if (old) {
      reveal(pick('.sky-heading'));
      reveal(pick('.sky-entries'), 10);
      if (viaKeys) {
        const focus = list.querySelector<HTMLElement>('[data-index="' + priorIndex + '"]') ?? heading;
        focus.focus({ preventScroll: true });
      }
    }
  });
  if (old && sky.getBoundingClientRect().top < -20)
    sky.scrollIntoView({ behavior: motion.matches ? 'smooth' : 'instant' });
}
function navigate(next: View) {
  if (next === current) return;
  // A parent in the current path returns to its saved page. Deep links
  // have no local history yet, so construct the parent in place.
  const parent = next.depth < current.depth;
  const ancestors: Record<string, number> = history.state?.skyAncestors ?? {};
  if (parent && ancestors[next.path]) {
    history.go(-ancestors[next.path]);
    return;
  }
  const target = location.pathname + location.search + (next.path ? '#' + next.path : '');
  if (parent) history.replaceState({}, '', target);
  else {
    const distances: Record<string, number> = {};
    for (const [path, distance] of Object.entries(ancestors)) distances[path] = distance + 1;
    if (current.depth < 3) distances[current.path] = 1;
    history.pushState({ skyFrom: current.path, skyAncestors: distances }, '', target);
  }
  display(next);
}
function open(index: number) {
  navigate(current.entries[index].item);
}
function leave() {
  if (history.state?.skyFrom !== undefined) {
    history.back();
    return;
  }
  if (current.parent) navigate(current.parent);
}
function restore() {
  const [id, work] = location.hash.slice(1).split('/');
  const target = views.get(location.hash.slice(1)) ?? (work ? views.get(id) : undefined) ?? overview;
  display(target);
}
back.onclick = leave;
for (const button of pager.querySelectorAll('button')) {
  button.onclick = () => {
    const end = Math.ceil(current.entries.length / rowsPerPage[current.depth]);
    page = (page + Number(button.dataset.turn) + end) % end;
    history.replaceState({ ...history.state, skyPage: page }, '');
    scene.clear();
    renderList();
    reveal(list, Number(button.dataset.turn) * 6);
  };
}
function theme() {
  scene.theme(night());
  for (const canvas of list.querySelectorAll('canvas')) glyph(canvas, canvas.dataset.glyph!, night());
}
new MutationObserver(theme).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-theme'],
});
window.addEventListener('hashchange', restore);
document.addEventListener(
  'keydown',
  (event) => {
    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      document.querySelector('.language-picker[open],#masthead.opened')
    )
      return;
    if (!excerpt.hidden) {
      abstract.click();
      abstract.focus();
    } else leave();
  },
  true,
);
theme();
restore();
sky.classList.add('ready');
