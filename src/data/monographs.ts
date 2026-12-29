import type { Paper } from './research';

export type Edition = 'main' | 'expanded';
interface Pagination {
  main: number;
  expanded?: number;
}
export interface Division extends Pagination {
  key: string;
  // Local reading history follows the chapter when a later release renumbers it.
  progressKey?: string;
  title: string;
}
export interface ProgressSplit {
  previous: string;
  first: string;
  second: string;
  // Percentage of the former chapter at which the second chapter starts.
  at: number;
}
export interface Volume extends Pagination {
  outline: Division[];
  progressSplits?: ProgressSplit[];
  questions: (Division & { question: string; at: number })[];
}
const volumes = import.meta.glob<Volume>('../../content/*/volume.json', {
  eager: true,
  import: 'default',
});

export function volumeOf(p: Paper): Volume | undefined {
  if (p.form !== 'monograph') return;
  const book = volumes['../../content/' + p.id + '/volume.json'];
  if (!book || book.main !== p.pages) throw new Error('Missing or stale volume outline for ' + p.id);
  return book;
}

export const editionPath = (p: Paper, edition: Edition) =>
  '/papers/' + p.id + '/' + (edition === 'expanded' ? 'expanded/' : '');

export function editionsOf(book?: Volume): Edition[] {
  return book?.expanded ? ['main', 'expanded'] : ['main'];
}

export function structure(book: Volume, pattern: string) {
  const parts = book.outline.filter(d => d.key.startsWith('part-') && d.key !== 'part-A').length;
  const chapters = book.outline.filter(d => d.key.startsWith('chapter-')).length;
  const appendices = book.outline.filter(d => d.key.startsWith('appendix-')).length;
  return pattern.split(' · ').filter(part => appendices || !part.includes('{appendices}')).join(' · ')
    .replace('{parts}', String(parts))
    .replace('{chapters}', String(chapters))
    .replace('{appendices}', String(appendices));
}

export function chaptersOf(book: Volume, edition: Edition) {
  return book.outline.flatMap((part, i) => {
    if (!/^(chapter|appendix)-/.test(part.key)) return [];
    const page = part[edition];
    const next = book.outline[i + 1];
    const last = next ? next[edition] : book[edition];
    if (!page || !last) throw new Error('Missing '+edition+' pagination for '+part.key);
    const number = part.key.split('-')[1];
    return [{ ...part, number, page, last: next ? last - 1 : last }];
  });
}

export function chapterCitation(p: Paper, chapter: ReturnType<typeof chaptersOf>[number], ed: Edition) {
  const edition = ed === 'main' ? 'Main' : 'Expanded';
  const part = chapter.key.startsWith('appendix') ? 'Appendix' : 'Chapter';
  const version = p.versions.find((v) => v.doi === p.doi)?.version;
  return (
    p.authors.map((a) => a.name).join(', ') +
    ' (' +
    p.date.slice(0, 4) +
    '). ' +
    part +
    ' ' +
    chapter.number +
    ', “' +
    chapter.title +
    '.” In ' +
    p.original +
    ' (' +
    (volumeOf(p)?.expanded ? edition + ' edition' : p.venue || (p.type === 'book' ? 'Book' : 'Preprint')) +
    (version ? ', v' + version : '') +
    ', PDF pp. ' +
    chapter.page +
    '–' +
    chapter.last +
    '). Zenodo. https://doi.org/' +
    p.doi
  );
}
