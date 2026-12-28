import { categories, fieldLabel, institutions, papers, topics, worksOf, type Author, type Paper } from './research';
import { vocabularyEntry } from './terminology';
import { workPath, topicPath } from './indexing';
import { memberUrl, origin, personRef, siteId, societyRef } from './identity';
import { members, type Member } from './members';
import { profileText, text, url, type Language } from './site';

const distinct = <T>(values: T[]) => Array.from(new Set(values));
const absoluteWork = (p: Paper) => origin + workPath(p);

export function subjectList(works: Paper[]) {
  const counts = new Map<Paper['topic'], number>();
  for (const p of works) counts.set(p.topic, (counts.get(p.topic) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).map(([id, count]) => ({
    id, name: topics[id].title, url: origin + topicPath(id), count,
  }));
}

export function fieldList(lang: Language, works: Paper[]) {
  return distinct(works.map(p => fieldLabel(lang, p.field))).join(' · ');
}

export const collections = categories.map(id => {
  const works = papers.filter(p => p.topic === id);
  const bylines = new Map<string, Author>();
  for (const p of works) for (const a of p.authors)
    bylines.set(a.member ?? a.orcid ?? a.name, a);
  return { id, ...topics[id], url: origin + topicPath(id), works, authors: [...bylines.values()] };
});

// Index only terms the authors supplied. A keyword can lead to works across multiple curated topics.
export const keywordKey = (name: string) =>
  name.normalize('NFKC').toLowerCase().replace(/[‐‑‒–—-]|\s+/g, ' ').replace(/\s+/g, ' ').trim();
const terms = new Map<string, { name: string; works: string[] }>();
for (const p of papers) {
  for (const name of p.keywords) {
    const key = keywordKey(name);
    if (!key) continue;
    const term = terms.get(key) ?? { name, works: [] as string[] };
    if (!term.works.includes(p.id)) term.works.push(p.id);
    terms.set(key, term);
  }
}
export const concepts = [...terms.values()].map(term => ({ ...term, ...vocabularyEntry(term.name) })).sort((a,b) => b.works.length - a.works.length || a.name.localeCompare(b.name, 'en'));

const byId = new Map(papers.map(p => [p.id, p]));
export const commonTerms = concepts.filter(term => term.works.length > 1)
  .sort((a,b) => a.name.localeCompare(b.name, 'en'))
  .map(term => ({
    name: term.name,
    anchor: 'term-' + keywordKey(term.name).replaceAll(' ', '-'),
    works: term.works.map(id => byId.get(id)!),
  }));
const termLinks = new Map(commonTerms.map(term => [keywordKey(term.name), '/papers/#' + encodeURIComponent(term.anchor)]));
export const termLink = (name: string) => termLinks.get(keywordKey(name));

// Each translated label points to the original work or the shared bibliography entry.
export function localizedTerms(lang: Language) {
  if (lang === 'en') return [];
  const items = new Map<string, { name: string; label: string; href: string; source: string }>();
  for (const term of concepts) {
    const label = term.labels?.[lang];
    if (!term.id || !term.source || !label || keywordKey(label) === keywordKey(term.name)) continue;
    const link = termLink(term.name) ?? workPath(byId.get(term.works[0])!);
    items.set(term.id, { name: term.name, label, href: link, source: term.source });
  }
  return [...items.values()].sort((a,b) => a.label.localeCompare(b.label, lang));
}

export function workList(works: Paper[]) {
  return {
    '@type': 'ItemList', numberOfItems: works.length,
    itemListElement: works.map((p, i) => ({
      '@type': 'ListItem', position: i + 1, url: absoluteWork(p), name: p.original,
    })),
  };
}

export function collectionSchema(name: string, description: string, works: Paper[]) {
  return {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name, description,
    isPartOf: { '@id': siteId }, mainEntity: workList(works),
  };
}

export function memberIdentity(m: Member, lang: Language) {
  const { role } = profileText(lang, m);
  return {
    ...personRef({ ...m, member: m.slug }), jobTitle: m.role === 'undisclosed' ? undefined : role,
    sameAs: [m.orcid && 'https://orcid.org/' + m.orcid, m.website].filter(Boolean),
  };
}

export function directorySchema(lang: Language) {
  return {
    '@context': 'https://schema.org', '@type': 'CollectionPage', isPartOf: { '@id': siteId },
    name: text(lang).nav.members, about: societyRef,
    mainEntity: { '@type': 'ItemList', itemListElement: members.map((m, i) => ({
      '@type': 'ListItem', position: i + 1, item: memberIdentity(m, lang),
    })) },
  };
}

export function memberProfile(m: Member, lang: Language) {
  const works = worksOf(m.slug).sort((a,b) => b.date.localeCompare(a.date));
  const subjects = subjectList(works);
  const person = memberIdentity(m, lang);
  const description = [m.name, person.jobTitle, m.affiliation, text(lang).members.works, fieldList(lang, works)]
    .filter(Boolean).join(' · ');
  const schema = {
    '@context': 'https://schema.org', '@type': 'ProfilePage',
    url: origin + url(lang, 'members/' + m.slug), description, isPartOf: { '@id': siteId },
    mainEntity: person,
    hasPart: works.map(p => ({
      '@type': p.type === 'book' ? 'Book' : 'ScholarlyArticle',
      '@id': 'https://doi.org/' + p.doi, name: p.original, url: absoluteWork(p),
      author: p.authors.map(personRef),
    })),
  };
  return { works, subjects, description, schema };
}

export function authorIndex() {
  const people = new Map<string, { author: Author; works: Paper[]; affiliations: Set<string> }>();
  for (const p of papers) for (const a of p.authors) {
    const key = a.member ?? a.orcid ?? a.name;
    const entry = people.get(key) ?? { author: a, works: [] as Paper[], affiliations: new Set<string>() };
    entry.works.push(p);
    for (const name of institutions(a)) {
      if (![...entry.affiliations].some(prev => prev.replace(/\.$/, '') === name.replace(/\.$/, '')))
        entry.affiliations.add(name);
    }
    if (!entry.author.orcid && a.orcid) entry.author = a;
    people.set(key, entry);
  }
  return Array.from(people.values(), ({ author, works, affiliations }) => ({
    ...author, profile: author.member ? memberUrl(author.member) : undefined,
    affiliations: [...affiliations], subjects: subjectList(works), works: works.map(p => p.id),
    coauthors: distinct(works.flatMap(p => p.authors.filter(a => a.name !== author.name).map(a => a.name))),
  }));
}
