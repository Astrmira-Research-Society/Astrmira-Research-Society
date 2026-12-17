import type { Member } from './members';

type Motif = NonNullable<Member['motif']>;

export function memberMotif(member: Member): Motif {
  if (member.motif) return member.motif;
  // A stable drawing across languages, independent of membership order.
  let seed = 0;
  for (const char of member.slug) seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0;
  return {
    points: ([8, 10, 12, 14] as const)[seed % 4],
    depth: 0.03 + ((seed >>> 2) % 17) / 100,
    twist: ((seed >>> 8) % 31 - 15) / 100,
  };
}

// Two counter-rotating arms trace the engraving. Shorten alternate tips so
// that a pair of lobes is the repeating unit. SVG rotates it around the seal.
export function engraving({ points, depth, twist }: Motif, line: number) {
  // A single winding yields six open loops. Higher windings interlace the tips.
  const winding = points === 6 ? 1 : points < 12 ? 3 : 5;
  const radius = 34 - 10 * line;
  const point = (t: number) => {
    const a = winding * t;
    const b = a - points * t + twist * line;
    const x = (94 - radius) * Math.cos(a) + radius * Math.cos(b);
    const y = (94 - radius) * Math.sin(a) + radius * Math.sin(b);
    const scale = 1 - depth * (1 + Math.cos(Math.atan2(y, x) * points / 2)) / 2;
    return [x * scale, y * scale];
  };

  // A cubic per small arc, with matching tangents at the joins.
  const segments = 32;
  const step = (4 * Math.PI / points) / segments;
  const eps = 0.0001;
  const xy = (values: number[]) => values.map(v => +v.toFixed(2)).join(' ');
  const handle = (t: number, sign: number) => {
    const before = point(t - eps), after = point(t + eps);
    return xy(point(t).map((v, i) => v + sign * (after[i] - before[i]) * step / (6 * eps)));
  };
  let path = 'M' + xy(point(0));
  for (let i = 0; i < segments; i++) {
    const t = i * step;
    path += 'C' + handle(t, 1) + ' ' + handle(t + step, -1) + ' ' + xy(point(t + step));
  }
  return path;
}
