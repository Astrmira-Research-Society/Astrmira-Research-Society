import { contact, society, languages, text, url, type Language } from './site';
import { members } from './members';
import { profileMembers } from './research';

export const origin = 'https://astrmira.org';
export const societyId = origin + '/#society';
export const siteId = origin + '/#website';
const techOrigin = 'https://www.astrmira.com';
export const techRef = {
  '@type': 'Organization', '@id': techOrigin + '/#organization', name: 'Astrmira',
  alternateName: ['Astrmira Tech', '星芒科技'], url: techOrigin + '/',
};
export function techAbout(lang: Language) {
  const prefix = lang === 'en' ? '' : '/' + (lang === 'zh' ? 'zh-cn' : lang);
  return techOrigin + prefix + '/about/#research-society';
}
export const github = 'https://github.com/Astrmira-Research-Society';
const localNames = languages.flatMap(lang => text(lang).society ?? []);
export const societyNames = [...new Set([society, ...localNames, '星芒学社', '星芒學社'])];
export const website = { '@type': 'WebSite', '@id': siteId, name: society, url: origin + '/', publisher: { '@id': societyId } };
export const societyRef = { '@type': 'Organization', '@id': societyId, name: society, url: origin + '/' };

export function organization(lang: Language) {
  return {
    ...societyRef, sponsor: techRef, alternateName: societyNames.slice(1), description: text(lang).text.intro,
    email: contact, logo: origin + '/assets/astrmira-ink.png', sameAs: [github],
  };
}

export const memberPath = (lang: Language, slug: string) =>
  profileMembers.some(m => m.slug === slug) ? url(lang, 'members/' + slug) : url(lang, 'members') + '#' + slug;
export const memberUrl = (slug: string) => origin + memberPath('en', slug);
export function personRef(a: { name: string; orcid?: string; member?: string }) {
  const profile = a.member && members.find(m => m.slug === a.member);
  const page = profile ? memberUrl(profile.slug) : undefined;
  const orcid = a.orcid || (profile ? profile.orcid : undefined);
  const registry = orcid ? 'https://orcid.org/' + orcid : undefined;
  return {
    '@type': 'Person', name: a.name, '@id': registry ?? (page && page + '#person'),
    url: page ?? registry, memberOf: profile ? { '@id': societyId, name: society, '@type': 'Organization' } : undefined,
  };
}
