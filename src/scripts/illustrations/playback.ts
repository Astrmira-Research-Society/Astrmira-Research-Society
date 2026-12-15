// Each illustration owns one clock. Time only advances while it can be seen.
export function playback(canvas: HTMLCanvasElement, draw: (t: number, dark: boolean) => void) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let frame = 0;
  let elapsed = 0;
  let last = 0;
  function paint(now: number) {
    if (last) elapsed += (now - last) / 1000;
    last = now;
    draw(elapsed, document.documentElement.dataset.theme === 'dark');
    frame = requestAnimationFrame(paint);
  }
  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    const running = visible && !document.hidden && !reduced.matches;
    canvas.parentElement!.classList.toggle('playing', running);
    if (running) frame = requestAnimationFrame(paint);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pageshow', update);
  reduced.addEventListener('change', update);
}

export function onMotionAllowed(init: () => void) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches) init();
  else reduced.addEventListener('change', init, { once: true });
}
