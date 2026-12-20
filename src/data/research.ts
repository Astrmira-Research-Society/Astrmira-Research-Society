import records from './records.json';
import covers from './covers.json';
import { members } from './members';
export const fields = ['physics', 'maths', 'cs', 'astro'] as const;
export type Field = (typeof fields)[number];
export const topics = {
  motion: ['physics', '时间反演与隐藏动力学', 'Time reversal and hidden dynamics'],
  ising: ['physics', '伊辛模型与复零点', 'Ising models and complex zeros'],
  geometry: ['maths', '几何横截与导航', 'Geometric transversals and navigation'],
  fourier: ['maths', '傅里叶分析与极值问题', 'Fourier analysis and extrema'],
  orders: ['maths', '排列与加性组合', 'Permutations and additive combinatorics'],
  recovery: ['maths', '矩问题与最优恢复', 'Moments and optimal recovery'],
  graphs: ['maths', '图论与组合计数', 'Graph theory and enumeration'],
  logic: ['cs', '可判定性与有限记忆', 'Decidability and finite memory'],
  systems: ['cs', '数据系统与检索', 'Data systems and retrieval'],
  regret: ['cs', '最小最大遗憾', 'Minimax regret'],
  quant: ['cs', '量化与检索决策', 'Quantization and retrieval decisions'],
  astro: ['astro', '天体物理中的观测极限', 'Observational limits in astrophysics'],
  correspondence: ['cs', '波斯特对应问题', 'Post correspondence'],
  groups: ['maths', '群的结构与可判定性', 'Group structure and decidability'],
  adic: ['maths', 'p 进分析与分形几何', 'p-adic analysis and fractal geometry'],
  rare: ['physics', '无序铁磁体与稀有零点', 'Disordered ferromagnets and rare zeros'],
  fk: ['physics', 'FK–伊辛模型的连通概率', 'Connectivity in FK–Ising models'],
} as const;
export type Topic = keyof typeof topics;
export const categories = Object.keys(topics) as Topic[];
type PaperRecord = (typeof records)[number];
export const forms = ['article', 'study', 'monograph'] as const;
export type Form = (typeof forms)[number];
type Author = PaperRecord['authors'][number] & { member?: string };
export type Paper = Omit<PaperRecord, 'authors' | 'form'> & {
  form: Form;
  authors: Author[];
  field: Field;
  topic: Topic;
  figure: string;
  venue?: string;
  cover?: string[];
};

const membersByOrcid = new Map(members.filter(m => m.orcid).map(m => [m.orcid, m.slug]));

export const papers: Paper[] = records.map(record => {
  const binding = covers[record.id as keyof typeof covers];
  if (!binding || !(binding.topic in topics)) throw new Error('Missing cover for ' + record.id);
  const topic = binding.topic as Topic;
  const authors = record.authors.map(author => {
    const member = author.orcid && membersByOrcid.get(author.orcid);
    return member ? { ...author, member } : author;
  });
  const form = forms.find(f => f === (record.form ?? 'article'));
  if (!form) throw new Error('Unknown work type for ' + record.id);
  return {
    ...record, authors, form, topic, field: topics[topic][0],
    figure: 'figure' in binding ? binding.figure : record.id,
    cover: 'cover' in binding ? binding.cover : undefined,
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
export function selectPapers(ids: string[], from = papers) {
  return ids.map((id) => {
    const paper = from.find((p) => p.id === id);
    if (!paper) throw new Error('Unknown featured paper ' + id);
    return paper;
  });
}
export const homeSelection = selectPapers(['25297734', '25297877', '25156159']);
export const featuredBook = papers.find(p => p.form === 'monograph');
export const worksOf = (slug: string) => papers.filter((p) => p.authors.some((a) => a.member === slug));
export const doiLink = (paper: Paper) => 'https://doi.org/' + paper.doi;
