import { indicator } from './indicator';

const section = document.querySelector<HTMLElement>('.library')!;
const search = section.querySelector<HTMLInputElement>('#search')!;
const fields = Array.from(section.querySelectorAll<HTMLButtonElement>('.filters button'));
const volumes = Array.from(section.querySelectorAll<HTMLElement>('.ab-volume'));
const counter = section.querySelector<HTMLElement>('.result-count')!;
const none = section.querySelector<HTMLElement>('.empty')!;
const counts: string[] = JSON.parse(counter.dataset.counts!);
const languageLinks = document.querySelectorAll<HTMLAnchorElement>('a[data-language]');
let field = 'all';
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
for (const book of volumes) {
  book.querySelector('.ab-book')!.addEventListener('click', () => {
    const same = book === opened;
    close();
    if (!same) setBook(book, true);
    syncURL();
  });
}
document.addEventListener('keydown', (event) => {
  const target = event.target;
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

function filter(animate = true) {
  const q = search.value.trim().toLowerCase();
  const moving = animate && !reduced.matches;
  const before = new Map<HTMLElement, DOMRect>();
  if (moving) {
    for (const book of volumes) if (!book.hidden) before.set(book, book.getBoundingClientRect());
  }
  let count = 0;
  for (const book of volumes) {
    const visible = (field === 'all' || book.dataset.field === field) && book.dataset.words!.includes(q);
    if (!visible && opened === book) close();
    book.hidden = !visible;
    if (visible) count++;
  }
  fields.forEach((button) =>
    button.setAttribute('aria-pressed', String(button.dataset.field === field)),
  );
  if (counter.textContent !== counts[count]) {
    counter.textContent = counts[count];
    if (moving)
      counter.animate(
        [
          { opacity: 0.35, translate: '0 3px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 220 },
      );
  }
  none.hidden = count !== 0;
  mark();
  if (moving) {
    // Measure the old visual positions before cancelling unfinished moves.
    // Keep the cover hinge and hover effects on the inner block independent.
    volumes.forEach((book) => book.getAnimations().forEach((a) => a.cancel()));
    const visible = volumes.filter((book) => !book.hidden);
    const rects = visible.map((book) => book.getBoundingClientRect());
    visible.forEach((book, index) => {
      const prior = before.get(book),
        rect = rects[index];
      const dx = prior ? prior.left - rect.left : 0,
        dy = prior ? prior.top - rect.top : 10;
      if (prior && !dx && !dy) return;
      book.animate(
        [
          { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: prior ? 1 : 0 },
          { transform: 'translate(0,0)', opacity: 1 },
        ],
        { duration: prior ? 420 : 315, easing: 'cubic-bezier(.2,.72,.18,1)' },
      );
    });
  }
}

function syncURL() {
  const page = new URL(location.href);
  if (field === 'all') page.searchParams.delete('field');
  else page.searchParams.set('field', field);
  if (search.value.trim()) page.searchParams.set('q', search.value.trim());
  else page.searchParams.delete('q');
  if (opened) page.searchParams.set('book', opened.dataset.id!);
  else page.searchParams.delete('book');
  if (page.href !== location.href) history.replaceState(history.state, '', page);
  page.searchParams.delete('theme');
  languageLinks.forEach((link) => {
    link.search = page.search;
  });
}
function restore() {
  const params = new URLSearchParams(location.search);
  field = fields.find((b) => b.dataset.field === params.get('field'))?.dataset.field || 'all';
  search.value = params.get('q') || '';
  filter(false);
  const book = volumes.find((item) => !item.hidden && item.dataset.id === params.get('book'));
  if (book !== opened) {
    close();
    if (book) {
      book.classList.add('restoring');
      setBook(book, true);
      requestAnimationFrame(() => requestAnimationFrame(() => book.classList.remove('restoring')));
    }
  }
  syncURL();
  if (book)
    requestAnimationFrame(() => {
      if (opened !== book) return;
      const rect = book.getBoundingClientRect();
      if (rect.top >= innerHeight || rect.bottom <= 0) book.scrollIntoView({ block: 'center' });
    });
}
function update() {
  filter();
  syncURL();
}
fields.forEach((button) =>
  button.addEventListener('click', () => {
    field = button.dataset.field!;
    update();
  }),
);
search.addEventListener('input', update);
none.querySelector('button')!.addEventListener('click', () => {
  search.value = '';
  field = 'all';
  update();
  search.focus();
});
window.addEventListener('pageshow', restore);
restore();
