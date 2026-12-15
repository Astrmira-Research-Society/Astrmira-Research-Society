// Use one underline per group so it follows a selection even when labels wrap or change width.
export function indicator(group: HTMLElement, current: string) {
  const line = group.querySelector<HTMLElement>('.section-line')!;
  const selected = () => group.querySelector<HTMLElement>(current);
  let hover: HTMLElement | null = null;
  function position(animate = true) {
    const target = hover || selected();
    const available = !!target?.offsetWidth;
    group.classList.toggle('has-indicator', available);
    if (!available) return;
    if (!animate) line.style.transition = 'none';
    line.style.width = target!.offsetWidth + 'px';
    line.style.transform =
      'translate(' + target!.offsetLeft + 'px, ' + (target!.offsetTop + target!.offsetHeight) + 'px)';
    if (!animate) requestAnimationFrame(() => line.style.removeProperty('transition'));
  }
  group.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return;
    const item = (event.target as Element).closest<HTMLElement>('a,button');
    if (item) {
      hover = item;
      position();
    }
  });
  function reset() {
    hover = null;
    position();
  }
  group.addEventListener('pointerleave', reset);
  group.addEventListener('focusout', reset);
  group.addEventListener('focusin', (event) => {
    const el = event.target as HTMLElement;
    if (el.matches(':focus-visible')) {
      hover = el;
      position();
    }
  });
  new ResizeObserver(() => position(false)).observe(group);
  document.fonts.ready.then(() => position(false));
  window.addEventListener('pageshow', reset);
  position(false);
  return reset;
}
