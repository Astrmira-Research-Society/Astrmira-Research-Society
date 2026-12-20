import { categories, fields, homeSelection, papers, paperByDoi, topics } from './research';

export const regions = fields.map((field) => {
  const groups = categories
    .filter((id) => topics[id][0] === field)
    .map((id) => ({
      id,
      papers: papers.filter((paper) => paper.topic === id),
    }));
  const works = groups.flatMap((group) => group.papers);
  const featured = homeSelection.find((paper) => paper.field === field) ?? works[0];
  return { field, groups, featured, count: works.length };
});

// Match all known editions. A follow-up or a derived work is not a citation.
export const connections = new Map(
  papers.map((p) => [
    p.id,
    { cites: new Set<string>(), citedBy: new Set<string>(), related: new Set<string>() },
  ]),
);
for (const paper of papers) {
  const from = connections.get(paper.id)!;
  for (const ref of paper.relations) {
    const target = paperByDoi.get(ref.id.toLowerCase());
    if (!target || target === paper) continue;
    const to = connections.get(target.id)!;
    if (ref.kind === 'cites') {
      from.cites.add(target.id);
      to.citedBy.add(paper.id);
    } else {
      from.related.add(target.id);
      to.related.add(paper.id);
    }
  }
}
