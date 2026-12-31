import {
  contact,
  languagePaths,
  membership,
  profileText,
  societyName,
  text,
  url,
  type Language,
} from './site';
import { members } from './members';
import { categories, featuredBooks, homeSelection, papers, profileMembers, sharedByline, topics, worksOf, type Paper } from './research';
import library from '../i18n/library.json';
import { metadata, origin, workPath } from './bibliography';
import { github, techAbout } from './identity';
import { questionGroups, questionDescription } from './questions';
import { commonTerms, subjectList, fieldList, localizedTerms } from './discovery';
import { resultIndex, resultMarkdown } from './results';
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
    m.editions?.[1] && link('Expanded edition',m.editions[1].url),
    link('JSON', m.metadata),
    link('BibTeX', m.citation),
    link('RIS', m.ris),
    m.license === 'cc-by-4.0' && link('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'),
  ]
    .filter(Boolean)
    .join(' · ');
};

function list(lang: Language, works: Paper[], showResults = false) {
  return works
    .map((p) => '- ' + link(p.original, workPath(p)) + ' — ' + library[lang][p.form] + ' · ' + authorLine(p) + '\n  ' + resources(p)
      + (showResults ? resultIndex(p).map(r => '\n  - ' + link(r.title, r.url) + ' · ' + link('PDF p. ' + r.page, r.evidence)).join('') : ''))
    .join('\n');
}

function overview(p: Paper, lang: Language) {
  const labels = reader[lang];
  const m = metadata(p);
  return doc(
    '# ' + p.original,
    authorLine(p),
    sharedByline(p),
    link(topics[p.topic].title, m.topicUrl),
    link(p.pages ? labels.full : labels.abstract, m.url) + ' · ' + resources(p),
    '## ' + labels.abstract,
    p.abstract,
    resultMarkdown(p),
    p.keywords.join(' · '),
    p.versions.length ? '## ' + labels.versions : undefined,
    p.versions.map((v) => '- ' + link(v.date + ' · v' + v.version + ' · ' + v.title, v.url)).join('\n'),
    p.resources.map((r) => '- ' + link(r.name, r.url)).join('\n'),
    p.rightsNote,
    m.references && link(labels.references, m.references),
  );
}

// The neutral entry points have no browser locale or stored preferences.
export function markdownViews() {
  const views = new Map<string, () => string>();
  const add = (path: string, render: () => string) => views.set(path.slice(1) + 'index.md', render);
  add('/questions/', () => doc(
    '# Research questions', questionDescription,
    ...questionGroups.map(group => doc('## ' + group.title,
      ...group.questions.map(q => doc(
        '### ' + link(q.text, q.url),
        [q.source === 'open' ? 'Open problem' : q.source === 'title' ? 'Title' : 'Abstract',
          link(q.title, q.workUrl), q.doi,
          q.resultsUrl && link('Results & contributions', q.resultsUrl),
          q.evidence && link('PDF p. ' + q.page, q.evidence)].filter(Boolean).join(' · '))))),
  ));
  add('/papers/', () =>
    doc(
      '# Astrmira Research Bibliography',
      [
        link('Research questions', '/questions/'),
        link('BibTeX', '/papers/library.bib'),
        link('RIS', '/papers/library.ris'),
        link('JSON', '/research/index.json'),
        link('Atom', '/atom.xml'),
      ].join(' · '),
      list('en', papers),
      '## Keyword index',
      commonTerms.map(t => '- ' + t.name + '\n' + t.works.map(p => '  - ' + link(p.original, workPath(p))).join('\n')).join('\n'),
    ),
  );
  for (const { params, props: { lang } } of languagePaths()) {
    const t = text(lang);
    const u = reader[lang];
    const path = (page = '') => url(params.lang ?? null, page);
    const address = (page: string) => url(lang, page);
    const people = () =>
      members
        .map((m) => {
          const { name, role, affiliation } = profileText(lang, m);
          return (
            '- ' + [profileMembers.includes(m) ? link(name, address('members/' + m.slug)) : name, role, affiliation].filter(Boolean).join(' · ')
          );
        })
        .join('\n');
    add(path(), () =>
      doc(
        '# ' + societyName(lang),
        t.text.welcome,
        [
          link(t.nav.about, address('about')),
          link(t.home.library, address('research')),
          link(t.nav.members, address('members')),
          link(t.nav.join, address('join')),
        ].join(' · '),
        '## ' + t.home.selected,
        list(lang, homeSelection),
        featuredBooks.length ? '## ' + library[lang].monograph : undefined,
        list(lang, featuredBooks),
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
        ...(['purpose', 'activities', 'independence', 'vision'] as const).flatMap((key) => [
          '## ' + t.about[key],
          ...[t.chapters[key]].flat(),
          key === 'independence' ? link(t.about.techLink, techAbout(lang)) : undefined,
        ]),
        '## ' + link(t.home.library, address('research')),
        t.library.description,
        fieldList(lang, papers),
        [link(t.nav.members, address('members')), link(t.nav.join, address('join')), link('GitHub',github)].join(' · '),
      ),
    );
    add(path('join'), () =>
      doc('# ' + t.join.heading, t.letter.invitation, t.letter.body, t.letter.reply, contact,
        '## ' + t.join.before,
        ...membership(lang).flatMap(({question,answer}) => ['### ' + question, answer]),
        [link(t.home.directory, address('members')), link(t.home.library, address('research'))].join(' · ')),
    );
    add(path('members'), () =>
      doc('# ' + t.nav.members, people(), t.members.note, link(t.nav.join, address('join'))),
    );
    for (const m of profileMembers) {
      add(path('members/' + m.slug), () => {
        const { name, role, affiliation } = profileText(lang, m);
        return doc(
          '# ' + name,
          [role, affiliation].filter(Boolean).join(' · '),
          m.orcid && link('ORCID ' + m.orcid, 'https://orcid.org/' + m.orcid),
          m.website && link(t.members.website, m.website),
          m.email,
          subjectList(worksOf(m.slug)).map(s => link(s.name, s.url) + ' (' + s.count + ')').join(' · '),
          '## ' + t.members.works,
          list(lang, worksOf(m.slug)),
        );
      });
    }
    add(path('research'), () =>
      doc(
        '# ' + t.library.heading,
        t.library.description,
        fieldList(lang, papers),
        link(u.map, address('research/topics')) + ' · ' + link(u.bibliography, '/papers/'),
        link(t.library.questions, '/questions/'),
        list(lang, papers),
        lang !== 'en' ? localizedTerms(lang).map(term =>
          '- ' + link(term.label, term.href) + ' · ' + term.name + ' · ' + link('Wikidata', term.source)).join('\n') : undefined,
      ),
    );
    add(path('research/topics'), () =>
      doc(
        '# ' + u.map,
        categories.map((id) => '- ' + link(topics[id].title, address('research/topics/' + id)) + ' — ' + topics[id].introduction).join('\n'),
      ),
    );
    for (const id of categories) {
      add(path('research/topics/' + id), () =>
        doc(
          '# ' + topics[id].title,
          topics[id].introduction,
          list(
            lang,
            papers.filter((p) => p.topic === id),
            true,
          ),
        ),
      );
    }
    for (const p of papers) add(path('research/' + p.id), () => overview(p, lang));
  }
  return views;
}
