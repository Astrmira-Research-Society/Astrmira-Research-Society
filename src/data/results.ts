import { origin, workPath } from './bibliography';
import type { Paper } from './research';
import { volumeOf } from './monographs';

interface Result {
  id: string;
  title: string;
  statement: string;
  page: number;
  source?: string;
  indexId?: string;
  expandedPage?: number;
  expandedSource?: string;
  group?: string;
}

const files = import.meta.glob<Result[]>('../../content/*/results.json', {
  eager: true, import: 'default',
});

export const resultsOf = (p: Paper) => files['../../content/' + p.id + '/results.json'] ?? [];

export function resultIndex(p: Paper) {
  const entries = resultsOf(p);
  const base = origin + workPath(p);
  const expanded = volumeOf(p)?.expanded;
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
    if (r.expandedPage !== undefined && (!expanded || !Number.isInteger(r.expandedPage) ||
        r.expandedPage < 1 || r.expandedPage > expanded)) {
      throw new Error('Invalid expanded page in ' + p.id + ' / ' + r.id);
    }
    ids.add(r.id);
    if (r.group) group = r.group;
    return {
      ...r, group,
      kind: 'editorial',
      url: base + '#result-' + r.id,
      evidence: pdf + '#page=' + r.page,
      expandedEvidence: r.expandedPage ? base + 'expanded/paper.pdf#page=' + r.expandedPage : undefined,
    };
  });
}

export function resultMarkdown(p: Paper) {
  const rows = resultIndex(p);
  if (!rows.length) return '';
  const lines = ['## Results & Contributions', '*Editorial index by Astrmira Research Society*'];
  const notes = volumeOf(p)?.outline.find(d => d.key === 'proof-notes');
  if (notes) lines.push('['+notes.title+']('+origin+workPath(p)+'#proof-notes)');
  let group: string | undefined;
  for (const r of rows) {
    if (r.group && r.group !== group) lines.push('### ' + r.group);
    group = r.group;
    const label = [r.indexId, r.source, (r.expandedPage ? 'Main PDF p. ' : 'PDF p. ') + r.page].filter(Boolean).join(' · ');
    const expanded = r.expandedEvidence
      ? ' · [' + (r.expandedSource ? r.expandedSource + ' · ' : '') + 'Expanded PDF p. ' + r.expandedPage + '](' + r.expandedEvidence + ')'
      : '';
    lines.push((group ? '#### ' : '### ') + '[' + r.title + '](' + r.url + ')',
      r.statement + ' [' + label + '](' + r.evidence + ')' + expanded);
  }
  return lines.join('\n\n');
}
