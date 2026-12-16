import { paperPath, type Paper, paperByDoi } from './research';
import referenceLists from './references.json';
const refs: Record<string, { page: number; text: string }[]> = referenceLists;
export const references = (p: Paper) => refs[p.id] || [];
export const origin = 'https://astrmira.org';
const escapeBib = (s: string) => s.replace(/[&%#$__]/g, '\\$&');
export function citations(p: Paper) {
  const date = p.date.split('-').map(Number),
    year = date[0];
  const authors = p.authors.map((a) => a.family + ', ' + a.given);
  const address = 'https://doi.org/' + p.doi;
  const bibtex =
    '@misc{' +
    p.authors[0].family.toLowerCase() +
    year +
    '_' +
    p.id +
    ',\n  title = {{' +
    escapeBib(p.original) +
    '}},\n  author = {' +
    authors.join(' and ') +
    '},\n  year = {' +
    year +
    '},\n  publisher = {' +
    p.source +
    '},\n  note = {Preprint},\n  doi = {' +
    p.doi +
    '},\n  url = {' +
    address +
    '}\n}';
  const ris = [
    'TY  - UNPB',
    'TI  - ' + p.original,
    ...authors.map((a) => 'AU  - ' + a),
    'PY  - ' + year,
    'DA  - ' + date.join('/'),
    'PB  - ' + p.source,
    'DO  - ' + p.doi,
    'UR  - ' + address,
    'ER  - ',
  ].join('\r\n');
  const csl = {
    type: 'article',
    id: p.doi,
    title: p.original,
    author: p.authors.map(({ family, given }) => ({ family, given })),
    issued: { 'date-parts': [date] },
    DOI: p.doi,
    URL: address,
    publisher: p.source,
    genre: 'Preprint',
  };
  const plain =
    p.authors.map((a) => a.name).join(', ') +
    ' (' +
    year +
    '). ' +
    p.original.replace(/[.]$/, '') +
    ' [Preprint]. ' +
    p.source +
    '. ' +
    address;
  return { plain, bibtex, ris, csl };
}
export function metadata(p: Paper) {
  const base = origin + paperPath(p);
  return {
    id: p.id,
    title: p.original,
    date: p.date,
    authors: p.authors,
    language: 'en',
    type: 'preprint',
    doi: p.doi,
    conceptDoi: p.family !== p.doi ? p.family : undefined,
    source: p.source,
    sourceUrl: p.sourceUrl,
    url: p.pages ? base : origin + '/en/research/' + p.id + '/',
    overview: origin + '/en/research/' + p.id + '/',
    abstract: p.abstract || undefined,
    keywords: p.keywords,
    topic: p.topic,
    license: p.license,
    versions: p.versions,
    alternateDois: p.also,
    resources: p.resources,
    relations: p.relations.map((r) => ({ ...r, work: paperByDoi.get(r.id.toLowerCase())?.id })),
    pdf: p.pages ? base + 'paper.pdf' : undefined,
    html: p.html ? base : undefined,
    markdown: p.pages ? base + 'paper.md' : undefined,
    references: p.pages ? base + 'references.json' : undefined,
    citation: base + 'citation.bib',
  };
}
export function schema(p: Paper) {
  const row = metadata(p);
  return {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    '@id': 'https://doi.org/' + p.doi,
    identifier: p.doi,
    url: row.url,
    name: p.original,
    headline: p.original,
    datePublished: p.date,
    inLanguage: 'en',
    creativeWorkStatus: 'Preprint',
    abstract: p.abstract || undefined,
    keywords: p.keywords,
    license: p.license === 'cc-by-4.0' ? 'https://creativecommons.org/licenses/by/4.0/' : undefined,
    sameAs: [p.sourceUrl, ...p.also.map((d) => 'https://doi.org/' + d)],
    author: p.authors.map((a) => ({
      '@type': 'Person',
      name: a.name,
      '@id': a.orcid ? 'https://orcid.org/' + a.orcid : undefined,
      url: a.member ? origin + '/en/members/' + a.member + '/' : undefined,
    })),
    encoding: p.pages
      ? { '@type': 'MediaObject', contentUrl: row.pdf, encodingFormat: 'application/pdf' }
      : undefined,
    citation: p.relations.filter((r) => r.kind === 'cites').map((r) => 'https://doi.org/' + r.id),
  };
}
