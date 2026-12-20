import { TAU, fract, clamp, lerp, samples as S, type Mesh, type Vec } from './forms';
import { project, type Frame } from './renderer';

export function annotate(
  pen: CanvasRenderingContext2D,
  frame: Frame,
  mesh: Mesh,
  phase: number,
  change: number,
  highlight: number,
  row: number,
  label: string,
  short: string,
  labelOpacity: number,
) {
  const { night, width: frameW, height: frameH, dpi: res, unit } = frame;
  const { sin, PI } = Math;
  const amount = frame.selection[3];
  pen.setTransform(res, 0, 0, res, 0, 0);
  pen.clearRect(0, 0, frameW, frameH);
  function glint(x: number, y: number, size: number) {
    pen.save();
    pen.translate(x, y);
    const glow = pen.createRadialGradient(0, 0, 0, 0, 0, size * 2.8);
    glow.addColorStop(0, night ? '#ffdaa4ac' : '#c4824a85');
    glow.addColorStop(1, night ? '#fbd8a000' : '#b0631400');
    pen.fillStyle = glow;
    pen.beginPath();
    pen.arc(0, 0, size * 2.8, 0, TAU);
    pen.fill();
    pen.fillStyle = night ? '#fff3d6' : '#934f17';
    pen.beginPath();
    for (let i = 0; i < 4; i++) {
      pen.rotate(PI / 2);
      pen.lineTo(size, 0);
      pen.quadraticCurveTo(0.09 * size, 0.09 * size, 0, size);
    }
    pen.fill();
    pen.restore();
  }
  if (mesh.code === 'all' && change > 0.82) {
    pen.save();
    for (const [fraction, delay] of [
      [0.07, 0.08],
      [0.46, 0.39],
      [0.9, 0.72],
    ]) {
      const at = fract(phase * 0.026 + delay);
      const p = project(frame, Math.floor(fraction * mesh.rows.length) * S + Math.floor(at * (S - 1)));
      pen.globalAlpha = clamp(0.49 + 0.67 * p[2]) * clamp((change - 0.82) / 0.18) * (1 - amount);
      glint(p[0], p[1], 4.55 + 0.9 * sin(at * 32));
    }
    pen.restore();
  }
  if (change > 0.8 && mesh.code === 'paper') {
    const p = project(frame, 0);
    pen.save();
    pen.globalAlpha = clamp((change - 0.8) * 5);
    glint(p[0], p[1], 10);
    mesh.ranges.forEach(({ first, last }, i) => {
      const v = project(frame, Math.floor((first + last) / 2) * S + S / 2);
      const side = v[0] < p[0] ? -1 : 1;
      const x = clamp(v[0] + side * 16, 14, frameW - 14);
      const y = clamp(v[1] + (v[1] < p[1] ? -12 : 12), 19, frameH - 13);
      pen.save();
      pen.fillStyle = highlight === i ? (night ? '#ffdda2' : '#9a6027') : night ? '#d4e7fb' : '#274564';
      pen.beginPath();
      pen.arc(v[0], v[1], highlight === i ? 3.2 : 2.4, 0, TAU);
      pen.fill();
      pen.font = 'italic 14px Georgia,serif';
      pen.textAlign = 'center';
      pen.shadowColor = night ? '#07121c' : '#fffefa';
      pen.shadowBlur = 5;
      pen.fillText(String(i + 1).padStart(2, '0'), x, y + 3);
      pen.restore();
    });
    pen.restore();
  }
  if (row < 0 || amount <= 0) return;
  const pos: Vec[] = [];
  let upper = 0;
  for (let i = 0; i < S; i++) {
    const p = project(frame, row * S + i);
    pos.push(p);
    if (p[1] < pos[upper][1]) upper = i;
  }
  pen.save();
  pen.globalAlpha = amount;
  pen.strokeStyle = night ? '#ffd89bce' : '#894b1ac4';
  pen.lineWidth = 1.2;
  pen.beginPath();
  for (let p of pos) pen.lineTo(p[0], p[1]);
  pen.stroke();
  const step = Math.round(fract(phase * 0.067 + 0.16) * (S - 1));
  glint(pos[step][0], pos[step][1], 7);
  const margin = 6;

  pen.globalAlpha *= labelOpacity;
  if (pen.globalAlpha > 0.01 && frameW > 420 && label) {
    let text = label;
    pen.font = 'italic ' + clamp(unit * 0.05, 13, 16) + 'px Georgia,serif';
    const n = pos[0],
      l = pos[S - 1],
      loop = Math.hypot(n[0] - l[0], n[1] - l[1]) < 5;
    let direction = pos[(upper + 1) % S][0] > pos[(upper + S - 1) % S][0] ? 1 : -1;
    const path = [pos[upper]];
    function gather(dir: number) {
      let p = pos[upper],
        d = 0;
      for (let k = 1; k < S * 0.42; k++) {
        const ix = upper + k * dir;
        if (!loop && (ix < 0 || ix >= S)) break;
        const v = pos[(ix + S) % S];
        if (v[1] < 16 || v[0] < 12 || v[0] > frameW - 10) break;
        const run = Math.hypot(v[0] - p[0], v[1] - p[1]);
        if (run < 0.1) continue;
        if ((v[0] - p[0]) * direction * dir < -0.1) break;
        d += run;
        if (dir === direction) path.push(v);
        else path.unshift(v);
        p = v;
        if (d > frameW * 0.29) break;
      }
    }
    gather(direction);
    gather(-direction);
    const lens = [0];
    for (let i = 1; i < path.length; i++)
      lens.push(lens[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const avail = lens.at(-1)!;
    if (avail > 124) {
      let letters = '',
        W = 0;
      if (pen.measureText(text).width + text.length * 0.45 > avail - 8) text = short;
      if (/[\u0600-\u097f]/.test(text)) text = '';
      for (let char of text) {
        const a = pen.measureText(char).width + 0.45;
        if (W + a > avail - 7) {
          letters = '';
          break;
        }
        letters += char;
        W += a;
      }
      if (letters) {
        let at = (avail - W) / 2;
        pen.fillStyle = night ? '#f7e3c5' : '#673813';
        pen.textAlign = 'center';
        pen.shadowBlur = 4;
        pen.shadowColor = night ? '#040815' : '#fffdf5';
        for (let char of letters) {
          const a = pen.measureText(char).width + 0.45;
          at += a / 2;
          let z = lens.findIndex((w) => w >= at);
          if (z < 1) break;
          const p = path[z - 1],
            q = path[z],
            u = (at - lens[z - 1]) / (lens[z] - lens[z - 1]);
          pen.save();
          pen.translate(lerp(p[0], q[0], u), lerp(p[1], q[1], u));
          pen.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]));
          pen.fillText(char, 0, -margin - 4);
          pen.restore();
          at += a / 2;
        }
      }
    }
  }
  pen.restore();
}
