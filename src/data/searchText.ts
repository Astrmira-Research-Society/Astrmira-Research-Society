import { fieldLabel, institutions, topics, type Paper } from './research';
import { text, type Language } from './site';
import { volumeOf } from './monographs';
import { vocabularyEntry } from './terminology';
import library from '../i18n/library.json';

// Keep the published title, author byline and subject independent of search variants.
export function searchText(p: Paper, lang: Language, includeAbstract = false) {
  const book = volumeOf(p);
  const t = text(lang);
  const affiliations = new Set(p.authors.flatMap(institutions));
  const terms = [
    p.original, p.id, p.doi, p.family, ...p.also, p.source, p.date, p.venue ?? (p.type === 'book' ? undefined : t.book.preprint),
    ...p.versions.flatMap(v => [v.title, v.doi, v.url, 'v' + v.version]),
    ...p.authors.flatMap(a => [a.name, a.orcid]),
    ...affiliations,
    topics[p.topic].title, fieldLabel(lang,p.field), fieldLabel('en',p.field), ...p.keywords,
    ...p.keywords.map(term => vocabularyEntry(term)?.labels.en),
    library[lang][p.form], library.en[p.form], p.form, p.type,
    ...(book?.outline.map(c => c.title) ?? []), ...(book?.questions.map(c => c.question) ?? []),
    p.pages && p.pages + ' pages', book && 'book', includeAbstract && p.abstract,
  ];
  if (!includeAbstract) {
    for (const match of p.abstract?.matchAll(/\(([A-Z][A-Z\d-]+)\)/g) ?? []) terms.push(match[1]);
  }
  return [...new Set(terms.filter(Boolean))].join(' ');
}
