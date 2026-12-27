interface Progress {
  page: number;
  at: number;
  percent: number;
  revision?: string;
}

// A revised chapter can move and grow. Keep the precise offset within a release,
// and use relative progress only when crossing to a different release.
export function chapterPosition(saved: Progress, revision: string | undefined, first: number, last: number) {
  if (saved.revision === revision && saved.page >= first && saved.page <= last) return saved;
  const point = first + (last - first + 1) * saved.percent / 100;
  const page = Math.min(last, Math.floor(point));
  return { page, at: Math.min(0.9999, point - page) };
}
