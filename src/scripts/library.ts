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
  });
}
section.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') close();
});

function filter() {
  const q = search.value.trim().toLowerCase();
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
  counter.textContent = counts[count];
  none.hidden = count !== 0;

  const page = new URL(location.href);
  if (field === 'all') page.searchParams.delete('field');
  else page.searchParams.set('field', field);
  if (q) page.searchParams.set('q', search.value.trim());
  else page.searchParams.delete('q');
  if (page.href !== location.href) history.replaceState(history.state, '', page);
  page.searchParams.delete('theme');
  languageLinks.forEach(link => { link.search = page.search; });
}
function restore() {
  const params = new URLSearchParams(location.search);
  field = fields.find((b) => b.dataset.field === params.get('field'))?.dataset.field || 'all';
  search.value = params.get('q') || '';
  filter();
}
fields.forEach((button) =>
  button.addEventListener('click', () => {
    field = button.dataset.field!;
    filter();
  }),
);
search.addEventListener('input', filter);
none.querySelector('button')!.addEventListener('click', () => {
  search.value = '';
  field = 'all';
  filter();
  search.focus();
});
window.addEventListener('pageshow', restore);
restore();
