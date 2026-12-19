import type { Paper } from './research';

export type Edition = 'main' | 'expanded';
export interface Division {
  key: string;
  title: string;
  main: number;
  expanded: number;
}
export interface Volume {
  main: number;
  expanded: number;
  outline: Division[];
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

export function chaptersOf(book: Volume, edition: Edition) {
  return book.outline.flatMap((part, i) => {
    if (!/^(chapter|appendix)-/.test(part.key)) return [];
    const last = (book.outline[i + 1]?.[edition] ?? book[edition] + 1) - 1;
    const number = part.key.split('-')[1];
    return [{ ...part, number, page: part[edition], last }];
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
    edition +
    ' edition' +
    (version ? ', v' + version : '') +
    ', PDF pp. ' +
    chapter.page +
    '–' +
    chapter.last +
    '). Zenodo. https://doi.org/' +
    p.doi
  );
}
