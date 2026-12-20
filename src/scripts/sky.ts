import type { Topic } from '../data/research';
import { plotChart, motion } from './sky/plot';
import type { Point } from './sky/plates';

const sky = document.querySelector<HTMLElement>('.sky')!;
const pick = <T extends Element = HTMLElement>(s: string) => sky.querySelector<T>(s)!;
const all = <T extends Element = HTMLElement>(s: string) => Array.from(sky.querySelectorAll<T>(s));
const title = pick('.sky-title'),
  sub = pick('.side-en'),
  home = title.textContent!;
const back = pick<HTMLButtonElement>('.sky-back'),
  galaxy = pick('.sky-galaxy'),
  plot = pick('.sky-plot');
const fields = all<HTMLAnchorElement>('.sky-field');
const regions = all('[data-region]');
const lists = all('[data-list]');
const works = all<HTMLAnchorElement>('.sky-work');
const byId = new Map(works.map((a) => [a.dataset.work!, a]));
const featured = fields.map((a) => byId.get(a.dataset.feature!)!);
const topics = all<HTMLAnchorElement>('.sky-topic');
const index = pick('.sky-index');
const directory = pick('#sky-catalogue');
const browse = pick<HTMLButtonElement>('.sky-browse');
const visit = pick<HTMLAnchorElement>('.sky-visit');
const desk = pick('.sky-desk'),
  relations = pick('.sky-relations');
const open = pick<HTMLAnchorElement>('.sky-open');
const show = plotChart(plot, (id) => navigate(byId.get(id)!));
const topicOf = (a: Element) => a.closest<HTMLElement>('[data-list]')!.dataset.list as Topic;

let current = featured[0];
let topic: Topic | undefined;
let series = featured;
function seriesFor(id: string) {
  return Array.from(
    lists.find((l) => l.dataset.list === id)!.querySelectorAll<HTMLAnchorElement>('a[data-work]'),
  );
}

// A deterministic, gently flattened star cluster. The positions carry no ranking.
function scatter() {
  fields.forEach((field, j) => {
    const cluster = field.querySelector('.sky-cluster')!;
    const n = Number(field.querySelector('sup')!.textContent);
    for (let k = 0; k < n; k++) {
      const angle = k * 2.39996 + j * 1.61;
      const r = Math.sqrt(k / n) * 49;
      const x = r * Math.cos(angle) + 3.2 * Math.sin(17 * k),
        y = r * Math.sin(angle) + 4.3 * Math.sin(29 * k);
      const star = document.createElement('span');
      star.style.left = 50 + x + '%';
      star.style.top = 50 + y - x * 0.36 + '%';
      star.style.setProperty('--size', String(0.57 + ((k * 17) % 13) / 23));
      cluster.append(star);
    }
  });
}
function leaders() {
  if (galaxy.inert) return;
  for (const f of fields) {
    const label = f.querySelector<HTMLElement>('.sky-name')!;
    const svg = f.querySelector('svg')!;
    const sign = label.offsetTop > 0 ? 1 : -1;
    const x = label.offsetLeft + label.offsetWidth * 0.38 - f.offsetWidth / 2;
    const y = label.offsetTop - f.offsetHeight / 2 - sign * (label.offsetHeight / 2 + 4);
    const turn = y * 0.68;
    const ratio = Math.min(0.7, 15 / Math.hypot(x, turn));
    svg
      .querySelector('path')!
      .setAttribute('d', 'M' + x + ' ' + y + 'V' + turn + 'L' + x * ratio + ' ' + turn * ratio);
    const circle = svg.querySelector('circle')!;
    circle.setAttribute('cx', String(x));
    circle.setAttribute('cy', String(y));
  }
}
function expand(visible: boolean) {
  browse.setAttribute('aria-expanded', String(visible));
  directory.hidden = !visible;
  if (topic) relations.hidden = visible || !relations.querySelector('li');
}
function related(a: HTMLAnchorElement) {
  const connections: string[] = [];
  for (const box of all('[data-kind]')) {
    const ids = a.dataset[box.dataset.kind!]?.split(' ') ?? [];
    const rows = box.querySelector('ul')!;
    rows.replaceChildren();
    box.hidden = !ids.length;
    for (const id of ids) {
      const ref = byId.get(id)!;
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + topicOf(ref) + '/' + id;
      link.dir = 'auto';
      link.textContent = ref.textContent!.trim();
      row.append(link);
      rows.append(row);
      connections.push(id);
    }
  }
  return connections;
}

function display(work: HTMLAnchorElement, overview = false, key = false) {
  const next = overview ? undefined : topicOf(work);
  const previous = topic;
  const changed = next !== previous;
  const nav = topics.find((a) => a.dataset.topic === next);
  const region = nav?.closest<HTMLElement>('[data-region]');
  const incoming = region?.dataset.region;
  const field = fields.find((f) => f.dataset.field === incoming);
  const entering = field && !previous && motion.matches && sky.classList.contains('ready');
  if (entering) {
    const x = field.offsetLeft + field.offsetWidth / 2;
    const y = field.offsetTop + field.offsetHeight / 2;
    pick('.sky-light').style.transformOrigin = x + 0.22 * galaxy.clientWidth + 'px ' + y + 'px';
  }
  const from: Point[] | undefined = entering
    ? Array.from(field.querySelectorAll('.sky-cluster span'), (star) => {
        const r = star.getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      })
    : undefined;
  const previously = regions.find((r) => !r.hidden)?.dataset.region;
  current.removeAttribute('aria-current');
  current = work;
  topic = next;
  if (changed) {
    title.textContent = region?.dataset.name ?? home;
    if (sub) sub.textContent = region?.dataset.en ?? 'Research Map';
    pick('.return').hidden = !!topic;
    back.hidden = !topic;
    index.hidden = !topic;
    galaxy.inert = !!topic;
    sky.classList.toggle('in-region', !!topic);
    for (const r of regions) r.hidden = r !== region;
    for (const a of topics) {
      if (a === nav) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
    for (const l of lists) l.hidden = l.dataset.list !== topic;
    if (nav) visit.href = nav.href;
    expand(false);
  }
  series = topic ? seriesFor(topic) : featured;
  const i = series.indexOf(current);
  const links = topic ? related(current) : [];
  if (topic) {
    current.setAttribute('aria-current', 'true');
    show(topic, series, current, links, from);
  } else {
    plot.hidden = true;
    fields.forEach((f, j) => f.classList.toggle('selected', j === i));
    leaders();
  }
  relations.hidden = !links.length || !directory.hidden;
  browse.hidden = visit.hidden = !topic;
  pick('.sky-featured').hidden = !!topic;
  pick('.sky-subject').textContent = nav?.querySelector('span')?.textContent ?? regions[i].dataset.name!;
  open.href = current.href;
  open.querySelector('bdi')!.textContent = current.textContent!.trim();
  pick('.sky-by bdi').textContent = current.dataset.by!;
  pick('time').textContent = current.dataset.date!;
  const number = (n: number) => String(n).padStart(2, '0');
  pick('.sky-page').textContent = number(i + 1) + ' / ' + number(series.length);
  for (const btn of all<HTMLButtonElement>('[data-turn]')) btn.disabled = series.length < 2;
  for (const link of document.querySelectorAll<HTMLAnchorElement>('.language-picker [data-language]'))
    link.hash = location.hash;
  if (motion.matches && sky.classList.contains('ready')) {
    pick('.sky-paper').animate(
      [
        { opacity: 0.18, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 300, easing: 'ease-out' },
    );
  }
  if (key) (nav ?? fields.find((a) => a.dataset.field === previously))?.focus({ preventScroll: true });
}

function navigate(a: HTMLAnchorElement, focus = false, follow = false) {
  const t = topicOf(a);
  const switched = t !== topic;
  const hash = '#' + t + '/' + a.dataset.work;
  if (location.hash !== hash) {
    if (!topic || follow) history.pushState({ skyDepth: (history.state?.skyDepth ?? 0) + 1 }, '', hash);
    else history.replaceState(history.state, '', hash);
  }
  display(a, false, focus);
  if (follow || (switched && plot.getBoundingClientRect().top < -20))
    sky.scrollIntoView({ behavior: motion.matches ? 'smooth' : 'instant' });
}
function leave() {
  if (history.state?.skyDepth) {
    history.go(-history.state.skyDepth);
    return;
  }
  history.replaceState(null, '', location.pathname + location.search);
  const id = regions.findIndex((r) => !r.hidden);
  display(featured[Math.max(0, id)], true, true);
}
function restore() {
  const [id, work] = location.hash.slice(1).split('/');
  if (topics.some((a) => a.dataset.topic === id)) {
    const group = seriesFor(id);
    display(group.find((a) => a.dataset.work === work) ?? group[0]);
  } else {
    const field = topic ? regions.findIndex((r) => !r.hidden) : 0;
    display(featured[field], true, !!topic);
  }
}

for (const a of [...topics, ...fields]) {
  a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const work = a.dataset.feature ? byId.get(a.dataset.feature)! : seriesFor(a.dataset.topic!)[0];
    if (!topic || a.dataset.topic !== topic) navigate(work, e.detail === 0);
  });
}
for (const b of all<HTMLButtonElement>('[data-turn]'))
  b.onclick = () => {
    const next = series[(series.indexOf(current) + Number(b.dataset.turn) + series.length) % series.length];
    if (topic) navigate(next);
    else display(next, true);
  };
relations.addEventListener('click', (e) => {
  const link = (e.target as Element).closest('a');
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  navigate(byId.get(link.hash.split('/')[1])!, e.detail === 0, true);
});
browse.onclick = () => {
  expand(!!directory.hidden);
  if (!directory.hidden)
    browse.scrollIntoView({ block: 'center', behavior: motion.matches ? 'smooth' : 'instant' });
};
back.onclick = () => leave();
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !topic || document.querySelector('.language-picker[open],#masthead.opened'))
    return;
  if (!pick('.sky-tip').hidden) {
    pick('.sky-tip').hidden = true;
    return;
  }
  if (!directory.hidden) {
    expand(false);
    browse.focus();
  } else leave();
});
window.addEventListener('hashchange', restore);
scatter();
galaxy.hidden = false;
desk.hidden = false;
directory.hidden = index.hidden = true;
restore();
sky.classList.add('ready');
const observer = new ResizeObserver(leaders);
observer.observe(galaxy);
for (const f of fields) observer.observe(f.querySelector('.sky-name')!);
