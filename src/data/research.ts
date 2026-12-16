import type { Pair } from './site';
import records from './records.json';
import notes from './notes.json';
export const fields = ['physics', 'maths', 'cs'] as const;
export type Field = (typeof fields)[number];
export const topics = {
  motion: ['physics', '时间反演与隐藏动力学', 'Time reversal and hidden dynamics'],
  ising: ['physics', '伊辛模型与复零点', 'Ising models and complex zeros'],
  geometry: ['maths', '几何横截与导航', 'Geometric transversals and navigation'],
  fourier: ['maths', '傅里叶分析与极值问题', 'Fourier analysis and extrema'],
  orders: ['maths', '排列与加性组合', 'Permutations and additive combinatorics'],
  recovery: ['maths', '矩问题与最优恢复', 'Moments and optimal recovery'],
  logic: ['cs', '可判定性与有限记忆', 'Decidability and finite memory'],
  systems: ['cs', '数据系统与检索', 'Data systems and retrieval'],
  regret: ['cs', '最小最大遗憾', 'Minimax regret'],
  quant: ['cs', '量化与检索决策', 'Quantization and retrieval decisions'],
} as const;
export type Topic = keyof typeof topics;
export const categories = Object.keys(topics) as Topic[];
interface Note {
  title: Pair;
  cover?: string[];
  figure: string;
  brief: Pair;
  question: Pair;
  findings: Pair;
}
export type Paper = (typeof records)[number] & Note & { field: Field; topic: Topic };
const illustrated: Record<string, Note & { topic: Topic }> = {
  '25203424': {
    topic: 'motion',
    figure: 'paths',
    title: ['从一条轨迹中估计隐藏速度的数量', 'Counting hidden velocities from a single trajectory'],
    cover: ['从一条轨迹中', '估计隐藏速度的数量'],
    brief: [
      '在一条轨迹上选定时刻，比较它前后的位移。即使正放和倒放的统计规律相同，这些位移仍能提供隐藏速度的线索。',
      'Compare displacements just before and after each observation. Even if a trajectory looks the same in reverse, its increments can reveal traces of hidden velocities.',
    ],
    question: [
      '一条平稳的标量高斯轨迹，无论顺放还是倒放，统计规律都相同。只看一次运动记录，我们能否推断，描述它的平衡模型至少需要多少个像速度那样、在时间反演下变号的变量？',
      'A stationary scalar Gaussian trajectory has the same statistics when played backwards. From just one recording, can we tell how many hidden variables must behave like velocities, changing sign when time runs backwards?',
    ],
    findings: [
      '作者比较每个观测时刻前后的位移增量，为这类变量的数量给出有限样本下的置信下界。相邻的观测窗口可以重叠，分析也无需预先知道系统的混合时间。',
      'The authors compare increments on either side of an observation to construct a lower confidence bound from a finite sample. The windows may overlap, and the test does not require a known mixing time.',
    ],
  },
  '25203293': {
    topic: 'logic',
    figure: 'window',
    title: [
      '隐马尔可夫模型中有限窗口决策的复杂性',
      'Forgetting Is Not Enough: The Complexity of Finite-Window Decisions in Hidden Markov Models',
    ],
    cover: ['隐马尔可夫模型中', '有限窗口决策的复杂性'],
    brief: [
      '两段观测有相同的结尾，却有不同的开头。只看最近几次观测，能否始终作出与看完整段记录相同的判断？',
      'Two records end with the same observations but begin differently. Can a decision based only on recent observations always match one based on the full record?',
    ],
    question: [
      '若要判断一个隐藏事件的概率是否超过给定阈值，需要记住多少次观测？一个系统很快就能忘记自己的初始状态，这是否意味着我们只需要查看最近一段记录？',
      'How much observation history must we keep to tell whether the probability of a hidden event exceeds a threshold? It is tempting to think that rapid loss of the initial state would allow a short window.',
    ],
    findings: [
      '研究固定隐马尔可夫模型，仅改变判定所用的有理数阈值。文中给出的构造表明，即便隐藏链在三个无观测步骤后完全忘记初始分布，判定有限窗口是否存在仍可能是不可判定问题。',
      'The model stays fixed while the rational decision threshold varies. In the constructions presented here, even a hidden chain that forgets its starting distribution after three unobserved steps can give rise to an undecidable window-existence problem.',
    ],
  },
  '25203347': {
    topic: 'motion',
    figure: 'time',
    title: [
      '时间反演时，有多少变量必须变号？',
      'How many variables must change sign under time reversal?',
    ],
    cover: ['时间反演时，有多少', '变量必须变号？'],
    brief: [
      '正放和倒放同一段运动，经过同一位置时，速度方向相反。重建观测轨迹的模型中，至少要有多少个变量这样变号？',
      'Play a motion backwards. At the same position, the velocity now has the opposite sign. How many coordinates in a model must reverse in this way?',
    ],
    question: [
      '观测到的轨迹在时间反演下保持相同的统计规律。要让描述它的隐藏状态也具备这种对称性，需要多少个在反演时改变符号的坐标？',
      'If a recorded path looks statistically the same in both directions of time, what would it take to recover that symmetry in the hidden state? This study counts how many coordinates must reverse sign.',
    ],
    findings: [
      '作者用连续时间线性高斯模型重现等间隔的位置观测与速度方差，并比较精确平衡与允许观察者微弱辨认时间方向这两种条件下所需的坐标数。',
      'Continuous-time linear Gaussian models are fitted to equally spaced positions and a velocity variance. The paper compares exact equilibrium with a weaker condition allowing an observer a small advantage in telling time directions apart.',
    ],
  },
  '25203245': {
    topic: 'logic',
    figure: 'ranks',
    title: ['不可约矩阵半群中的最小秩', 'Minimum Rank in Irreducible Matrix Semigroups'],
    cover: ['不可约矩阵半群', '中的最小秩'],
    brief: [
      '图中的网格从平面压缩成一条线，秩从二降到一。反复相乘两个给定矩阵，能否判定所有乘积中最低的秩？',
      'A grid collapses onto a line as the rank falls from two to one. Given two matrices, can we determine the smallest rank of any product they generate?',
    ],
    question: [
      '给定两个矩阵，如果允许按任意顺序反复相乘，如何确定所有可能乘积中最低的秩？研究关注生成整个矩阵代数且没有零乘积的情形。',
      'Given two matrices, what is the lowest rank of any product formed by multiplying them in any order? The study concerns generators of a full matrix algebra whose products never vanish.',
    ],
    findings: [
      '文中从两个四阶整数矩阵出发，证明在给定条件下，区分最小秩为一还是二是不可判定的，并将问题推广到其他正整数目标秩。',
      'For two four-by-four integer matrices under these conditions, the authors prove that deciding between minimum ranks one and two is undecidable. They extend the result to arbitrary positive target ranks.',
    ],
  },
  '25162256': {
    topic: 'geometry',
    figure: 'graph',
    title: [
      '欧氏可导航图的线性规划整数间隙',
      'Sharp LP Integrality Gaps for Euclidean Navigable Graphs',
    ],
    cover: ['欧氏可导航图的', '线性规划整数间隙'],
    brief: [
      '七个目标均匀分布在圆周上。从圆心出发，一条边最多能让你靠近其中三个目标。要兼顾所有方向，至少得连三条边。',
      'Seven targets lie on a circle. One edge from the centre can bring you closer to at most three of them. At least three edges are needed to cover all seven.',
    ],
    question: [
      '如果对每个出发点和目的地，总能沿一条边走到更靠近目的地的邻点，这张图就可以逐步导航。建成这样的网络需要多少条边？',
      'Imagine a network where every starting point has a neighbor closer to any chosen destination. How many edges do we need to make this step-by-step navigation possible?',
    ],
    findings: [
      '将选边问题放宽为线性规划后，计算出的代价可能低于真正需要的边数。研究分析点数和空间维度共同增长时，这种低估在最坏情形下能达到多大。',
      'Allowing fractional edges in a linear program can underestimate the number actually needed. The authors study the largest possible gap as both dimension and the number of sites grow.',
    ],
  },
  '25156159': {
    topic: 'ising',
    figure: 'zeros',
    title: ['磁化率对李–杨零点的精确约束', 'Sharp susceptibility bounds for Lee–Yang zeros'],
    cover: ['磁化率对李–杨零点', '的精确约束'],
    brief: [
      '在复平面上，寻找最靠近正实轴的一对零点。限制每个自旋的磁化率后，这对零点还能靠得多近？',
      'In the complex plane, look for the pair of zeros nearest the positive real axis. How close can they get when each spin’s susceptibility is bounded?',
    ],
    question: [
      '在有限的伊辛铁磁系统中，如果每个自旋的零场磁化率都有同一个上界，第一个李–杨零点能离原点多近？',
      'Consider a finite Ising ferromagnet with the same upper bound on each spin’s zero-field susceptibility. How close can its first Lee–Yang zero come to the origin?',
    ],
    findings: [
      '论文在均匀外场下给出精确下确界，并比较约束单点最大磁化率与约束空间平均磁化率时，零点位置随系统规模变化的差异。',
      'The paper identifies the infimum in a uniform field and compares the scaling of the first zero under bounds on maximum susceptibility and on its spatial mean.',
    ],
  },
};
const editorial: Record<string, (typeof notes)[keyof typeof notes]> = notes;
export const papers: Paper[] = records.map((r) => {
  const entry = illustrated[r.id];
  if (entry) return { ...r, ...entry, field: topics[entry.topic][0] };
  const n = editorial[r.id];
  if (!n || !(n.topic in topics)) throw new Error('Missing study note ' + r.id);
  const topic = n.topic as Topic;
  const question: Pair = [n.question[0], n.question[1]];
  return {
    ...r,
    topic,
    field: topics[topic][0],
    figure: r.id,
    title: [n.title, r.original] as Pair,
    brief: question,
    question,
    findings: [n.findings[0], n.findings[1]] as Pair,
  };
});
export const paperPath = (p: Paper) => '/papers/' + p.id + '/';
export const paperByDoi = new Map(
  papers.flatMap((p) =>
    [p.doi, p.family, ...p.also, ...p.versions.map((v) => v.doi)].map(
      (key) => [key.toLowerCase(), p] as const,
    ),
  ),
);
export function related(p: Paper) {
  const direct = p.relations
    .map((r) => paperByDoi.get(r.id.toLowerCase()))
    .filter((x): x is Paper => !!x);
  const inward = papers.filter((q) => q.relations.some((r) => paperByDoi.get(r.id.toLowerCase()) === p));
  return Array.from(
    new Set([...direct, ...inward, ...papers.filter((q) => q.topic === p.topic)]),
  ).filter((q) => q !== p);
}
export const selection = ['25203424', '25162256', '25203293'].map((id) => {
  const paper = papers.find((p) => p.id === id);
  if (!paper) throw new Error('Unknown featured paper ' + id);
  return paper;
});
export const worksOf = (slug: string) => papers.filter((p) => p.authors.some((a) => a.member === slug));
export const doiLink = (paper: Paper) => 'https://doi.org/' + paper.doi;
