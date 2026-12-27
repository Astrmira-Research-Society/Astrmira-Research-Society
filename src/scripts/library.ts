import { normal, queryTerms, contains, institutionQuery } from './query';
import { researchQuery } from './terminology';
import { indicator } from './indicator';

const section = document.querySelector<HTMLElement>('.library')!;
const search = section.querySelector<HTMLInputElement>('#search')!;
const forms = Array.from(section.querySelectorAll<HTMLButtonElement>('.filters button'));
const volumes = Array.from(section.querySelectorAll<HTMLElement>('.ab-volume'));
const none = section.querySelector<HTMLElement>('.empty')!;
const suggestions = none.querySelector<HTMLElement>('.suggestions')!;
const languageLinks = document.querySelectorAll<HTMLAnchorElement>('a[data-language]');
let form = 'all';
let opened: HTMLElement | null = null;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mark = indicator(section.querySelector<HTMLElement>('.filters')!, 'button[aria-pressed="true"]');

function illustrate(book: HTMLElement, open: boolean) {
  const image = book.querySelector<HTMLImageElement>('.ab-inside img')!;
  // The cover and the diagram must be separate SVG image documents.
  // Fragment-only changes can leave the cached cover in the open book.
  const asset = image.getAttribute('src')!.split(/[?#]/)[0];
  image.src = asset + (open ? (reduced.matches ? '?still' : '?motion#play') : '#cover');
}
reduced.addEventListener('change', () => {
  if (opened) illustrate(opened, true);
});

function setBook(book: HTMLElement, open: boolean) {
  const button = book.querySelector<HTMLButtonElement>('.ab-book')!;
  const inside = book.querySelector<HTMLElement>('.ab-inside')!;
  if (!open && inside.contains(document.activeElement)) button.focus({ preventScroll: true });
  button.setAttribute('aria-expanded', String(open));
  const action = open ? section.dataset.close : section.dataset.open;
  button.setAttribute('aria-label', action + ' · ' + book.dataset.title);
  inside.inert = !open;
  book.querySelector('.ab-lid')!.setAttribute('aria-hidden', String(open));
  book.classList.toggle('is-open', open);
  illustrate(book, open);
  opened = open ? book : null;
}
function close() {
  if (opened) setBook(opened, false);
}
function revealPage(book: HTMLElement, animate: boolean) {
  const rect = book.getBoundingClientRect();
  if (rect.top >= 0 && rect.bottom <= innerHeight) return;
  book.scrollIntoView({
    block: rect.height > innerHeight ? 'end' : 'nearest',
    behavior: animate && !reduced.matches ? 'smooth' : 'instant',
  });
}
for (const book of volumes) {
  book.querySelector('.ab-book')?.addEventListener('click', () => {
    const same = book === opened;
    close();
    if (!same) {
      setBook(book, true);
      revealPage(book, true);
    }
    syncURL();
  });
}
function clearSearch() {
  search.value = '';
  update();
  search.focus();
}
section.querySelector('.clear-search')!.addEventListener('click', clearSearch);
document.addEventListener('keydown', (event) => {
  const target = event.target;
  if (event.defaultPrevented || event.isComposing) return;
  if (
    event.key === '/' &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    target instanceof HTMLElement &&
    !target.isContentEditable &&
    !target.closest('input, textarea, select, dialog, details[open]')
  ) {
    event.preventDefault();
    search.focus();
    search.select();
    return;
  }
  if (event.key === 'Escape' && target === search) {
    event.preventDefault();
    if (search.value) clearSearch();
    else search.blur();
    return;
  }
  if (
    event.key === 'Escape' &&
    opened &&
    target instanceof Node &&
    (target === document.body || section.contains(target))
  ) {
    close();
    syncURL();
  }
});

const shelf = section.querySelector<HTMLElement>('.ab-shelf')!;
const catalogue = section.querySelector<HTMLElement>('.catalogue')!;
const rows = new Map(
  Array.from(catalogue.querySelectorAll<HTMLElement>('article'), (r) => [r.dataset.item!, r]),
);
const choices = Array.from(section.querySelectorAll<HTMLSelectElement>('[data-param]'));
function syncChoice(select: HTMLSelectElement) {
  const label = select.parentElement!;
  const useSelection = !!select.value || select.dataset.param === 'sort';
  const value = useSelection ? select.selectedOptions[0].text : select.getAttribute('aria-label')!;
  label.querySelector('.facet-value')!.textContent = value;
  label.classList.toggle('chosen', !!select.value);
  select.title = value;
}
const views = Array.from(section.querySelectorAll<HTMLButtonElement>('[data-view]'));
const paging = section.querySelector<HTMLElement>('.paging')!;
const allText = section.querySelector<HTMLInputElement>('#whole')!;
const status = section.querySelector<HTMLOutputElement>('#index-status')!;
const reset = section.querySelector<HTMLButtonElement>('.reset')!;
const resolveName = institutionQuery(section);
const links = section.querySelector<HTMLElement>('.lookup-links')!;
const destinations = Array.from(links.querySelectorAll<HTMLAnchorElement>('a'), a => ({
  a, words: normal(a.dataset.match!),
}));
const corpus = new Map(volumes.map((b) => [b, normal(b.dataset.words!)]));
type Finding = {
  id: string; title: string; statement: string; source?: string; page: number;
  url: string; evidence: string; group?: string;
};
type IndexedFinding = Omit<Finding, 'statement'> & { words: string };
const findings = new Map<string, IndexedFinding[]>();
let resultRequest: Promise<void> | undefined;
// Load one shared index on the first query, independent of the full manuscript download.
function prepareFindings() {
  return (resultRequest ??= (async () => {
    try {
      const response = await fetch('/research/results.json');
      if (!response.ok) return;
      const works: { id: string; results: Finding[] }[] = await response.json();
      for (const work of works) {
        findings.set(
          work.id,
          work.results.map(({ statement, ...row }) => ({
            ...row,
            words: normal([row.title, statement, row.group, row.source, row.id.replaceAll('-', ' ')].join(' ')),
          })),
        );
      }
    } catch {
      // The embedded catalogue and manuscript search remain available offline.
    }
  })());
}
let bodies: Record<string, string> | undefined,
  loading = false;
const bookPages = new Map<string, string[]>();
function matchEdition(b: HTMLElement, row: HTMLElement, q: string, list: boolean) {
  const id = b.dataset.id!;
  b.querySelector('.page-match')?.remove();
  row.querySelector('.page-match')?.remove();
  if (!allText.checked || !bodies?.[id] || !q) return;
  if (!bookPages.has(id)) bookPages.set(id, bodies[id].split('\n'));
  const index = bookPages.get(id)!.findIndex((s) => s.includes(q));
  if (index < 0) return;
  const main = Number(b.querySelector<HTMLElement>('[data-main-pages]')!.dataset.mainPages);
  const edition = index < main ? 'main' : 'expanded';
  const link = b.querySelector<HTMLAnchorElement>('[data-version="' + edition + '"]')!;
  const page = index + 1 - (index < main ? 0 : main);
  const href = new URL(link.href);
  href.hash = 'page-' + page;
  href.searchParams.set('q', q);
  const found = document.createElement('a');
  found.className = 'page-match';
  found.textContent = link.dataset.label + ' · PDF ' + page + ' →';
  found.href = href.href;
  (list ? row.querySelector('.cat-copy') : b.querySelector('.info'))!.append(found);
}
let page = 1,
  view = 'shelf',
  matches = volumes;
function shelfPageSize() {
  const columns = Number(getComputedStyle(shelf).getPropertyValue('--columns'));
  return Math.max(12, columns * 3);
}
let shelfSize = shelfPageSize();
const pageSize = () => (view === 'list' ? 18 : shelfSize);
let lastOrder = volumes.map((b) => b.dataset.id).join(',');
const sortChoice = choices.find((s) => s.dataset.param === 'sort')!;
function showFindings(row: HTMLElement, matches: IndexedFinding[]) {
  const block = document.createElement(matches.length > 1 ? 'details' : 'div');
  block.className = 'finding-list';
  if (matches.length > 1) {
    const summary = document.createElement('summary');
    summary.textContent = section.dataset.results + ' · ' + matches.length;
    block.append(summary);
  }
  for (const match of matches) {
    const entry = document.createElement('div');
    entry.lang = 'en';
    entry.dir = 'ltr';
    const result = document.createElement('a');
    result.className = 'cat-finding';
    result.href = match.url;
    result.textContent = match.title;
    const pdf = document.createElement('a');
    pdf.href = match.evidence;
    pdf.textContent = [match.source, 'PDF p. ' + match.page + ' ↗'].filter(Boolean).join(' · ');
    entry.append(result, pdf);
    block.append(entry);
  }
  row.querySelector('.cat-copy')!.append(block);
}

// Only suggest a work when several clues appear together in one passage.
// Bibliographic identifiers, unrelated snippets and references do not contribute.
function suggest(eligible: HTMLElement[], words: string[], concepts: Set<string>) {
  const list = suggestions.querySelector('ul')!;
  list.replaceChildren();
  suggestions.hidden = true;
  const terms = [...new Set(words)].filter(w =>
    /\p{L}/u.test(w) && !/^(?:its|it|this|that|their|from|has|have|been|was|were|could|would|about|with|please)$/.test(w));
  if ((!concepts.size && terms.length < 2) || /(?:doi\.org|10\.\d{4,}\/|orcid\.org)/i.test(search.value)) return;
  const score = (s: string) => terms.filter(t => contains(s, t)).length;
  let best = 0;
  for (const b of eligible) {
    const row = rows.get(b.dataset.id!)!;
    const title = b.dataset.title!;
    let overlap = Math.max(score(normal(title)), score(normal(row.querySelector('.cat-copy details p')?.textContent ?? '')));
    let hit: IndexedFinding | undefined;
    for (const r of findings.get(b.dataset.id!) ?? []) {
      const count = score(r.words);
      if (count > overlap) { overlap = count; hit = r; }
    }
    // A single unambiguous translated concept can be the only recognizable
    // clue in a longer question, even if the work uses a different spelling.
    const matchedConcept = [...concepts].some(term => corpus.get(b)!.includes(term));
    if (overlap < 2 && !matchedConcept) continue;
    if (matchedConcept) overlap += terms.length;
    if (overlap < best) continue;
    if (overlap > best) { list.replaceChildren(); best = overlap; }
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = hit?.url ?? row.querySelector<HTMLAnchorElement>('h2 a')!.href;
    a.textContent = hit?.title ?? title;
    if (hit) {
      const work = document.createElement('small');
      work.textContent = title + ' · p. ' + hit.page;
      a.append(work);
    }
    li.append(a);
    list.append(li);
  }
  suggestions.hidden = !list.childElementCount;
}

function rank(b: HTMLElement, phrase: string, words: string[]) {
  const title = normal(b.dataset.title!);
  const entry = corpus.get(b)!;
  if (title.includes(phrase)) return 100;
  const titleHits = words.filter(w => contains(title, w)).length;
  const inEntry = words.every(w => contains(entry, w));
  const result = findings.get(b.dataset.id!)?.some(r => words.every(w => contains(r.words, w)));
  return 40 * titleHits / words.length + (entry.includes(phrase) ? 30 : inEntry ? 20 : 0) + (result ? 15 : 0);
}
async function prepare() {
  if (!allText.checked || bodies || loading) return;
  loading = true;
  status.value = section.dataset.loading!;
  try {
    const res = await fetch('/research/text.json');
    if (!res.ok) throw Error();
    bodies = await res.json();
    status.value = '';
  } catch {
    status.value = section.dataset.error!;
    allText.checked = false;
  } finally {
    loading = false;
  }
}
function render(animate = true, bookId?: string) {
  const prior = new Map<HTMLElement, DOMRect>();
  if (animate && !reduced.matches)
    for (const b of volumes) if (!b.hidden) prior.set(b, b.getBoundingClientRect());
  const list = view === 'list';
  if (section.dataset.form !== form) {
    section.dataset.form = form;
    shelfSize = shelfPageSize();
  }
  const size = pageSize();
  const concepts = new Set<string>();
  const query = researchQuery(resolveName(search.value), concepts);
  const phrase = normal(query);
  const words = queryTerms(query);
  for (const link of destinations) {
    link.a.hidden = !phrase || !(link.words.includes(phrase) ||
      (words.length > 1 && words.every(q => contains(link.words, q))));
  }
  links.hidden = destinations.every(link => link.a.hidden);
  if (words.length && !resultRequest) prepareFindings().then(() => render(false, opened?.dataset.id));
  const filters = choices.filter((s) => s.value && s.dataset.param !== 'sort');
  const eligible = volumes.filter((b) => {
    if (form !== 'all' && form !== b.dataset.form) return false;
    return filters.every(s => b.dataset[s.dataset.param!]!.split('|').includes(s.value));
  });
  matches = eligible.filter(b =>
    words.every(q =>
      contains(corpus.get(b)!, q) ||
      findings.get(b.dataset.id!)?.some((r) => contains(r.words, q)) ||
      (allText.checked && contains(bodies?.[b.dataset.id!] ?? '', q)),
    ),
  );
  const initial = sortChoice.options[0];
  initial.textContent = words.length ? initial.dataset.relevance! : initial.dataset.newest!;
  sortChoice.options[1].hidden = !words.length;
  if (!words.length && sortChoice.value === 'desc') sortChoice.value = '';
  syncChoice(sortChoice);
  const sort = sortChoice.value;
  if (sort === 'az')
    matches.sort((a, b) => a.dataset.title!.localeCompare(b.dataset.title!, document.documentElement.lang));
  else if (sort === 'asc') matches.reverse();
  else if (!sort && words.length) {
    const scores = new Map(matches.map((b) => [b, rank(b, phrase, words)]));
    matches.sort((a, b) => scores.get(b)! - scores.get(a)!);
  }
  if (bookId) {
    const i = matches.findIndex((b) => b.dataset.id === bookId);
    if (i >= 0) page = Math.floor(i / size) + 1;
  }
  const pages = Math.ceil(matches.length / size);
  page = Math.min(Math.max(1, pages), Math.max(1, page));
  const showing = new Set(matches.slice((page - 1) * size, page * size));
  if (opened && (!showing.has(opened) || list)) close();
  const order = matches.map((b) => b.dataset.id).join(',');
  if (order !== lastOrder) {
    shelf.append(...matches);
    catalogue.append(...matches.map((b) => rows.get(b.dataset.id!)!));
    lastOrder = order;
  }
  catalogue.hidden = !list;
  shelf.hidden = list;
  section.classList.add('ready');
  views.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
  for (const b of volumes) {
    const row = rows.get(b.dataset.id!)!;
    b.hidden = list || !showing.has(b);
    row.hidden = !list || !showing.has(b);
    if (b.dataset.form === 'monograph' && showing.has(b)) matchEdition(b, row, phrase, list);
    const hits =
      words.length && showing.has(b)
        ? findings.get(b.dataset.id!)?.filter((r) => words.every((q) => contains(r.words, q))) ?? []
        : [];
    const hit = hits.length === 1 ? hits[0] : undefined;
    const details = b.querySelector<HTMLAnchorElement>('.ab-details')!;
    const hash = hit ? '#result-' + hit.id : '';
    if (details.hash !== hash) details.hash = hash;
    row.querySelector('.finding-list')?.remove();
    if (list && hits.length) showFindings(row, hits);
    if (!row.hidden) {
      const a = row.querySelector('h2 a')!;
      const title = b.dataset.title!;
      if (a.textContent !== title || a.children.length) a.textContent = title;
      const found = words.find((q) => title.toLowerCase().includes(q));
      if (found) {
        const start = title.toLowerCase().indexOf(found);
        const mark = document.createElement('mark');
        mark.textContent = title.slice(start, start + found.length);
        a.replaceChildren(title.slice(0, start), mark, title.slice(start + found.length));
      }
    }
  }
  forms.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.form === form)));
  reset.hidden = !filters.length && form === 'all' && !sort && !allText.checked;
  paging.hidden = pages < 2;
  paging.querySelector('span')!.textContent = page + ' / ' + pages;
  paging
    .querySelectorAll('button')
    .forEach((b) => (b.disabled = b.dataset.page === '1' ? page === pages : page === 1));
  none.hidden = matches.length !== 0 || (!links.hidden && !filters.length && form === 'all');
  if (!none.hidden) suggest(eligible, words, concepts);
  mark();
  if (animate && !reduced.matches) {
    const items = Array.from(showing, (b) => (list ? rows.get(b.dataset.id!)! : b));
    const rects = items.map((b) => b.getBoundingClientRect());
    items.forEach((el, i) => {
      const pos = prior.get(el),
        rect = rects[i];
      el.getAnimations().forEach((a) => a.cancel());
      if (!pos || pos.x !== rect.x || pos.y !== rect.y)
        el.animate(
          [
            {
              transform:
                'translate(' + (pos ? pos.x - rect.x : 0) + 'px,' + (pos ? pos.y - rect.y : 10) + 'px)',
              opacity: pos ? 1 : 0,
            },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 360, easing: 'cubic-bezier(.2,.72,.18,1)' },
        );
    });
  }
  if (allText.checked && !bodies && !loading) {
    prepare().then(() => {
      render(false, opened?.dataset.id);
      syncURL();
    });
  }
}
function syncURL() {
  const target = new URL(location.href);
  const set = (k: string, v?: string) => (v ? target.searchParams.set(k, v) : target.searchParams.delete(k));
  set('form', form === 'all' ? '' : form);
  set('q', search.value.trim());
  set('book', opened?.dataset.id);
  set('view', view === 'list' ? 'list' : undefined);
  set('page', page > 1 ? String(page) : undefined);
  set('full', allText.checked ? '1' : undefined);
  choices.forEach((s) => set(s.dataset.param!, s.value));
  if (target.href !== location.href) history.replaceState(history.state, '', target);
  target.searchParams.delete('theme');
  languageLinks.forEach((l) => (l.search = target.search));
}
async function restore() {
  const args = new URLSearchParams(location.search);
  form = forms.find((b) => b.dataset.form === args.get('form'))?.dataset.form || 'all';
  search.value = args.get('q') || '';
  for (const s of choices) {
    s.value = args.get(s.dataset.param!) || '';
    if (s.selectedIndex < 0) s.selectedIndex = 0;
    syncChoice(s);
  }
  allText.checked = args.get('full') === '1';
  view = args.get('view') || '';
  if (!view && !args.has('book'))
    try {
      view = localStorage.getItem('astrmira-view') || '';
    } catch {}
  if (view !== 'list' || args.has('book')) view = 'shelf';
  page = Math.floor(Number(args.get('page'))) || 1;
  const id = args.get('book') || '';
  // A full-text match may be missing from the title and abstract. Don't
  // discard the selected volume or its page before the text is available.
  if (search.value.trim()) {
    const originalURL = location.href;
    shelf.hidden = true;
    await Promise.all([prepareFindings(), prepare()]);
    if (location.href !== originalURL) return;
  }
  render(false, id);
  const b = volumes.find((b) => !b.hidden && b.dataset.id === id);
  if (b !== opened) {
    close();
    if (b?.querySelector('.ab-book')) {
      b.classList.add('restoring');
      setBook(b, true);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          b.classList.remove('restoring');
          if (opened === b) revealPage(b, false);
        }),
      );
    }
  }
  syncURL();
}
function update() {
  page = 1;
  render();
  syncURL();
}
forms.forEach((b) =>
  b.addEventListener('click', () => {
    form = b.dataset.form!;
    update();
  }),
);
for (const select of choices) {
  select.addEventListener('change', () => {
    syncChoice(select);
    update();
  });
}
search.addEventListener('input', (event) => {
  if (!(event as InputEvent).isComposing) update();
});
search.addEventListener('compositionend', update);
allText.addEventListener('change', update);
views.forEach((b) =>
  b.addEventListener('click', () => {
    const first = opened || matches[(page - 1) * pageSize()];
    view = b.dataset.view!;
    try {
      localStorage.setItem('astrmira-view', view);
    } catch {}
    render(true, first?.dataset.id);
    syncURL();
  }),
);
paging.querySelectorAll('button').forEach((b) =>
  b.addEventListener('click', () => {
    page += Number(b.dataset.page);
    render();
    syncURL();
    section.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
  }),
);
for (const button of [reset, none.querySelector('button')!])
  button.addEventListener('click', () => {
    form = 'all';
    search.value = '';
    for (const s of choices) {
      s.value = '';
      syncChoice(s);
    }
    allText.checked = false;
    status.value = '';
    update();
    search.focus();
  });
// Keep the open volume, or the first result, on the current page across layouts.
new ResizeObserver(() => {
  const size = shelfPageSize();
  if (size === shelfSize) return;
  const first = opened || matches[(page - 1) * shelfSize];
  shelfSize = size;
  if (view !== 'shelf' || !section.classList.contains('ready')) return;
  render(false, first?.dataset.id);
  syncURL();
  if (opened) revealPage(opened, false);
}).observe(section);
window.addEventListener('pageshow', (e) => {
  if (e.persisted) restore();
});
restore();
