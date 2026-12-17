import type { Pair } from './site';

// Only include details that a member has chosen to make public.
export interface Member {
  slug: string;
  name: Pair;
  role?: Pair;
  affiliation?: Pair;
  orcid?: string;
  website?: string;
  email?: string;
  featured?: string[];
  projects?: { title: Pair; text: Pair; href?: string }[];
  motif?: { points: 8 | 10 | 12 | 14; depth: number; twist: number };
}

export const members: Member[] = [
  {
    slug: 'xu-cao',
    name: ['Xu Cao', 'Xu Cao'],
    role: ['独立研究者', 'Independent researcher'],
    orcid: '0009-0003-3054-2054',
    featured: ['25203424', '25162256', '25203293'],
    motif: { points: 8, depth: 0.14, twist: -0.055 },
  },
];
