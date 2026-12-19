import { origin, workPath } from './bibliography';
import type { Paper } from './research';

interface Result {
  id: string;
  title: string;
  statement: string;
  page: number;
  source?: string;
  group?: string;
  groupZh?: string;
  groupHant?: string;
}

const files = import.meta.glob<Result[]>('../../content/*/results.json', {
  eager: true, import: 'default',
});

export const resultsOf = (p: Paper) => files['../../content/' + p.id + '/results.json'] ?? [];
export const groupTitle = (row: Result, lang: string) =>
  (lang === 'zh' ? row.groupZh : lang === 'zh-hant' ? row.groupHant : undefined) ?? row.group;

export function resultIndex(p: Paper) {
  const entries = resultsOf(p);
  const base = origin + workPath(p);
  const pdf = p.pages ? base + 'paper.pdf' : p.versions
    .find(v => v.doi === p.doi && v.url.startsWith('https://arxiv.org/abs/'))
    ?.url.replace('/abs/', '/pdf/');
  const ids = new Set<string>();
  let group: string | undefined;
  return entries.map(r => {
    if (!r.title || !r.statement || !/^[a-z0-9-]+$/.test(r.id) || ids.has(r.id) ||
        !Number.isInteger(r.page) || r.page < 1 || (p.pages && r.page > p.pages) || !pdf) {
      throw new Error('Invalid result or source in ' + p.id + ' / ' + r.id);
    }
    ids.add(r.id);
    if (r.group) group = r.group;
    const { groupZh, groupHant, ...entry } = r;
    return {
      ...entry, group,
      kind: 'editorial',
      url: base + '#result-' + r.id,
      evidence: pdf + '#page=' + r.page,
    };
  });
}

export function resultMarkdown(p: Paper) {
  const rows = resultIndex(p);
  if (!rows.length) return '';
  const lines = ['## Results & Contributions', '*Editorial index by Astrmira Research Society*'];
  let group: string | undefined;
  for (const r of rows) {
    if (r.group && r.group !== group) lines.push('### ' + r.group);
    group = r.group;
    const label = [r.source, 'PDF p. ' + r.page].filter(Boolean).join(' · ');
    lines.push((group ? '#### ' : '### ') + '[' + r.title + '](' + r.url + ')',
      r.statement + ' [' + label + '](' + r.evidence + ')');
  }
  return lines.join('\n\n');
}
