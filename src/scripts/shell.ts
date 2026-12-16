import { indicator } from './indicator';

const masthead = document.querySelector<HTMLElement>('#masthead')!;
const navigation = document.querySelector<HTMLElement>('#navigation')!;
indicator(navigation, 'a[aria-current]');
const menu = document.querySelector<HTMLButtonElement>('#menu')!;
function expand(open: boolean) {
  masthead.classList.toggle('opened', open);
  menu.setAttribute('aria-expanded', String(open));
  if (open) masthead.querySelector<HTMLAnchorElement>('nav a')?.focus({ preventScroll: true });
}
menu.addEventListener('click', () => expand(!masthead.classList.contains('opened')));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && masthead.classList.contains('opened')) {
    expand(false);
    menu.focus();
  }
});
document.addEventListener('click', (event) => {
  if (event.target instanceof Node && !masthead.contains(event.target)) expand(false);
});
masthead.addEventListener('focusout', (event) => {
  if (event.relatedTarget instanceof Node && !masthead.contains(event.relatedTarget)) expand(false);
});
matchMedia('(max-width: 760px)').addEventListener('change', () => expand(false));
window.addEventListener('pageshow', () => expand(false));

const picker = document.querySelector<HTMLDetailsElement>('.language-picker')!;
picker.addEventListener('toggle', () => {
  if (picker.open) expand(false);
});
document.addEventListener('click', (event) => {
  if (event.target instanceof Node && !picker.contains(event.target)) picker.open = false;
});
picker.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    picker.open = false;
    picker.querySelector('summary')!.focus();
  }
});
picker.addEventListener('focusout', (event) => {
  if (event.relatedTarget instanceof Node && !picker.contains(event.relatedTarget)) picker.open = false;
});
window.addEventListener('pageshow', () => {
  picker.open = false;
});

// Keep the cover art still until the reader points to a particular work.
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
for (const row of document.querySelectorAll<HTMLElement>('.paper-row,.ab-volume')) {
  const img = row.querySelector<HTMLImageElement>('.mini img, .ab-front img')!;
  const still = img.src;
  const playing = still.endsWith('#cover')
    ? still.slice(0, -6) + '?hover#preview'
    : still + '?motion#play';
  function start() {
    if (motion.matches && !row.classList.contains('is-open')) img.src = playing;
  }
  function stop() {
    if (img.src !== still) img.src = still;
  }
  row.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') start();
  });
  row.addEventListener('pointerleave', stop);
  row.addEventListener('focusin', (event) => {
    if ((event.target as HTMLElement).matches(':focus-visible')) start();
  });
  row.addEventListener('focusout', stop);
  row.querySelector('.ab-book')?.addEventListener('click', stop);
  motion.addEventListener('change', stop);
}

// Only animate below-the-fold sections on first entry. Leave the content
// visible in the document even if a browser cannot run the observer.
if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motion.matches || entry.boundingClientRect.top < 0) continue;
      entry.target.animate(
        [
          { opacity: 0, translate: '0 12px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 520, easing: 'cubic-bezier(.2,.72,.18,1)' },
      );
    }
  });
  document
    .querySelectorAll('.highlights,.company,.chapter,.next,.profile-research,.stationery')
    .forEach((item) => {
      if (item.getBoundingClientRect().top >= innerHeight) observer.observe(item);
    });
}

// On a direct visit the article's parent link stays a plain library URL.
const returnLink = document.querySelector<HTMLAnchorElement>('[data-page="research"] .detail > .return');
if (returnLink && document.referrer) {
  const from = new URL(document.referrer);
  if (from.origin === location.origin && from.pathname === returnLink.pathname) {
    const target = new URL(returnLink.href);
    for (const key of ['q','field','book','topic','author','month','sort','full','view','page']) {
      const value = from.searchParams.get(key);
      if (value) target.searchParams.set(key, value);
    }
    returnLink.href = target.href;
    returnLink.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
      const nav = window.navigation;
      if (nav?.currentEntry && nav.entries()[nav.currentEntry.index - 1]?.url === from.href) {
        event.preventDefault();
        history.back();
      }
    });
  }
}
