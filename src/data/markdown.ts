import {
  contact,
  languages,
  paperTitle,
  profileText,
  society,
  societyZh,
  chinese,
  text,
  url,
  type Language,
} from './site';
import { members } from './members';
import { categories, featuredBook, homeSelection, papers, topics, worksOf, type Paper } from './research';
import library from '../i18n/library.json';
import { metadata, origin, workPath } from './bibliography';
import { topicLanguage } from './indexing';
import { resultMarkdown } from './results';
import { introductions } from './introductions';
import reader from '../i18n/reader.json';

// Build from the same records as the HTML. In particular, an overview links
// to the paper rather than claiming that its abstract is the whole text.
const link = (label: string, href: string) =>
  '[' +
  label.replace(/[[\]\\]/g, '\\$&') +
  '](' +
  new URL(href, origin).href.replaceAll('(', '%28').replaceAll(')', '%29') +
  ')';
const doc = (...parts: (string | undefined)[]) => parts.filter(Boolean).join('\n\n') + '\n';
const authorLine = (p: Paper) => p.authors.map((a) => a.name).join(', ') + ' · ' + p.date;
const resources = (p: Paper) => {
  const m = metadata(p);
  return [
    link('DOI ' + m.doi, 'https://doi.org/' + m.doi),
    link(m.source, m.sourceUrl),
    m.pdf && link('PDF', m.pdf),
    m.markdown && link('Markdown', m.markdown),
    m.contents && link('Contents',m.contents),
    m.editions && link('Expanded edition',m.editions[1].url),
    link('JSON', m.metadata),
    link('BibTeX', m.citation),
    link('RIS', m.ris),
    m.license === 'cc-by-4.0' && link('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'),
  ]
    .filter(Boolean)
    .join(' · ');
};

function list(lang: Language, works: Paper[]) {
  return works
    .map((p) => '- ' + link(paperTitle(lang, p), workPath(p)) + ' — ' + library[lang][p.form] + ' · ' + authorLine(p) + '\n  ' + resources(p))
    .join('\n');
}

function overview(p: Paper, lang: Language) {
  const title = paperTitle(lang, p);
  const labels = reader[lang];
  const m = metadata(p);
  return doc(
    '# ' + title,
    title !== p.original ? p.original : undefined,
    authorLine(p),
    link(p.pages ? labels.full : labels.abstract, m.url) + ' · ' + resources(p),
    '## ' + labels.abstract,
    p.abstract,
    resultMarkdown(p),
    p.keywords.join(' · '),
    p.versions.length ? '## ' + labels.versions : undefined,
    p.versions.map((v) => '- ' + link(v.date + ' · v' + v.version + ' · ' + v.title, v.url)).join('\n'),
    p.resources.map((r) => '- ' + link(r.name, r.url)).join('\n'),
    m.references && link(labels.references, m.references),
  );
}

// The neutral entry points have no browser locale or stored preferences.
export function markdownViews() {
  const views = new Map<string, () => string>();
  const add = (path: string, render: () => string) => views.set(path.slice(1) + 'index.md', render);
  add('/papers/', () =>
    doc(
      '# Astrmira Research Bibliography',
      [
        link('BibTeX', '/papers/library.bib'),
        link('RIS', '/papers/library.ris'),
        link('JSON', '/research/index.json'),
        link('Atom', '/atom.xml'),
      ].join(' · '),
      list('en', papers),
    ),
  );
  for (const code of [null, ...languages]) {
    const lang = code ?? 'en';
    const t = text(lang);
    const u = reader[lang];
    const path = (page = '') => url(code, page);
    const address = (page: string) => url(lang, page);
    const topicName = (id: Paper['topic']) => topics[id][topicLanguage(lang) === 'zh' ? 1 : 2];
    const people = () =>
      members
        .map((m) => {
          const { name, role, affiliation } = profileText(lang, m);
          return (
            '- ' + [link(name, address('members/' + m.slug)), role, affiliation].filter(Boolean).join(' · ')
          );
        })
        .join('\n');
    add(path(), () =>
      doc(
        '# ' + (chinese(lang) ? societyZh + ' · ' : '') + society,
        t.text.welcome,
        [
          link(t.nav.about, address('about')),
          link(t.home.library, address('research')),
          link(t.nav.members, address('members')),
          link(t.nav.join, address('join')),
        ].join(' · '),
        '## ' + t.home.selected,
        list(lang, homeSelection),
        featuredBook && '## '+library[lang].monograph,
        featuredBook && list(lang,[featuredBook]),
        [
          link(u.bibliography, '/papers/'),
          link('JSON', '/research/index.json'),
          link('DOI', '/research/identifiers.json'),
          link('Atom', '/atom.xml'),
          link('llms.txt', '/llms.txt'),
        ].join(' · '),
        '## ' + t.home.members,
        t.text.membership,
        people(),
        contact,
      ),
    );
    add(path('about'), () =>
      doc(
        '# ' + t.nav.about,
        t.text.intro,
        ...(['purpose', 'activities', 'vision'] as const).flatMap((key) => [
          '## ' + t.about[key],
          t.chapters[key],
        ]),
        link(t.nav.join, address('join')),
      ),
    );
    add(path('join'), () =>
      doc('# ' + t.join.heading, t.letter.invitation, t.letter.body, t.letter.reply, contact),
    );
    add(path('members'), () =>
      doc('# ' + t.nav.members, people(), t.members.note, link(t.nav.join, address('join'))),
    );
    for (const m of members) {
      add(path('members/' + m.slug), () => {
        const { name, role, affiliation } = profileText(lang, m);
        return doc(
          '# ' + name,
          [role, affiliation].filter(Boolean).join(' · '),
          m.orcid && link('ORCID ' + m.orcid, 'https://orcid.org/' + m.orcid),
          m.website && link(t.members.website, m.website),
          m.email,
          '## ' + t.members.works,
          list(lang, worksOf(m.slug)),
        );
      });
    }
    add(path('research'), () =>
      doc(
        '# ' + t.library.heading,
        t.library.description,
        link(u.map, address('research/topics')) + ' · ' + link(u.bibliography, '/papers/'),
        list(lang, papers),
      ),
    );
    add(path('research/topics'), () =>
      doc(
        '# ' + u.map,
        categories.map((id) => '- ' + link(topicName(id), address('research/topics/' + id))).join('\n'),
      ),
    );
    for (const id of categories) {
      add(path('research/topics/' + id), () =>
        doc(
          '# ' + topicName(id),
          introductions[id][topicLanguage(lang) === 'zh' ? 0 : 1],
          list(
            lang,
            papers.filter((p) => p.topic === id),
          ),
        ),
      );
    }
    for (const p of papers) add(path('research/' + p.id), () => overview(p, lang));
  }
  return views;
}
