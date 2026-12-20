import { annotate } from './annotations';
import { clamp, lerp, rotate, samples as S, sculpt, TAU, type Band, type Mesh, type Vec } from './forms';
import { project, renderer, type Frame } from './renderer';

const { sin, min, max, abs, PI } = Math;
const smooth = (t: number) => t * t * (3 - 2 * t);
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
type Drag = { pointer: number; x: number; y: number; time: number; moved: boolean };

export function createScene(
  stage: HTMLElement,
  total: number,
  open: (index: number) => void,
  mark: (index: number) => void,
) {
  const space = stage.querySelector<HTMLElement>('.sky-space')!;
  const overlay = space.querySelector<HTMLCanvasElement>('.sky-annotation')!;
  const pen = overlay.getContext('2d')!;
  const caption = stage.querySelector<HTMLElement>('.sky-caption')!;
  const pause = stage.querySelector<HTMLButtonElement>('.sky-pause')!;
  const zoomOut = stage.querySelector<HTMLButtonElement>('[data-zoom="out"]')!;
  const zoomIn = stage.querySelector<HTMLButtonElement>('[data-zoom="in"]')!;
  const count = Math.max(120, total);
  const frame: Frame = {
    width: 0,
    height: 0,
    dpi: 1,
    unit: 0,
    time: 0,
    amount: 1,
    matrix: [],
    night: false,
    from: new Float32Array(count * S * 3),
    to: new Float32Array(0),
    lift: new Float32Array(count * S),
    selection: [0, 0, -1, 0],
  };
  let mesh: Mesh;
  let visible = true,
    paused = reduced.matches,
    raf = 0,
    prev = 0;
  const engine = renderer(space.querySelector('canvas')!, count, frame, request);
  let progress = 1,
    travel = 0,
    startScale = 0,
    phase = 0;
  let start: Vec = [0, 0, 0],
    pose: Vec = [0, 0, 0];
  let pitch = 0,
    yaw = 0,
    vx = 0,
    vy = 0,
    scale = 1,
    targetScale = 1,
    centering = false;
  let drag: Drag | null = null,
    cursor: [number, number] | null = null,
    move: Animation | undefined;
  let active = -1,
    focused = -1,
    strength = 0;
  let returning = -1;
  let guide:
    { first: number; last: number; row: number; initial: number; title: string; label: string } | undefined;

  function highlight(index: number, row?: number) {
    if (!mesh || drag || progress < 0.85 || !mesh.ranges[index]) return;
    returning = -1;
    const { first, last } = mesh.ranges[index];
    const line = row ?? Math.floor((first + last) / 2);
    if (index !== active) {
      strength = reduced.matches ? 1 : 0.12;
      mark(index);
    }
    active = index;
    focused = line;
    const text = row === undefined ? '' : mesh.bands[index].label;
    if (caption.textContent !== text) caption.textContent = text;
    request();
  }
  function clear() {
    cursor = null;
    if (active < 0) return;
    active = -1;
    mark(-1);
    caption.textContent = '';
    if (reduced.matches) strength = 0;
    request();
  }
  function resize() {
    const w = space.clientWidth,
      h = space.clientHeight;
    if (!w || !h) return;
    const dpi = clamp(window.devicePixelRatio, 1.25, 2.1);
    if (frame.width === w && frame.height === h && frame.dpi === dpi) return;
    frame.width = w;
    frame.height = h;
    frame.dpi = dpi;
    for (const canvas of space.querySelectorAll('canvas')) {
      canvas.width = Math.round(w * dpi);
      canvas.height = Math.round(h * dpi);
    }
    if (mesh) paint();
  }
  function zoom(value: number) {
    targetScale = clamp(value, 0.7, 1.6);
    zoomIn.disabled = targetScale >= 1.6;
    zoomOut.disabled = targetScale <= 0.7;
    request();
  }
  // Snapshot both the in-between surface and camera, including the small
  // depth lift in the vertex shader. A second click never finishes the first.
  function change(code: string, bands: Band[], step: number, index: number, layout: () => void) {
    const before = space.getBoundingClientRect();
    const previous = mesh;
    const range = step >= 0 ? previous?.ranges[index] : undefined;
    returning = step < 0 && !reduced.matches ? index : -1;
    guide = undefined;
    if (range) {
      const lit = index === active && focused >= 0;
      const row = lit ? focused : Math.floor((range.first + range.last) / 2);
      guide = {
        ...range,
        row,
        initial: lit ? strength : 0,
        title: previous.rows[row].title,
        label: previous.bands[index].label,
      };
    }
    const r = frame.amount;
    const { from, to, lift } = frame;
    if (previous) {
      if (r === 1) from.set(to);
      else
        for (let i = 0; i < lift.length; i++) {
          const k = i * 3;
          from[k] = lerp(from[k], to[k], r);
          from[k + 1] = lerp(from[k + 1], to[k + 1], r);
          from[k + 2] = lerp(from[k + 2], to[k + 2], r) + lift[i] * r * (1 - r);
        }
    }
    clear();
    mark(-1);
    focused = -1;
    strength = 0;
    drag = null;
    space.classList.remove('moving');
    startScale = frame.unit;
    start = pose.map((angle) => angle - TAU * Math.round(angle / TAU)) as Vec;
    pitch = yaw = vx = vy = 0;
    centering = false;
    scale = 1;
    zoom(1);
    mesh = sculpt(code, bands, count);
    frame.to = mesh.xyz;
    if (!previous) frame.from.set(mesh.xyz);
    engine.set();
    progress = previous ? 0 : 1;
    prev = 0;
    travel = reduced.matches ? 0 : (previous?.code === code ? 0.36 : 1) * (step < 0 ? -1 : 1);
    move?.cancel();
    layout();
    const after = space.getBoundingClientRect();
    if (previous && !reduced.matches) {
      const dx = before.left + before.width * 0.5 - after.left - after.width * 0.5;
      const dy = before.top + before.height * 0.489 - after.top - after.height * 0.489;
      if (Math.hypot(dx, dy) > 0.5)
        move = space.animate(
          [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }],
          { duration: 1100, easing: 'cubic-bezier(.35,0,.16,1)' },
        );
    }
    if (frame.width !== space.clientWidth || frame.height !== space.clientHeight) resize();
    else paint();
    request();
  }
  function paint() {
    const lead = guide && !reduced.matches ? 0.055 : 0;
    const r = (frame.amount = smooth(clamp((progress - lead) / (1 - lead))));
    const arc = sin(PI * r) * travel,
      a = 1 - r;
    pose = [
      pitch + start[0] * a + 0.43 * arc + r * 0.107 * sin(frame.time * 0.237),
      yaw + start[1] * a + 1.05 * arc + r * 0.156 * sin(frame.time * 0.157),
      start[2] * a + r * 0.054 * sin(frame.time * 0.16) + arc * 0.29,
    ];
    const m = (frame.matrix = [
      ...rotate([1, 0, 0], ...pose),
      ...rotate([0, 1, 0], ...pose),
      ...rotate([0, 0, 1], ...pose),
    ]);
    const { width, height, to } = frame;
    let unit = min(width * 0.5, height * 0.512) * (1 + 0.14 * arc);
    if (r > 0.92) {
      let mx = 0,
        my = 0;
      for (let i = 0; i < to.length; i += 51) {
        const x = to[i],
          y = to[i + 1],
          z = to[i + 2],
          f = 1 / (1 - 0.189 * (m[2] * x + m[5] * y + m[8] * z));
        mx = max(mx, abs(m[0] * x + m[3] * y + m[6] * z) * f);
        my = max(my, abs(m[1] * x + m[4] * y + m[7] * z) * f);
      }
      unit = lerp(
        unit,
        min(unit, (0.471 * width) / mx, (0.458 * height) / my),
        smooth(clamp((r - 0.92) / 0.08)),
      );
    }
    frame.unit = lerp(startScale, unit * scale, smooth(clamp(progress / 0.38)));
    const handoff = progress < 0.83 ? guide : undefined;
    const amount = handoff
      ? lerp(handoff.initial, 1, smooth(clamp(progress / 0.16))) *
        (1 - smooth(clamp((progress - 0.24) / 0.59)))
      : strength;
    const row = handoff?.row ?? focused;
    const group = mesh.rows[row]?.group;
    const range = handoff ?? mesh.ranges[group];
    frame.selection =
      range && amount
        ? [range.first / count, range.last / count, (row + 0.5) / count, amount]
        : [0, 0, -1, 0];
    engine.draw();
    annotate(
      pen,
      frame,
      mesh,
      phase,
      progress,
      active,
      row,
      handoff?.title ?? mesh.rows[row]?.title ?? '',
      handoff?.label ?? mesh.bands[group]?.label ?? '',
      handoff ? handoff.initial * (1 - smooth(clamp(progress / 0.14))) : mesh.code === 'paper' ? 0 : 1,
    );
  }
  function find(x: number, y: number) {
    if (progress < 0.85 || !frame.matrix.length || mesh.code.startsWith('solo/')) return -1;
    let best = Infinity,
      which = -1;
    for (let n = 0; n < count * S; n += 6) {
      const [px, py, z] = project(frame, n),
        i = Math.floor(n / S);
      const score = (px - x) ** 2 + (py - y) ** 2 + max(0, 1 - z) * 19 - (i === focused ? 35 : 0);
      if (score < best) {
        best = score;
        which = i;
      }
    }
    return best < clamp(frame.width * 0.028, 16, 26) ** 2 ? which : -1;
  }
  function tick(t: number) {
    raf = 0;
    const dt = prev ? clamp(t - prev, 0, 82) : 16;
    if (!visible || document.hidden || !mesh || !frame.width) {
      prev = 0;
      return;
    }
    // Slow ambient drift needs fewer draws on high refresh rate monitors.
    // Input, inertia and changes of view stay on the display clock.
    if (
      !paused &&
      !cursor &&
      !drag &&
      !centering &&
      !vx &&
      !vy &&
      active < 0 &&
      !strength &&
      progress === 1 &&
      targetScale === scale &&
      prev &&
      dt < 1000 / 30 - 1
    ) {
      request();
      return;
    }
    prev = t;
    if (cursor) {
      const row = find(...cursor);
      cursor = null;
      if (row < 0) clear();
      else highlight(mesh.rows[row].group, row);
    }
    strength = clamp(strength + (active >= 0 ? dt / 190 : -dt / 210));
    if (!strength && active < 0) focused = -1;
    if (!paused && !drag) {
      phase += dt * 0.001;
      if (active < 0) frame.time += dt * 0.001;
    }
    if (!drag && (vx || vy)) {
      const decay = Math.exp(-dt / 205);
      yaw += vx * 205 * (1 - decay);
      pitch += vy * 205 * (1 - decay);
      vx *= decay;
      vy *= decay;
      if (abs(vx) + abs(vy) < 0.000014) vx = vy = 0;
    }
    if (centering) {
      const decay = Math.exp(-dt / 120);
      pitch *= decay;
      yaw *= decay;
      if (abs(pitch) + abs(yaw) < 0.001) {
        pitch = yaw = 0;
        centering = false;
      }
    }
    scale = lerp(scale, targetScale, reduced.matches ? 1 : 1 - Math.exp(-dt / 90));
    if (abs(scale - targetScale) < 0.001) scale = targetScale;
    progress = min(1, progress + dt / (reduced.matches ? 320 : 1540));
    // On the way back, let the old selection emerge in the larger surface.
    if (returning >= 0 && progress > 0.55) {
      const { first, last } = mesh.ranges[returning];
      if (focused < 0) mark(returning);
      focused = Math.floor((first + last) / 2);
      strength = 0.73 * smooth(clamp((progress - 0.55) / 0.35));
      if (progress === 1) {
        returning = -1;
        mark(-1);
      }
    }
    if (progress === 1) guide = undefined;
    paint();
    if (
      (!paused && !drag) ||
      centering ||
      vx ||
      vy ||
      scale !== targetScale ||
      progress < 1 ||
      strength !== (active >= 0 ? 1 : 0)
    )
      request();
    else prev = 0;
  }
  function request() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick);
  }
  function pointer(e: PointerEvent): [number, number] {
    const box = space.getBoundingClientRect();
    return [e.clientX - box.x, e.clientY - box.y];
  }
  space.addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary) return;
    space.setPointerCapture(e.pointerId);
    drag = { pointer: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, moved: false };
    vx = vy = 0;
    cursor = null;
    centering = false;
  });
  space.addEventListener('pointermove', (e) => {
    if (!e.isPrimary) return;
    if (!drag) {
      if (e.pointerType === 'mouse') {
        cursor = pointer(e);
        request();
      }
      return;
    }
    if (e.pointerId !== drag.pointer) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(x, y) < (e.pointerType === 'touch' ? 8 : 4)) return;
    drag.moved = true;
    if (returning >= 0) {
      returning = -1;
      mark(-1);
    }
    space.classList.add('moving');
    clear();
    const k = 1.65 / max(1, frame.unit),
      dt = clamp(e.timeStamp - drag.time, 8, 60);
    yaw += x * k;
    pitch += y * k;
    vx = clamp(lerp(vx, (x * k) / dt, 0.58), -0.006, 0.006);
    vy = clamp(lerp(vy, (y * k) / dt, 0.58), -0.006, 0.006);
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.time = e.timeStamp;
    request();
  });
  function release(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.pointer) return;
    const d = drag;
    drag = null;
    space.classList.remove('moving');
    if (reduced.matches || paused || e.type !== 'pointerup' || e.timeStamp - d.time > 95) vx = vy = 0;
    request();
    if (d.moved || e.type !== 'pointerup') return;
    const row = find(...pointer(e));
    if (row >= 0) open(mesh.rows[row].group);
  }
  space.addEventListener('pointerleave', () => {
    if (!drag) clear();
  });
  space.addEventListener('pointerup', release);
  space.addEventListener('pointercancel', release);
  space.addEventListener('lostpointercapture', release);
  function syncPause() {
    const label = paused ? pause.dataset.play! : pause.dataset.pause!;
    pause.setAttribute('aria-label', label);
    pause.title = label;
    pause.classList.toggle('paused', paused);
    if (paused) vx = vy = 0;
    request();
  }
  pause.onclick = () => {
    paused = !paused;
    syncPause();
  };
  zoomOut.onclick = () => zoom(targetScale - 0.15);
  zoomIn.onclick = () => zoom(targetScale + 0.15);
  stage.querySelector<HTMLButtonElement>('.sky-reset')!.onclick = () => {
    clear();
    zoom(1);
    vx = vy = 0;
    pitch -= TAU * Math.round(pitch / TAU);
    yaw -= TAU * Math.round(yaw / TAU);
    centering = !reduced.matches;
    if (!centering) pitch = yaw = 0;
  };
  space.addEventListener('keydown', (event) => {
    const { key } = event;
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) return;
    event.preventDefault();
    clear();
    centering = false;
    if (key === 'ArrowLeft' || key === 'ArrowRight') yaw += key === 'ArrowLeft' ? -0.22 : 0.22;
    else pitch += key === 'ArrowUp' ? -0.18 : 0.18;
    request();
  });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    syncPause();
  });
  document.addEventListener('visibilitychange', () => {
    prev = 0;
    request();
  });
  new ResizeObserver(resize).observe(space);
  new IntersectionObserver((entries) => {
    visible = entries.at(-1)!.isIntersecting;
    if (visible) {
      prev = 0;
      request();
    }
  }).observe(stage);
  syncPause();
  return {
    change,
    highlight,
    clear,
    theme(night: boolean) {
      frame.night = night;
      if (mesh && visible) paint();
    },
  };
}
