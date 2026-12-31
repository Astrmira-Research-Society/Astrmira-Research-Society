import { existsSync } from 'node:fs';
import records from './records.json';
import covers from './covers.json';
import { members } from './members';
import { topics, topicOf, type Field, type Topic } from './topics';
export { fields, fieldLabel, topics, categories, type Field, type Topic } from './topics';

type PaperRecord = (typeof records)[number];
export const forms = ['article', 'study', 'monograph'] as const;
export type Form = (typeof forms)[number];
export interface Author {
  name: string;
  given: string;
  family: string;
  orcid?: string;
  member?: string;
  affiliation?: string | string[];
}
export type Paper = Omit<PaperRecord, 'authors' | 'form' | 'topic'> & {
  form: Form;
  authors: Author[];
  field: Field;
  topic: Topic;
  figure: string;
  type?: string;
  venue?: string;
  rightsNote?: string;
};

export function institutions(author: Author): string[] {
  const names = author.affiliation;
  return names ? [names].flat() : [];
}

// Only display a shared byline when every author lists the same institutions.
export function sharedByline(paper: Paper) {
  const lines = paper.authors.map(author => institutions(author).join(' · '));
  return lines.every(line => line === lines[0]) ? lines[0] : '';
}

const membersByOrcid = new Map(members.filter(m => m.orcid).map(m => [m.orcid, m.slug]));

export const papers: Paper[] = records.map(record => {
  const binding = covers[record.id as keyof typeof covers];
  const topic = topicOf(record);
  const figure = binding?.figure ?? record.id;
  const authors = record.authors.map((author: Author) => {
    // An explicit link also supports members without a public ORCID. A shared name alone is insufficient.
    const member = (author.orcid && membersByOrcid.get(author.orcid)) || author.member;
    return { ...author, member };
  });
  const form = forms.find(f => f === (record.form ?? 'article'));
  if (!form) throw new Error('Unknown work type for ' + record.id);
  return {
    ...record, authors, form, topic, field: topics[topic].field,
    figure: existsSync('public/figures/' + figure + '.svg') ? figure : 'default',
  };
});

export const paperPath = (p: Paper) => '/papers/' + p.id + '/';
export const paperByDoi = new Map(
  papers.flatMap((p) =>
    [p.doi, p.family, ...p.also, ...p.versions.map((v) => v.doi)].map(
      (key) => [key.toLowerCase(), p] as const,
    ),
  ),
);
export function related(p: Paper) {
  const direct = p.relations
    .map((r) => paperByDoi.get(r.id.toLowerCase()))
    .filter((x): x is Paper => !!x);
  const inward = papers.filter((q) => q.relations.some((r) => paperByDoi.get(r.id.toLowerCase()) === p));
  return Array.from(
    new Set([...direct, ...inward, ...papers.filter((q) => p.topic !== 'other' && q.topic === p.topic)]),
  ).filter((q) => q !== p);
}
export function selectPapers(ids: string[], from = papers) {
  return ids.map((id) => {
    const paper = from.find((p) => p.id === id);
    if (!paper) throw new Error('Unknown featured paper ' + id);
    return paper;
  });
}
export const homeSelection = selectPapers(['25297734', '25332340', '25458504']);
export const featuredBooks = papers.filter(p => p.form === 'monograph');
export const worksOf = (slug: string) => papers.filter((p) => p.authors.some((a) => a.member === slug));
// A name and role are enough for the directory. Publish a profile when it has content.
export const profileMembers = members.filter(m =>
  m.orcid || m.website || m.email || m.projects?.length || worksOf(m.slug).length,
);
export const doiLink = (paper: Paper) => 'https://doi.org/' + paper.doi;
