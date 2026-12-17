import type { Pair } from './site';

// Only include details that a member has chosen to make public.
export interface Member {
  slug: string;
  name: Pair;
  interests: Pair;
  bio?: Pair;
  affiliation?: Pair;
  orcid?: string;
  website?: string;
  email?: string;
  featured?: string[];
  projects?: { title: Pair; text: Pair; href?: string }[];
  questions?: Pair[];
  collaboration?: Pair;
  motif?: [number, number, number];
}

export const members: Member[] = [
  {
    slug: 'xu-cao',
    name: ['Xu Cao', 'Xu Cao'],
    interests: [
      '计算几何、随机过程与数据系统',
      'Computational geometry, stochastic processes and data systems',
    ],
    bio: [
      '公开研究涉及有限观测下的统计推断、可导航图的几何性质，以及向量检索中的量化与决策。',
      'Published preprints explore statistical inference from limited observations, the geometry of navigable graphs, and the effect of quantization on vector search decisions.',
    ],
    orcid: '0009-0003-3054-2054',
    featured: ['25203424', '25162256', '25203293'],
    motif: [24, 0, 13],
  },
];
