import { authorIndex, collections, concepts } from '../data/discovery';
import { github, techAbout } from '../data/identity';
import { text } from '../data/site';
import { questionIndex, questionsOf } from '../data/questions';
import { normal } from '../scripts/query';
import type { APIRoute } from 'astro';
import { papers, paperPath, paperByDoi } from '../data/research';
import { metadata, citations, origin, references, workPath } from '../data/bibliography';
import { pages, markdown } from '../data/manuscript';
import { markdownViews } from '../data/markdown';
import { paperSitemap, sitemapDates } from '../data/sitemap';
import { resultIndex, resultsOf } from '../data/results';
import { chaptersOf, chapterCitation, volumeOf } from '../data/monographs';
const views = markdownViews();
const xml = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export function getStaticPaths() {
  const files = [
    ...views.keys(),
    'research/index.json',
    'research/results.json',
    'research/questions.json',
    'research/identifiers.json',
    'papers/library.bib',
    'papers/library.ris',
    'research/topics.json',
    'research/concepts.json',
    'research/authors.json',
    'research/references.json',
    'research/text.json',
    // Production writes both sitemaps together from one history snapshot.
    ...(import.meta.env.DEV ? ['sitemap-papers.xml'] : []),
    'feed.xml',
    'atom.xml',
    'llms.txt',
  ];
  for (const p of papers) {
    const volume=volumeOf(p);
    for (const path of [
      'metadata.json',
      'citation.bib',
      'citation.ris',
      'citation.json',
      ...(p.pages ? ['paper.md', 'index.md', 'pages.json', 'references.json'] : []),
      ...(volume ? ['chapters.json', ...chaptersOf(volume,'main').map(c=>'chapters/'+c.key+'.md')] : []),
      ...(volume?.expanded ? ['expanded/paper.md','expanded/index.md','expanded/pages.json',
        ...chaptersOf(volume,'expanded').map(c=>'expanded/chapters/'+c.key+'.md')] : []),
    ]) {
      files.push(paperPath(p).slice(1) + path);
    }
  }
  return files.map((resource) => ({ params: { resource } }));
}
export const GET: APIRoute = async ({ params }) => {
  const name = params.resource!;
  const view = views.get(name);
  if (view) return new Response(view());
  const json = (obj: unknown) => new Response(JSON.stringify(obj));
  if (name === 'papers/library.bib' || name === 'papers/library.ris') {
    const bib = name.endsWith('.bib');
    return new Response(
      papers.map((p) => (bib ? citations(p).bibtex : citations(p).ris)).join(bib ? '\n\n' : '\r\n\r\n'),
    );
  }
  if (name.startsWith('papers/')) {
    const [, id, ...segments] = name.split('/');
    const edition=segments[0]==='expanded' ? 'expanded' : 'main';
    if(edition==='expanded') segments.shift();
    const [f,chapter] = segments;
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
        return json(pages(p,edition));
      case 'chapters':
        return new Response(markdown(p,false,edition,chapter.slice(0,-3)));
      case 'chapters.json': {
        const volume=volumeOf(p)!;
        const {doi,url,editions}=metadata(p);
        const results=resultIndex(p);
        const main=chaptersOf(volume,'main');
        const outline=volume.outline.map(({key,title,main,expanded})=>({key,title,main,expanded}));
        return json({doi,url,outline,questions:volume.questions,editions:editions!.map(ed=>({
          ...ed,chapters:chaptersOf(volume,ed.edition).map((c,i)=>({
            key:c.key,title:c.title,page:c.page,last:c.last,url:ed.url+'#'+c.key,
            markdown:ed.url+'chapters/'+c.key+'.md',citation:chapterCitation(p,c,ed.edition),
            results:results.filter(r=>r.page>=main[i].page && r.page<=main[i].last).map(r=>r.url),
          })),
        }))});
      }
      case 'references.json':
        return json(references(p));
      // Keep the downloadable manuscript separate from editorial material.
      case 'index.md':
        return new Response(markdown(p, true,edition));
      case 'paper.md':
        return new Response(markdown(p,false,edition));
      default:
        return json({ ...metadata(p), questions: questionsOf(p), results: resultIndex(p) });
    }
  }
  const all = papers.map(metadata);
  switch (name) {
    case 'research/index.json':
      return json(all.map((m, i) => {
        const resultCount = resultsOf(papers[i]).length;
        return { ...m, resultCount, resultsUrl: resultCount ? m.url + '#contributions' : undefined };
      }));
    case 'research/questions.json':
      return json(questionIndex);
    case 'research/results.json':
      return json(papers.map(p => ({ id: p.id, doi: p.doi, title: p.original, results: resultIndex(p) })));
    case 'research/identifiers.json':
      return json(
        Object.fromEntries(
          [...paperByDoi].map(([doi, p]) => [
            doi,
            {
              id: p.id,
              doi: p.doi,
              url: origin + workPath(p),
              metadata: origin + paperPath(p) + 'metadata.json',
            },
          ]),
        ),
      );
    case 'research/authors.json':
      return json(authorIndex());
    case 'research/concepts.json':
      return json(concepts);
    case 'research/topics.json':
      return json(collections.map(({ id, field, title, introduction, url, works }) => ({
        id, field, en: title, introduction, url, works: works.map(p => p.id),
      })));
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
              // A line per physical page lets the client link to a matching edition
              // without downloading a second copy of either transcript.
              [...pages(p).text,...(volumeOf(p)?.expanded?pages(p,'expanded').text:[])]
                .map(normal).join('\n'),
            ]),
        ),
      );
    case 'llms.txt': {
      const lines = [
        '# Astrmira Research Society',
        '',
        '> Preprints and books by members and collaborators. Each work lists its authors, date, source and DOI. PDF text extraction may lose mathematical notation. The original PDF preserves equations and tables.',
        '',
        text('en').text.intro,
        '',
        ...text('en').chapters.independence,
        '',
        '- [About the Society](' + origin + '/en/about/)',
        '- [Independence and support](' + origin + '/en/about/#independence)',
        '- [About Astrmira Tech](' + techAbout('en') + ')',
        '- [Public member directory](' + origin + '/en/members/)',
        '- [Membership and contact](' + origin + '/en/join/)',
        '- [GitHub](' + github + ')',
        '',
        '## Library',
        '',
        '- [Bibliography](' + origin + '/papers/)',
        '- [Research questions from original titles, abstracts and books](' + origin + '/questions/)',
        '- [Question sources and open problems in JSON](' + origin + '/research/questions.json)',
        '- [Catalogue with abstracts and full-text links](' + origin + '/research/index.json)',
        '- [Editorial results index with source pages and permalinks](' + origin + '/research/results.json)',
        '- [DOI lookup, including related versions](' + origin + '/research/identifiers.json)',
        '- [Authors](' + origin + '/research/authors.json)',
        '- [Topics](' + origin + '/research/topics.json)',
        '- [Author keywords and multilingual Wikidata labels across subjects](' + origin + '/research/concepts.json)',
        '- [References and relations](' + origin + '/research/references.json)',
        '- [Updates](' + origin + '/atom.xml)',
      ];
      for (const { id, title, introduction, url } of collections) {
        lines.push('', '## [' + title + '](' + url + ')', '', introduction, '');
        for (const p of all.filter((p) => p.topic === id)) {
          const text = p.markdown
            ? ' · [Markdown](' + p.markdown + ')'
            : ' · [Source](' + p.sourceUrl + ')';
          lines.push(
            '- [' +
              p.title +
              '](' +
              p.url +
              ') · ' +
              p.authors.map((a) => a.name).join(', ') +
              ' · ' +
              p.date +
              ' · ' +
              p.doi +
              text,
          );
        }
      }
      return new Response(lines.join('\n') + '\n');
    }
    case 'sitemap-papers.xml':
      return new Response(paperSitemap(new URL(origin), await sitemapDates()), {
        headers: { 'Content-Type': 'application/xml; charset=utf-8' },
      });
    case 'atom.xml':
      return new Response(
        '<feed xmlns="http://www.w3.org/2005/Atom"><title>Astrmira Research Library</title><id>' +
          origin +
          '/atom.xml</id><link href="' +
          origin +
          '/atom.xml" rel="self"/><updated>' +
          all
            .map((p) => p.updated)
            .sort()
            .at(-1) +
          'T00:00:00Z' +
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
                p.updated +
                'T00:00:00Z</updated><published>' +
                p.date +
                'T00:00:00Z</published>' +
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
          '/en/research/</link><description>Preprints and books by members and collaborators</description>' +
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
