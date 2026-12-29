import type { Edition, ProgressSplit } from '../data/monographs';
import type { Language } from '../data/site';
import labels from '../i18n/library.json';
import { chapterHistory, chapterPosition } from './chapterProgress';

type Point = { page: number; at: number; key: string };
type VolumeData = {
  edition: Edition;
  last: number;
  revision?: string;
  progressSplits?: ProgressSplit[];
  alternate?: { other: Edition; href: string; last: number };
  anchors: (Point & { other?: number })[];
  questions: Point[];
  chapters: { progressKey: string; page: number; last: number; citation: string }[];
};
type Destination = { page: number; y: number };

export function volumeReader(
  data: VolumeData,
  lang: Language,
  work: string,
  point: () => Destination,
  copy: (s: string) => void,
) {
  const words = labels[lang],
    base = '/' + lang + '/research/' + work + '/';
  const landmarks = new Map([...data.anchors, ...data.questions].map((a) => [a.key, a]));
  const links = document.querySelectorAll<HTMLAnchorElement>('.switch-edition');
  const index = document.querySelector<HTMLAnchorElement>('.book-index')!;
  index.href = base + (data.edition === 'expanded' ? '?edition=expanded' : '') + '#contents';
  for (const link of document.querySelectorAll<HTMLAnchorElement>('.book-materials')) link.href = base + '#materials';
  const results = document.querySelector<HTMLAnchorElement>('.main-results');
  if (results) results.href = '/papers/' + work + '/?lang=' + lang + '#contributions';
  const cite = document.querySelector<HTMLButtonElement>('#cite-chapter')!;
  cite.querySelector('span')!.textContent = words.cite;
  const chapterAt = (p: number) => data.chapters.find((c) => c.page <= p && p <= c.last);
  cite.onclick = () => {
    const chapter = chapterAt(point().page);
    if (chapter) copy(chapter.citation);
  };
  const key = 'ars-chapters-' + work + '-' + data.edition;
  const chapterLabel = (p: number) => {
    const chapter = chapterAt(p);
    cite.hidden = !chapter;
    const meter = document.getElementById('chapter-progress');
    if (meter) {
      meter.hidden = !chapter;
      if (chapter) {
        const percent = Math.round(((p - chapter.page + 1) * 100) / (chapter.last - chapter.page + 1));
        meter.textContent =
          words.progress + ' · ' + (p - chapter.page + 1) + ' / ' + (chapter.last - chapter.page + 1);
        meter.style.setProperty('--read', percent + '%');
      }
    }
    return (data.alternate ? words[data.edition] + ' · ' : '') + p + ' / ' + data.last;
  };

  // Each PDF has the same section headings but different pagination. Interpolate
  // only between the two adjacent headings, including front and back matter.
  const pairs = data.alternate ? [
    { from: 1, to: 1 },
    ...data.anchors.map((a) => ({ from: a.page + a.at, to: a.other! })),
    { from: data.last + 1, to: data.alternate.last + 1 },
  ] : [];
  function counterpart() {
    const { page, y } = point();
    const x = Math.max(1, Math.min(data.last + 0.9999, page + y));
    const j = pairs.findIndex((p) => p.from > x);
    const a = pairs[j - 1],
      b = pairs[j];
    const dest = a.to + ((b.to - a.to) * (x - a.from)) / (b.from - a.from);
    const link = new URL(data.alternate!.href, location.href);
    link.searchParams.set('lang', lang);
    link.searchParams.set('at', (dest % 1).toFixed(5));
    link.hash = 'page-' + Math.floor(dest);
    return link.href;
  }
  if (data.alternate) for (const a of links) {
    a.querySelector('span')!.textContent = words[data.alternate.other];
    a.title = words[data.edition] + ' → ' + words[data.alternate.other];
    const update = () => {
      a.href = counterpart();
    };
    a.addEventListener('focus', update);
    a.addEventListener('pointerdown', update);
    a.addEventListener('click', update);
  }
  function resumeChapter() {
    try {
      const progress = chapterHistory(key, data.progressSplits);
      const chapter = data.chapters.find(c => c.progressKey === progress.last);
      if (chapter && progress[chapter.progressKey])
        return chapterPosition(progress[chapter.progressKey], data.revision, chapter.page, chapter.last);
    } catch {}
  }
  function save() {
    const { page, y } = point(),
      c = chapterAt(page);
    if (!c) return;
    try {
      const progress = chapterHistory(key, data.progressSplits);
      const percent = Math.min(
        100,
        Math.max(1, Math.round((100 * (page + y - c.page)) / (c.last - c.page + 1))),
      );
      progress[c.progressKey] = { page, percent, revision: data.revision, at: Number(y.toFixed(5)) };
      progress.last = c.progressKey;
      localStorage.setItem(key, JSON.stringify(progress));
    } catch {}
  }
  return { data, landmarks, save, chapterLabel, resumeChapter };
}
