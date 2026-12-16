import { readFileSync } from 'node:fs';
import { type Paper } from './research';
export interface Original {
  sizes: number[];
  toc: { title: string; page: number; level: number }[];
  anchors: [string, number, number][];
  text: string[];
}
export function pages(p: Paper): Original {
  return JSON.parse(readFileSync('content/' + p.id + '/pages.json', 'utf8'));
}
export function manuscript(p: Paper) {
  return p.html ? readFileSync('content/' + p.id + '/article.html', 'utf8') : '';
}
export function markdown(p: Paper) {
  const heading = [
    '# ' + p.original,
    p.authors.map((a) => a.name).join(', '),
    p.date + ' · ' + p.source + ' · ' + p.doi,
    'Source: ' + p.sourceUrl + ' · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/',
    '## Abstract',
    p.abstract,
  ];
  if (!p.html)
    return [
      ...heading,
      'Text extracted from the original PDF. Check equations, figures and tables against [the PDF](paper.pdf).',
      ...pages(p).text.map((t, i) => '## Page ' + (i + 1) + '\n\n' + t),
    ].join('\n\n');
  return [
    ...heading,
    manuscript(p)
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
      .replace(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g, '[$2]($1)')
      .replace(/<\/(?:p|h[2-6]|tr|div)>/g, '\n\n')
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
