import { origin } from './identity';
import { workPath } from './indexing';
import { volumeOf } from './monographs';
import { categories, papers, topics, type Paper } from './research';
import { resultsOf } from './results';

type Question = {
  source: 'abstract' | 'title' | 'open';
  text: string;
  url: string;
  page?: number;
};

// Preserve the full opening context. An abstract can refer back to the setup in
// its first sentence. A question in a title does not imply an open problem.
function extract(p: Paper): Question[] {
  const base = origin + workPath(p);
  const items: Question[] = [];
  const opening = p.abstract?.match(/^[^?]*\?/)?.[0].trim();
  if (opening) items.push({ source: 'abstract', text: opening, url: base + (p.pages ? '#abstract' : '') });
  else if (p.original.endsWith('?')) items.push({ source: 'title', text: p.original, url: base });
  for (const q of volumeOf(p)?.questions ?? []) {
    items.push({ source: 'open', text: q.question, url: base + '#' + q.key, page: q.main });
  }
  return items;
}

const questions = new Map(papers.map(p => [p.id, extract(p)]));
export const questionsOf = (p: Paper) => questions.get(p.id)!;
export const questionIndex = papers.flatMap(p => questionsOf(p).map(q => ({
  ...q, work: p.id, title: p.original, doi: p.doi, topic: p.topic,
  workUrl: origin + workPath(p),
  resultsUrl: q.source !== 'open' && resultsOf(p).length ? origin + workPath(p) + '#contributions' : undefined,
  evidence: q.page ? origin + workPath(p) + 'paper.pdf#page=' + q.page : undefined,
})));

export const questionGroups = categories.map(id => ({
  id, title: topics[id].title, questions: questionIndex.filter(q => q.topic === id),
})).filter(g => g.questions.length);

export const questionDescription = 'Explore questions from paper titles and abstracts, with links to the original works and their results. Open problems from the monographs are marked separately.';
