import { origin, personRef, societyRef } from './identity';
import { institutions, paperPath, type Paper, paperByDoi, topics } from './research';
import referenceLists from './references.json';
import { workPath, topicPath } from './indexing';
import { chaptersOf, volumeOf, editionsOf, editionPath } from './monographs';
export { workPath };
const refs: Record<string, { page: number; text: string }[]> = referenceLists;
export const references = (p: Paper) => refs[p.id] || [];
export { origin } from './identity';
export const latestDate = (p: Paper) =>
  p.versions.reduce((last, v) => (v.date > last ? v.date : last), p.date);
const escapeBib = (s: string) => s.replace(/[&%#$__]/g, '\\$&');
export function citations(p: Paper) {
  const date = p.date.split('-').map(Number),
    year = date[0];
  const authors = p.authors.map((a) => a.family + ', ' + a.given);
  const address = 'https://doi.org/' + p.doi;
  const book = p.type === 'book';
  const volume = book || p.form === 'monograph';
  const note = p.venue || 'Preprint';
  const version = p.versions.find(v => v.doi === p.doi)?.version;
  const bibtex =
    (book ? '@book{' : '@misc{') +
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
    '},\n  note = {' + note + (volume && version ? ', v'+version : '') + '},\n  doi = {' +
    p.doi +
    '},\n  url = {' +
    address +
    '}\n}';
  const ris = [
    book ? 'TY  - BOOK' : 'TY  - UNPB',
    ...(volume ? ['N1  - '+note, 'SP  - 1', 'EP  - '+p.pages, ...(version ? ['ET  - '+version] : [])] : []),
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
    type: book ? 'book' : 'article',
    ...(volume ? {version, 'number-of-pages': p.pages} : {}),
    id: p.doi,
    title: p.original,
    author: p.authors.map(({ family, given }) => ({ family, given })),
    issued: { 'date-parts': [date] },
    DOI: p.doi,
    URL: address,
    publisher: p.source,
    genre: note,
    abstract: p.abstract || undefined,
  };
  const plain =
    p.authors.map((a) => a.name).join(', ') +
    ' (' +
    year +
    '). ' +
    p.original.replace(/[.]$/, '') +
    ' [' + note + (volume && version ? ', v'+version : '') + ']. ' +
    p.source +
    '. ' +
    address;
  return { plain, bibtex, ris, csl };
}
export function metadata(p: Paper) {
  const base = origin + paperPath(p);
  const volume = volumeOf(p);
  return {
    id: p.id,
    title: p.original,
    date: p.date,
    updated: latestDate(p),
    authors: p.authors,
    authorProfiles: p.authors.map(a => personRef(a).url ?? null),
    language: 'en',
    type: p.type ?? 'preprint',
    status: p.venue,
    form: p.form,
    contents: volume ? base + 'chapters.json' : undefined,
    editions: volume && editionsOf(volume).map(edition => {
      const url = origin + editionPath(p, edition);
      return { edition, url, pageCount: volume[edition], pagesUrl: url + 'pages.json',
        pdf: url + 'paper.pdf', markdown: url + 'paper.md' };
    }),
    doi: p.doi,
    conceptDoi: p.family !== p.doi ? p.family : undefined,
    source: p.source,
    sourceUrl: p.sourceUrl,
    url: origin + workPath(p),
    overview: origin + '/en/research/' + p.id + '/',
    abstract: p.abstract || undefined,
    keywords: p.keywords,
    topic: p.topic,
    field: p.field,
    subject: topics[p.topic].title,
    topicUrl: origin + topicPath(p.topic),
    license: p.license,
    rightsNote: p.rightsNote,
    versions: p.versions,
    alternateDois: p.also,
    resources: p.resources,
    relations: p.relations.map((r) => ({ ...r, work: paperByDoi.get(r.id.toLowerCase())?.id })),
    pdf: p.pages ? base + 'paper.pdf' : undefined,
    html: p.pages ? base : undefined,
    textSource: p.pages ? (p.html ? 'typeset' : 'pdf-extraction') : 'abstract-only',
    pageCount: p.pages || undefined,
    pagesUrl: p.pages ? base + 'pages.json' : undefined,
    markdown: p.pages ? base + 'paper.md' : undefined,
    references: p.pages ? base + 'references.json' : undefined,
    citation: base + 'citation.bib',
    metadata: base + 'metadata.json',
    ris: base + 'citation.ris',
    csl: base + 'citation.json',
  };
}
export function schema(p: Paper) {
  const row = metadata(p);
  const volume = volumeOf(p);
  return {
    '@context': 'https://schema.org',
    '@type': p.type === 'book' ? 'Book' : 'ScholarlyArticle',
    numberOfPages: p.type === 'book' ? p.pages : undefined,
    genre: volume ? 'Research monograph' : p.form==='study' ? 'Systematic study' : 'Research article',
    hasPart: volume && chaptersOf(volume, 'main').map(c => ({
      '@type': 'Chapter', name:c.title, url:row.url+'#'+c.key, pageStart:c.page, pageEnd:c.last,
    })),
    '@id': 'https://doi.org/' + p.doi,
    identifier: p.doi,
    // A Zenodo concept DOI identifies the work across releases. Keep the
    // version DOI as the article identifier and as the citation target.
    exampleOfWork: row.conceptDoi
      ? { '@type': 'CreativeWork', '@id': 'https://doi.org/' + row.conceptDoi, identifier: row.conceptDoi }
      : undefined,
    url: row.url,
    mainEntityOfPage: row.url,
    isAccessibleForFree: true,
    name: p.original,
    headline: p.original,
    datePublished: p.date,
    dateModified: row.updated,
    version: p.versions.find((v) => v.doi === p.doi)?.version,
    inLanguage: 'en',
    creativeWorkStatus: p.venue || 'Preprint',
    abstract: p.abstract || undefined,
    keywords: p.keywords,
    about: { '@type': 'Thing', name: row.subject, url: row.topicUrl },
    license: p.license === 'cc-by-4.0' ? 'https://creativecommons.org/licenses/by/4.0/' : undefined,
    creditText: p.rightsNote,
    sameAs: [p.sourceUrl, ...p.also.map((d) => 'https://doi.org/' + d)],
    author: p.authors.map((a) => ({
      ...personRef(a),
      familyName: a.family,
      givenName: a.given,
      affiliation: institutions(a).map(name =>
        name === societyRef.name ? societyRef : { '@type': 'Organization', name }),
    })),
    encoding: p.pages
      ? [
          { '@type': 'MediaObject', contentUrl: row.pdf, encodingFormat: 'application/pdf' },
          { '@type': 'MediaObject', contentUrl: row.markdown, encodingFormat: 'text/markdown' },
          ...(row.editions?.slice(1).flatMap(e=>[
            { '@type':'MediaObject', name:e.edition, contentUrl:e.pdf, encodingFormat:'application/pdf' },
            { '@type':'MediaObject', name:e.edition, contentUrl:e.markdown, encodingFormat:'text/markdown' },
          ]) ?? []),
        ]
      : undefined,
    citation: p.relations.filter((r) => r.kind === 'cites').map((r) => 'https://doi.org/' + r.id),
  };
}
