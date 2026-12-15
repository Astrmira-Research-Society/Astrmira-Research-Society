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
window.addEventListener('pageshow', () => { picker.open = false; });
