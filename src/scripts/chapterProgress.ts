import type { ProgressSplit } from '../data/monographs';

interface Progress {
  page: number;
  at: number;
  percent: number;
  revision?: string;
}

export function chapterHistory(key: string, splits: ProgressSplit[] = []) {
  const saved = JSON.parse(localStorage.getItem(key) || '{}');
  for (const { previous, first, second, at } of splits) {
    const old: Progress | undefined = saved[previous];
    if (!old) continue;
    const before = old.percent < at;
    const target = before ? first : second;
    const fraction = before ? old.percent / at : (old.percent - at) / (100 - at);
    // The old page belongs to a different layout. Only the fraction carries over.
    saved[target] ??= { percent: Math.max(1, Math.round(100 * fraction)) };
    if (saved.last === previous) saved.last = target;
    delete saved[previous];
  }
  return saved;
}

// A revised chapter can move and grow. Keep the precise offset within a release,
// and use relative progress only when crossing to a different release.
export function chapterPosition(saved: Progress, revision: string | undefined, first: number, last: number) {
  if (saved.revision === revision && saved.page >= first && saved.page <= last) return saved;
  const point = first + (last - first + 1) * saved.percent / 100;
  const page = Math.min(last, Math.floor(point));
  return { page, at: Math.min(0.9999, point - page) };
}
