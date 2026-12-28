// Only include details that a member has chosen to make public.
export interface Member {
  slug: string;
  name: string;
  role?: string;
  affiliation?: string;
  orcid?: string;
  website?: string;
  email?: string;
  featured?: string[];
  projects?: { title: string; text: string; href?: string }[];
  motif?: {
    points: 6 | 8 | 10 | 12 | 14;
    depth: number;
    twist: number;
    constellation?: [number, number][];
  };
}

export const members: Member[] = [
  {
    slug: 'xu-cao',
    name: 'Xu Cao',
    role: 'independent',
    orcid: '0009-0003-3054-2054',
    featured: ['25203424', '25162256', '25203293'],
    motif: { points: 8, depth: 0.14, twist: -0.055 },
  },
  {
    slug: 'wenxuan-xiao',
    name: 'Wenxuan Xiao',
    role: 'independent',
    orcid: '0009-0003-3363-0391',
    featured: ['2612-11517', '2611-22159', '2609-09854'],
    motif: {
      points: 6, depth: 0, twist: 0.15,
      constellation: [[-18, 75], [-9, 90], [0, 79], [9, 90], [18, 75]],
    },
  },
  {
    slug: 'wenrui-zhao',
    name: 'Wenrui Zhao',
    role: 'independent',
  },
  {
    slug: 'miura-iori',
    name: 'Miura Iori',
    role: 'independent',
  },
];
