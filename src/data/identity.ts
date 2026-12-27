import { contact, society, languages, text, type Language } from './site';
import { members } from './members';

export const origin = 'https://astrmira.org';
export const societyId = origin + '/#society';
export const siteId = origin + '/#website';
export const github = 'https://github.com/Astrmira-Research-Society';
const localNames = languages.flatMap(lang => text(lang).society ?? []);
export const societyNames = [...new Set([society, ...localNames, '星芒学社', '星芒學社'])];
export const website = { '@type': 'WebSite', '@id': siteId, name: society, url: origin + '/', publisher: { '@id': societyId } };
export const societyRef = { '@type': 'Organization', '@id': societyId, name: society, url: origin + '/' };

export function organization(lang: Language) {
  return {
    ...societyRef, alternateName: societyNames.slice(1), description: text(lang).text.intro,
    email: contact, logo: origin + '/assets/astrmira-ink.png', sameAs: [github],
  };
}

export const memberUrl = (slug: string) => origin + '/en/members/' + slug + '/';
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
