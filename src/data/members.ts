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
  motif?: 'peaks' | 'swallow' | 'sail' | 'wave' | 'lighthouse' | 'pines' | 'iris';
}

export const members: Member[] = [
  {
    slug: 'xu-cao',
    name: 'Xu Cao',
    motif: 'peaks',
    role: 'independent',
    orcid: '0009-0003-3054-2054',
    featured: ['25203424', '25162256', '25203293'],
  },
  {
    slug: 'wenxuan-xiao',
    name: 'Wenxuan Xiao',
    motif: 'swallow',
    role: 'independent',
    orcid: '0009-0003-3363-0391',
    featured: ['2612-11517', '2611-22159', '2609-09854'],
  },
  {
    slug: 'miura-iori',
    name: 'Miura Iori',
    motif: 'wave',
    role: 'independent',
  },
  {
    slug: 'wenrui-zhao',
    name: 'Wenrui Zhao',
    motif: 'sail',
    role: 'independent',
  },
  {
    slug: 'flynn-a-hayes',
    name: 'Flynn A. Hayes',
    motif: 'lighthouse',
    role: 'independent',
  },
  {
    slug: 'silas-adrian-keller',
    name: 'Silas Adrian Keller',
    motif: 'pines',
    role: 'independent',
  },
  {
    slug: 'paige-sullivan',
    name: 'Paige Sullivan',
    motif: 'iris',
    role: 'independent',
  },
];
