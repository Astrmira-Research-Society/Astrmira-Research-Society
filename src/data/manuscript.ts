import { readFileSync } from 'node:fs';
import { sharedByline, type Paper } from './research';
import { metadata } from './bibliography';
import { resultMarkdown } from './results';
import { chaptersOf, chapterCitation, volumeOf, type Edition } from './monographs';
export interface Original {
  sizes: number[];
  toc: { title: string; page: number; level: number; at?: number; key?: string }[];
  anchors: [string, number, number][];
  text: string[];
}
export function pages(p: Paper, edition: Edition = 'main'): Original {
  return JSON.parse(readFileSync('content/' + p.id + (edition === 'main' ? '/pages.json' : '/expanded.json'), 'utf8'));
}
export function manuscript(p: Paper) {
  return p.html ? readFileSync('content/' + p.id + '/article.html', 'utf8') : '';
}
// Preserve row and column relationships in the plain tables produced by Pandoc.
function markdownTable(table: string) {
  if (/\b(?:rowspan|colspan)=/.test(table)) return table;
  const rows = Array.from(table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g), ([, row]) =>
    Array.from(row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g), ([, cell]) =>
      cell
        .replace(/<[^>]*>/g, '')
        .trim()
        .replace(/\s+/g, ' ')
        .replaceAll('|', '\\|'),
    ),
  );
  const header = rows[0];
  if (!header?.length || !table.includes('<thead>') || rows.some((r) => r.length !== header.length))
    return table;
  const caption = table.match(/<caption\b[^>]*>([\s\S]*?)<\/caption>/)?.[1];
  rows.splice(
    1,
    0,
    header.map(() => '---'),
  );
  return (
    (caption ? caption + '\n\n' : '\n\n') +
    rows.map((row) => '| ' + row.join(' | ') + ' |').join('\n') +
    '\n\n'
  );
}
export function markdown(p: Paper, withIndex = false, edition: Edition = 'main', chapter?: string) {
  const row = metadata(p);
  const volume=volumeOf(p);
  const current=row.editions?.find(e=>e.edition===edition);
  const chapters=volume && chaptersOf(volume,edition);
  const selected=chapters?.find(c=>c.key===chapter);
  const pdf=current?.pdf ?? row.pdf;
  const attachments = volume ? p.resources : p.resources.filter(f => f.name.toLowerCase().endsWith('.pdf'));
  const heading = [
    '# ' + p.original,
    p.authors.map((a) => a.name).join(', '),
    sharedByline(p),
    p.date + ' · ' + (p.venue || 'Preprint') + ' · [DOI ' + p.doi + '](https://doi.org/' + p.doi + ')',
    ...(row.conceptDoi ? [`[All versions of this work](https://doi.org/${row.conceptDoi})`] : []),
    `[Full text](${current?.url ?? row.url}) · [PDF](${pdf}) · [Metadata](${row.metadata}) · [BibTeX](${row.citation})`,
    ...(current ? [(volume?.expanded ? (edition==='expanded'?'Expanded':'Main')+' edition · ' : '')+current.pageCount+' PDF pages · [Contents]('+row.contents+')'] : []),
    `[${p.source}](${p.sourceUrl})` +
      (p.license === 'cc-by-4.0' ? ' · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)' : ''),
    ...(p.rightsNote ? [p.rightsNote] : []),
    ...(!selected && attachments.length
      ? ['## Materials', ...attachments.map(f => '- [' + f.name + '](' + f.url + ')')]
      : []),
    ...(selected ? ['## '+selected.title,chapterCitation(p,selected,edition)] : ['## Abstract',p.abstract]),
  ];
  if (withIndex) {
    if (current && chapters && volume) heading.push('## Contents',
      chapters.map(c=>'- ['+c.number+' '+c.title+']('+current.url+'#'+c.key+') · [Markdown]('+current.url+'chapters/'+c.key+'.md)').join('\n'),
      '## Open questions',volume.questions.map(q=>'- ['+q.question+']('+current.url+'#'+q.key+')').join('\n'));
    const index = edition==='main' ? resultMarkdown(p) : '[Results and contributions with main-edition evidence]('+row.url+'#contributions)';
    if (index) heading.push(index, '---', '## Paper text');
  }
  if (!p.html)
    return [
      ...heading,
      'Text extracted from the original PDF. Check equations, figures and tables against the linked original pages.',
      ...pages(p,edition).text.map(
        (t, i) => '## [Page ' + (i + 1) + '](' + pdf + '#page=' + (i + 1) + ')\n\n' + t.trim(),
      ).slice((selected?.page ?? 1)-1,selected?.last),
    ].join('\n\n');
  return [
    ...heading,
    manuscript(p)
      .replace(/\r\n?/g, '\n')
      .replace(/<aside class="ar-(note|result)"[^>]*>[\s\S]*?<\/aside>/g, '')
      .replace(/<figure class="ar-plate"[^>]*>[\s\S]*?<\/figure>/g, '')
      .replace(
        /<span class="math display"[^>]*data-eq="([^"]+)"[^>]*>([^<]*)<\/span>/g,
        (_, number, formula) => '\n\n$$\n' + formula + '\\tag{' + number + '}\n$$\n\n',
      )
      .replace(
        /<math\b[^>]*>[\s\S]*?<annotation[^>]*>([\s\S]*?)<\/annotation>[\s\S]*?<\/math>/g,
        (_, s) => '$' + s + '$',
      )
      .replace(/<span class="math (inline|display)"[^>]*>([^<]*)<\/span>/g, (_, type, s) =>
        type === 'inline' ? '$' + s + '$' : '\n\n$$\n' + s + '\n$$\n\n',
      )
      .replace(
        /<h([2-6])([^>]*)>/g,
        (_, n, attrs) =>
          '\n\n' + '#'.repeat(+n) + ' ' + (attrs.match(/data-num="([^"]+)"/)?.[1] || '') + ' ',
      )
      .replace(/<img [^>]*src="([^"]+)"[^>]*>/g, '\n\n![Figure](https://astrmira.org$1)\n')
      .replace(
        /<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g,
        (_, href, label) => '[' + label + '](' + new URL(href, row.url).href + ')',
      )
      .replace(/<table>[\s\S]*?<\/table>/g, markdownTable)
      .replace(/<\/(?:p|h[2-6]|tr|div|figcaption)>/g, '\n\n')
      .replace(/<li[^>]*>/g, '\n- ')
      .replace(/<\/td>/g, ' | ')
      .replace(/<[^>]*>/g, '')
      .replaceAll('&amp;', '&')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replace(/^[\t ]+|[\t ]+$/gm, '')
      .replace(/\n{3,}/g, '\n\n'),
  ].join('\n\n');
}
