const root = document.documentElement;
const button = document.querySelector<HTMLButtonElement>('#theme')!;
const system = matchMedia('(prefers-color-scheme: dark)');
let explicit = new URLSearchParams(location.search).has('theme');
try {
  explicit ||= !!localStorage.getItem('astrmira-theme');
} catch {}

function applyTheme(dark: boolean) {
  root.dataset.theme = dark ? 'dark' : 'light';
  const label =
    root.lang === 'en'
      ? dark
        ? 'Switch to light mode'
        : 'Switch to dark mode'
      : dark
        ? '切换到浅色模式'
        : '切换到暗色模式';
  button.title = label;
  button.setAttribute('aria-label', label);
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = dark
    ? '#0c131d'
    : '#fcfcfb';
}
applyTheme(root.dataset.theme === 'dark');
button.addEventListener('click', () => {
  explicit = true;
  applyTheme(root.dataset.theme !== 'dark');
  const theme = root.dataset.theme!;
  try {
    localStorage.setItem('astrmira-theme', theme);
  } catch {}
  const current = new URL(location.href);
  if (current.searchParams.has('theme')) {
    current.searchParams.set('theme', theme);
    history.replaceState(history.state, '', current);
  }
});
system.addEventListener('change', () => {
  if (!explicit) applyTheme(system.matches);
});

const masthead = document.querySelector<HTMLElement>('#masthead')!;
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
