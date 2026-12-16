export {};
(() => {
  const root = document.getElementById('ars-reading');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const all = (s) => Array.from(root.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');

  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const mix = (a, b, z) => a + (b - a) * z;
  const ease = (t) => t * t * (3 - 2 * t);
  const angles = Math.PI;
  const paper = $('.ar-paper'),
    brush = paper.getContext('2d');
  const range = $('.ar-range'),
    hand = $('.ar-drag');
  const reverse = $('.ar-reverse');
  const bottom = $('.ar-bottom-def');
  const symBtns = all('.ar-symbol');
  const notes = {
    T: ['Sampling radius', 'The number of steps on either side of the observation at <i>i</i>.'],
    U: ['Backward arm', 'Apply the same map to readings ordered from the center towards the past.'],
    V: ['Forward arm', 'Apply the same map to readings ordered from the center towards the future.'],
    S: ['Half-sum', 'Exchanging the arms leaves their average unchanged.'],
    D: [
      'Half-difference',
      'Exchanging the arms flips the sign of the difference. Its outer product stays the same.',
    ],
    M: [
      'Test matrix',
      'Both second moments are unchanged under reversal, so the matrix keeps the same eigenvalues.',
    ],
  };
  const state = { radius: 11, back: false, term: 'T' };
  let viewRadius = 11,
    turn = 0,
    radStart = 11,
    tgtStart = 0,
    radAt = 0,
    turnAt = 0,
    introAt = null,
    enter = 1,
    emphasis = null;
  const axes = all('.ar-balance .ar-axis i'),
    meters = all('.ar-balance output');
  let cw = 0,
    ch = 0,
    px = 1,
    palette = {},
    animating = false,
    dragging = null;
  const obs = (k) =>
    0.66 * Math.sin(-0.608 * k - 0.12) +
    0.28 * Math.sin(0.282 * k + 2.15) +
    0.18 * Math.sin(1.078 * k - 0.36);
  const regular = () => root.dataset.plate === 'reader';
  function tint() {
    const s = getComputedStyle(root),
      probe = document.createElement('i');
    root.append(probe);
    for (const key of ['l', 'r', 'ink', 'hair', 'mute', 'page', 'lbleed', 'rbleed']) {
      probe.style.background = s.getPropertyValue('--' + key);
      palette[key] = getComputedStyle(probe).backgroundColor;
    }
    probe.remove();
    draw();
  }
  function fit() {
    const rect = paper.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    cw = rect.width;
    ch = rect.height;
    px = Math.max(1.5, window.devicePixelRatio || 1);
    paper.width = Math.round(cw * px);
    paper.height = Math.round(ch * px);
    brush.setTransform(px, 0, 0, px, 0, 0);
    if (introAt === null && !reduce.matches) {
      introAt = performance.now();
      enter = 0;
      run();
    }
    draw();
  }
  const clean = (n) => (Math.abs(n) < 0.005 ? '0.00' : (n > 0 ? '+' : '−') + Math.abs(n).toFixed(2));
  function updateBalance() {
    const k = viewRadius,
      u = obs(-k) - obs(0),
      v = obs(k) - obs(0);
    const vals = [(u + v) / 2, ((u - v) / 2) * Math.cos(turn * angles)];
    vals.forEach((f, i) => {
      const label = clean(f);
      if (meters[i].textContent !== label) meters[i].textContent = label;
      axes[i].style.setProperty('--wide', String(Math.abs(f) * 52));
      axes[i].style.setProperty('--sg', f < 0 ? -1 : 1);
    });
  }
  function draw() {
    if (!cw || !ch || !regular()) return;
    const g = brush,
      w = cw,
      h = ch,
      mid = w / 2;
    const unit = w / 33.8,
      foot = h - 25,
      amp = (foot - 19) * 0.403,
      base = foot * 0.507;
    const co = Math.cos(turn * angles),
      si = Math.sin(turn * angles);
    const atRest = Math.abs(si) < 0.0001;
    const at = state.back ? -1 : 1;
    const edge = unit * viewRadius;
    const startFade = enter < 1 ? ease(enter) : 1;
    const P = palette;
    const projection = (k, a = 0) => {
      const an = k * 0.35;
      const swell = Math.sin(k * 0.468 + 0.35) * 0.45 + 0.55;
      const lateral = (0.36 + 0.8 * swell) * Math.sin(an + 0.56) * 1.38;
      const phase = k + (a * lateral + 0.19 * a * a * Math.sin(k * 0.55)) * (1 + 0.21 * (1 - startFade));
      const disp = (0.3 + 0.12 * Math.cos(0.7 * k)) * Math.cos(an - 0.85) + 0.095 * Math.sin(1.03 * k);
      const v = obs(phase) * (1 - 0.39 * a * a) + disp * a + 0.055 * Math.sin(k * 0.71) * a * a;
      const depth = 3.85 * Math.sin(0.47 * k) + 0.19 * k + a * (2.6 + 1.1 * Math.cos(k * 0.38));
      const projK = k + 0.67 * a * Math.sin(k * 0.38 + 0.2);
      const x = mid + unit * (projK * co + depth * si);
      const y = base - amp * (v + (0.35 * si * k) / 16 + 0.12 * si * Math.sin(0.31 * k) * a);
      return [x, y];
    };
    function line(x, y, xx, yy, color, opacity, width = 0.8, dash = []) {
      g.beginPath();
      g.setLineDash(dash);
      g.moveTo(x, y);
      g.lineTo(xx, yy);
      g.strokeStyle = color;
      g.lineWidth = width;
      g.globalAlpha = opacity;
      g.stroke();
      g.setLineDash([]);
    }
    function dot(x, y, r, fill, o, stroke, width = 1) {
      g.beginPath();
      g.arc(x, y, r, 0, 2 * angles);
      g.globalAlpha = o;
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = width;
        g.stroke();
      }
    }
    g.clearRect(0, 0, w, h);
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const left = mid - edge,
      right = mid + edge;

    const reveal = 1 - Math.pow(1 - enter, 3);
    line(mid - 16 * unit, base, mid + 16 * unit, base, P.mute, 0.21, 0.62, [1, 4]);
    for (let k = -16; k <= 16; k++)
      if (k % 4 === 0 && k !== 0) {
        line(mid + k * unit, 10, mid + k * unit, foot - 6, P.mute, 0.12, 0.65, [1.6, 4.6]);
      }
    const yAt = projection(0)[1];
    line(mid, 5, mid, foot + 3, P.mute, 0.51, 0.76);
    for (let k = -64; k <= 64; k++) {
      let x = mid + (k * unit) / 4;
      if (w < 470 && k % 2) continue;
      const big = !(k % 4);
      line(
        x,
        foot - (big ? 4.4 : 2.4),
        x,
        foot + (big ? 1.6 : 0.5),
        P.mute,
        (big ? 0.58 : 0.3) * clamp((68 - Math.abs(k)) / 12, 0, 1),
        0.77,
      );
    }
    line(mid - 16 * unit, foot, mid + 16 * unit, foot, P.mute, 0.3, 0.68);
    const n = 36;
    const parts = [-1, 1];
    function curve(side, pen, amount, a, stop, thickness, stipple) {
      const upper = 16.6;
      g.beginPath();
      const steps = Math.ceil((upper * unit) / 3.6) + 30;
      for (let i = 0; i <= steps; i++) {
        const k = ((stop * i) / steps) * side;
        const xy = projection(k, a);
        if (!i) g.moveTo(...xy);
        else g.lineTo(...xy);
      }
      g.lineWidth = thickness;
      g.strokeStyle = pen;
      g.globalAlpha = amount;
      g.setLineDash(stipple ? [0.35, 3.45] : []);
      g.stroke();
      g.setLineDash([]);
    }
    for (const side of parts) {
      const active = side < 0 ? P.l : P.r,
        shade = side < 0 ? P.lbleed : P.rbleed;
      const sideSelected = emphasis === 'U' ? side * at < 0 : emphasis === 'V' ? side * at > 0 : false;
      const opp = (emphasis === 'U' || emphasis === 'V') && !sideSelected;
      const hot = opp ? 0.35 : 1;
      g.save();
      if (atRest) {
        const grad = g.createLinearGradient(mid, 0, mid + side * co * 16.75 * unit, 0);
        const q = viewRadius / 16.75;
        grad.addColorStop(0, active);
        grad.addColorStop(Math.max(0, q - 0.17), active);
        grad.addColorStop(Math.min(1, q + 0.15), shade);
        grad.addColorStop(1, shade);
        for (let j = -n / 2; j <= n / 2; j++) {
          if (!j) continue;
          const a = j / (n / 2);
          curve(
            side,
            grad,
            hot * (0.31 - 0.13 * Math.abs(a)) * (0.4 + 0.6 * reveal),
            a,
            16.6,
            0.59 + (j % 5 === 0 ? 0.19 : 0),
            false,
          );
        }
      } else {
        for (let j = -n / 2; j <= n / 2; j += 1) {
          const a = j / (n / 2);
          curve(side, active, hot * (0.29 - 0.13 * Math.abs(a)) * 0.85, a, 16.6, 0.65, false);
        }
      }
      curve(side, shade, 0.5 * hot, 1.16, 16.65, 0.85, true);
      curve(side, shade, 0.5 * hot, -1.16, 16.65, 0.85, true);
      curve(side, active, 0.31 * hot, 0, 16.7, 0.9, false);
      curve(
        side,
        active,
        0.985 * hot,
        0,
        viewRadius * (0.28 + 0.72 * reveal),
        sideSelected ? 2.25 : 1.55,
        false,
      );
      for (let s = 1; s <= 16; s++) {
        let [x, y] = projection(s * side);
        let opacity = clamp(viewRadius - s + 1, 0, 1);
        let light = clamp(1 - Math.abs(s - viewRadius * reveal) / 1.7, 0, 1);
        const sz = (w < 520 ? 1.58 : 1.93) + light * 0.66;
        dot(x, y, sz + 0.52, P.page, (0.18 + 0.8 * opacity) * hot);
        dot(x, y, sz, active, (0.38 + 0.61 * opacity) * hot, null);
      }
      g.restore();
    }
    for (const side of parts) {
      const [x, y] = projection(viewRadius * side),
        r = side < 0 ? P.l : P.r;
      const brightness = 0.87 + 0.13 * Math.cos(2 * angles * turn);
      line(x, Math.min(12, y), x, foot, r, 0.55 * brightness, 0.85, [2, 2]);
      dot(x, y, 7.5 + (dragging !== null ? 3 : 0), null, 0.29 * brightness, r, 1);
      dot(x, y, 4, r, 0.97 * brightness, P.page, 1.6);
      dot(x, foot, 2.2, r, 0.99 * brightness, P.page, 0.65);
      line(mid, foot, x, foot, r, 0.68 * brightness, 0.85);
      const dir = side * co > 0 ? 1 : -1;
      const ux = (mid + x) / 2;
      if (Math.abs(x - mid) > 34) {
        const fs = w < 520 ? 14 : 16;
        const hy = foot - 13;
        g.fillStyle = r;
        g.globalAlpha = 0.96 * clamp((Math.abs(x - mid) - 34) / 16, 0, 1);
        g.font = 'italic ' + fs + 'px "Cambria Math", Georgia, serif';
        g.textAlign = 'center';
        g.textBaseline = 'alphabetic';
        g.fillText(dir < 0 ? 'U' : 'V', ux - 2, hy);
        g.font = 'italic ' + (fs - 4) + 'px "Cambria Math", Georgia, serif';
        g.fillText('i', ux + 5, hy + 3);
      }
    }
    const gl = g.createRadialGradient(mid, yAt, 0, mid, yAt, 21);
    gl.addColorStop(0, P.page);
    gl.addColorStop(1, P.page.replace('rgb(', 'rgba(').replace(')', ',0)'));
    g.globalAlpha = 0.78;
    g.fillStyle = gl;
    g.fillRect(mid - 21, yAt - 21, 42, 42);
    dot(mid, yAt, 8.6, null, 0.4, P.mute, 0.78);
    dot(mid, yAt, 4.2, P.page, 1);
    g.globalAlpha = 1;
    g.fillStyle = P.ink;
    g.beginPath();
    for (let a = 0; a < 8; a++) {
      let angle = (a * angles) / 4,
        rad = a % 2 ? 2.6 : a % 4 ? 11 : 9;
      let xx = mid + Math.cos(angle) * rad,
        yy = yAt + Math.sin(angle) * rad;
      if (!a) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.closePath();
    g.fill();
    dot(mid, yAt, 1.3, P.page, 1);
    if (enter < 1) {
      for (const s of [-1, 1]) {
        const [x, y] = projection(16 * reveal * s);
        dot(x, y, 3.5, P.ink, 1 - enter);
      }
    }
    g.globalCompositeOperation = 'destination-in';
    const fade = g.createLinearGradient(0, 0, w, 0);
    for (const a of [0, 0.09, 0.91, 1])
      fade.addColorStop(a, a === 0 || a === 1 ? 'transparent' : P.page);
    g.globalAlpha = 1;
    g.fillStyle = fade;
    g.fillRect(0, 0, w, h);
    g.restore();
    const labelY = clamp((edge - 18) / 9, 0, 1) * clamp((Math.abs(co) - 0.35) / 0.6, 0, 1);
    $('.ar-begin').style.left = left + 'px';
    $('.ar-end').style.left = right + 'px';
    $('.ar-begin').style.opacity = $('.ar-end').style.opacity = labelY;
    updateBalance();
  }
  function frame(t) {
    animating = false;
    const flip = state.back ? 1 : 0;
    if (Math.abs(turn - flip) > 0) {
      const f = reduce.matches ? 1 : clamp((t - turnAt) / 1100, 0, 1);
      turn = mix(tgtStart, flip, ease(f));
      if (f === 1) turn = flip;
    }
    if (Math.abs(viewRadius - state.radius) > 0) {
      const f = reduce.matches ? 1 : clamp((t - radAt) / 175, 0, 1);
      viewRadius = mix(radStart, state.radius, 1 - Math.pow(1 - f, 3));
      if (f === 1) viewRadius = state.radius;
    }
    if (enter < 1) enter = reduce.matches ? 1 : clamp((t - introAt) / 1720, 0, 1);
    draw();
    if (turn !== flip || viewRadius !== state.radius || enter < 1) run();
  }
  function run() {
    if (animating) return;
    animating = true;
    requestAnimationFrame(frame);
  }
  function radius(n, instant = false) {
    const k = clamp(Math.round(n), 3, 14);
    if (k === state.radius && !instant) return;
    state.radius = k;
    range.value = String(k);
    $('.ar-lag output').textContent = k;
    radStart = viewRadius;
    radAt = performance.now();
    if (instant || reduce.matches) viewRadius = k;
    run();
  }
  function lag(e) {
    let rect = hand.getBoundingClientRect();
    radius(Math.abs((e.clientX - rect.left) / rect.width - 0.5) * 33.8);
  }
  hand.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    hand.setPointerCapture(e.pointerId);
    dragging = e.pointerId;
    introAt = -9999;
    enter = 1;
    lag(e);
    run();
  });
  hand.addEventListener('pointermove', (e) => {
    if (dragging === e.pointerId) lag(e);
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    hand.addEventListener(ev, (e) => {
      if (e.pointerId === dragging) {
        dragging = null;
        run();
      }
    });
  range.addEventListener('input', () => {
    radius(+range.value);
  });
  function pulse(el, side = 1) {
    if (reduce.matches || !el.animate) return;
    el.animate(
      [
        { opacity: 0.18, transform: 'translateY(' + side * 4 + 'px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 320, easing: 'ease-out' },
    );
  }
  function reverseView(instant = false) {
    root.dataset.direction = state.back ? 'back' : 'front';
    reverse.setAttribute('aria-pressed', String(state.back));
    reverse.querySelector('span').textContent = state.back ? 'Restore time' : 'Reverse time';
    $('.ar-orientation').textContent = state.back ? 'Reversed' : 'Forward';
    if (!instant && !reduce.matches) {
      tgtStart = turn;
      turnAt = performance.now();
      enter = 1;
      all('.ar-list').forEach((el, i) =>
        el.animate(
          [
            { opacity: 1 },
            { opacity: 0.38, transform: 'translateX(' + (i ? -8 : 8) + 'px)' },
            { opacity: 1 },
          ],
          { duration: 960, easing: 'ease-in-out' },
        ),
      );
    } else turn = state.back ? 1 : 0;
    run();
  }
  reverse.addEventListener('click', () => {
    state.back = !state.back;

    reverseView();
  });
  function term(k, animate = true) {
    state.term = k;
    const low = 'SDM'.includes(k);
    const shown = low ? 'T' : k;
    for (const el of symBtns) el.setAttribute('aria-pressed', String(el.dataset.term === k));
    function populate(out, t) {
      const choice = notes[t];
      out.querySelector('.ar-var').replaceChildren(
        symBtns
          .find((el) => el.dataset.term === t)
          .querySelector('.katex')
          .cloneNode(true),
      );
      out.querySelector('.ar-term').textContent = choice[0];
      out.querySelector('.ar-explain').innerHTML = choice[1];
      out.querySelector('.ar-var').style.color =
        t === 'V' ? 'var(--two)' : t === 'U' ? 'var(--one)' : t === 'D' ? 'var(--d)' : 'var(--l)';
    }
    const main = $('.ar-definition');
    populate(main, shown);
    bottom.hidden = !low;
    $('.ar-example').hidden = false;
    if (low) {
      if (!bottom.children.length) bottom.innerHTML = main.innerHTML;
      populate(bottom, k);
    }
    if (animate) pulse(low ? bottom : main);
    emphasis = k;
    draw();
  }
  for (const el of symBtns) {
    el.addEventListener('click', () => {
      term(state.term === el.dataset.term ? 'T' : el.dataset.term);
    });
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') {
        emphasis = el.dataset.term;
        draw();
      }
    });
    el.addEventListener('pointerleave', () => {
      emphasis = state.term;
      draw();
    });
  }

  tint();
  term('T', false);
  new ResizeObserver(fit).observe(paper);
  new MutationObserver(tint).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-stock'],
  });
})();
