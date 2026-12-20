import { categories, papers, paperByDoi, type Topic } from './research';

// Positions in the 1000 × 640 engraving. The offsets shape the silhouette
// of each group, never its connections or the relative importance of a work.
type Point = [number, number];
const drawing: Record<Topic, [number, number, ...Point[]]> = {
  motion: [695, 160, [37, -39], [-14, -54], [-58, -26], [-77, 23], [18, 42], [82, 16], [64, 64], [106, 54], [35, 89]],
  ising: [
    825,
    322,
    [-31, -5],
    [3, 49],
    [-84, -18],
    [-39, -41],
    [8, -56],
    [73, -52],
    [91, 2],
    [45, 36],
    [-29, 28],
    [37, 83],
    [-76, 55],
    [-20, 77],
    [102, 71],
    [42, -91],
    [-66, 17],
  ],
  geometry: [663, 464, [-61, 7], [-46, 48], [11, 59], [64, 18], [80, -28], [75, 80]],
  fourier: [464, 498, [-13, -43], [-48, 2], [47, 36], [-83, -35], [-16, 51]],
  orders: [259, 427, [-5, -45], [-62, -18], [-25, 38], [29, 64], [77, 32], [36, -60], [-105, 59]],
  recovery: [
    161,
    271,
    [-27, -69],
    [15, -45],
    [102, -17],
    [102, 34],
    [-46, 16],
    [39, 74],
    [49, 26],
    [-5, 54],
  ],
  logic: [
    296, 164,
    [47, 54], [-42, 59], [-75, 32], [-56, -24], [-80, -1],
    [-45, 18], [-15, -33], [65, 16], [26, 26],
  ],
  systems: [491, 104, [-57, -24], [-76, 23], [-32, 52], [17, 80], [49, 34], [76, -9]],
  regret: [378, 322, [-25, -66], [49, 66], [-58, -33], [5, 41], [93, 28], [-39, 24]],
  quant: [568, 319, [-44, -44], [29, -61], [64, 26], [-17, 60]],
  graphs: [465, 235, [-54, -34], [55, -15], [21, 40], [-38, 22], [9, -39], [99, -46]],
  astro: [512, 421, [-40, -16], [43, 18]],
  correspondence: [
    674, 316,
    [-18, 65], [-45, -87], [0, -99], [-48, -37], [-34, -4],
    [24, -51], [-78, 57], [39, 12], [-11, 32], [1, -32],
    [41, 79], [-12, -59], [-6, 98], [19, 72], [45, 40],
    [18, 32], [-75, 23],
  ],
  groups: [
    558, 516, [13, 60], [-24, -39], [33, 30], [-12, 39], [10, -44], [-39, -11],
    [84, 53], [-69, 68], [60, -91], [-33, 68], [-21, 14], [-81, 14],
  ],
  adic: [357, 505, [-29, 33], [30, 71]],
  rare: [795, 478, [-39, 34], [-15, -48], [46, -41], [104, -92]],
  fk: [98, 382, [-32, -56], [32, 52]],
};

function nextPoint(points: Point[]): Point {
  // Future papers fill the largest available gap around this topic.
  let best: Point = [0, 0],
    clearance = -1;
  for (let i = 1; i <= 256; i++) {
    const r = Math.sqrt(i / 256);
    const x = Math.cos(i * 2.39996) * 86 * r,
      y = Math.sin(i * 2.39996) * 65 * r;
    const distance = Math.min(...points.map(([px, py]) => Math.hypot(px - x, py - y)));
    if (distance > clearance) {
      best = [Math.round(x), Math.round(y)];
      clearance = distance;
    }
  }
  return best;
}

export const serial = (i: number) => String(i + 1).padStart(2, '0');
export const groups = categories.map((id, i) => {
  const [x, y, ...slots] = drawing[id];
  const used: Point[] = [
    [0, 0],
    [30, -14],
  ];
  const stars = papers
    .filter((p) => p.topic === id)
    .map((paper, index) => {
      const [dx, dy] = slots[index] ?? nextPoint(used);
      used.push([dx, dy]);
      return { paper, x: x + dx, y: y + dy, index };
    });
  return { id, x, y, number: serial(i), stars };
});

const stars = groups.flatMap((group) => group.stars);
const positions = new Map(stars.map((star) => [star.paper, star]));
const pairs = new Set<string>();
export const edges = stars.flatMap((from) =>
  from.paper.relations.flatMap((relation) => {
    const target = paperByDoi.get(relation.id.toLowerCase());
    const to = target && positions.get(target);
    if (!to || from === to) return [];
    const key = [from.paper.id, to.paper.id].sort().join(' ');
    if (pairs.has(key)) return [];
    pairs.add(key);
    return [{ from, to, key }];
  }),
);
