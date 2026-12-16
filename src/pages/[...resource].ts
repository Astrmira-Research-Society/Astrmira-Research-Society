import type { APIRoute } from 'astro';
import { papers, paperPath, topics, type Paper } from '../data/research';
import { metadata, citations, origin, references } from '../data/bibliography';
import { pages, markdown } from '../data/manuscript';
const xml = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const updated = (p: Paper) => p.date + 'T00:00:00Z';
export function getStaticPaths() {
  const files = [
    'research/index.json',
    'research/topics.json',
    'research/authors.json',
    'research/references.json',
    'research/text.json',
    'sitemap-papers.xml',
    'feed.xml',
    'atom.xml',
    'llms.txt',
  ];
  for (const p of papers) {
    for (const path of [
      'metadata.json',
      'citation.bib',
      'citation.ris',
      'citation.json',
      ...(p.pages ? ['paper.md', 'pages.json', 'references.json'] : []),
    ]) {
      files.push(paperPath(p).slice(1) + path);
    }
  }
  return files.map((resource) => ({ params: { resource } }));
}
export const GET: APIRoute = ({ params }) => {
  const name = params.resource!;
  const json = (obj: unknown) => new Response(JSON.stringify(obj));
  if (name.startsWith('papers/')) {
    const [, id, f] = name.split('/');
    const p = papers.find((x) => x.id === id)!;
    const { bibtex, ris, csl } = citations(p);
    switch (f) {
      case 'citation.bib':
        return new Response(bibtex);
      case 'citation.ris':
        return new Response(ris);
      case 'citation.json':
        return json(csl);
      case 'pages.json':
        return json(pages(p));
      case 'references.json':
        return json(references(p));
      case 'paper.md':
        return new Response(markdown(p));
      default:
        return json(metadata(p));
    }
  }
  const all = papers.map(metadata);
  const authors = Array.from(
    new Map(papers.flatMap((p) => p.authors.map((a) => [a.name, a] as const))).values(),
  );
  switch (name) {
    case 'research/index.json':
      return json(all);
    case 'research/authors.json':
      return json(
        authors.map((a) => ({
          ...a,
          works: papers.filter((p) => p.authors.some((x) => x.name === a.name)).map((p) => p.id),
        })),
      );
    case 'research/topics.json':
      return json(
        Object.entries(topics).map(([id, [field, zh, en]]) => ({
          id,
          field,
          zh,
          en,
          works: papers.filter((p) => p.topic === id).map((p) => p.id),
        })),
      );
    case 'research/references.json':
      return json(
        all.map((p, i) => ({
          id: p.id,
          doi: p.doi,
          relations: p.relations,
          references: references(papers[i]),
        })),
      );
    case 'research/text.json':
      return json(
        Object.fromEntries(
          papers
            .filter((p) => p.pages)
            .map((p) => [
              p.id,
              pages(p).text.join(' ').normalize('NFKC').toLowerCase().replace(/\s+/g, ' '),
            ]),
        ),
      );
    case 'llms.txt':
      return new Response(
        [
          '# Astrmira Research Society',
          'Open preprints by members and collaborators. Use the version DOI when citing a study.',
          '## Library',
          '- [Catalogue](' + origin + '/research/index.json)',
          '- [Relations](' + origin + '/research/references.json)',
          '## Papers',
          ...all.map((p) => '- [' + p.title + '](' + p.url + ') ' + p.doi),
        ].join('\n'),
      );
    case 'sitemap-papers.xml':
      return new Response(
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          all.map((p) => '<url><loc>' + p.url + '</loc></url>').join('') +
          '</urlset>',
      );
    case 'atom.xml':
      return new Response(
        '<feed xmlns="http://www.w3.org/2005/Atom"><title>Astrmira Research Library</title><id>' +
          origin +
          '/atom.xml</id><link href="' +
          origin +
          '/atom.xml" rel="self"/><updated>' +
          updated(papers[0]) +
          '</updated>' +
          all
            .map(
              (p) =>
                '<entry><id>' +
                p.url +
                '</id><title>' +
                xml(p.title) +
                '</title><link href="' +
                p.url +
                '"/><updated>' +
                p.date +
                'T00:00:00Z</updated>' +
                p.authors.map((a) => '<author><name>' + xml(a.name) + '</name></author>').join('') +
                '<summary>' +
                xml(p.abstract || p.title) +
                '</summary></entry>',
            )
            .join('') +
          '</feed>',
      );
    default:
      return new Response(
        '<rss version="2.0"><channel><title>Astrmira Research Library</title><link>' +
          origin +
          '/en/research/</link><description>Preprints by members and collaborators</description>' +
          all
            .map(
              (p) =>
                '<item><guid>' +
                p.url +
                '</guid><link>' +
                p.url +
                '</link><title>' +
                xml(p.title) +
                '</title><description>' +
                xml(p.abstract || p.title) +
                '</description><pubDate>' +
                new Date(p.date).toUTCString() +
                '</pubDate></item>',
            )
            .join('') +
          '</channel></rss>',
      );
  }
};
