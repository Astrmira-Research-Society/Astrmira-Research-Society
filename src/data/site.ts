export type Language = 'zh' | 'en';
export type Pair = readonly [zh: string, en: string];

export const languages = ['zh', 'en'] as const;
export const languagePaths = () =>
  languages.map((lang) => ({
    params: { lang: lang === 'en' ? 'en' : undefined },
    props: { lang },
  }));
export const pick = (lang: Language, value: Pair) => value[lang === 'en' ? 1 : 0];
export const url = (lang: Language, path = '') =>
  (lang === 'en' ? '/en/' : '/') + (path ? path + '/' : '');

export const society = 'Astrmira Research Society';
export const contact = 'contact@astrmira.com';
export const nav = {
  home: ['首页', 'Home'],
  research: ['研究文库', 'Research'],
  members: ['学社成员', 'Members'],
  about: ['关于学社', 'About'],
  join: ['加入学社', 'Join us'],
} satisfies Record<string, Pair>;
export type Section = keyof typeof nav;
export const dateLabel = (lang: Language, date: string) =>
  lang === 'zh'
    ? date.replaceAll('-', '.')
    : new Date(date).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });
