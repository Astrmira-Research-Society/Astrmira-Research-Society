import { categories, fields, papers, paperByDoi, topics } from './research';

export const regions = fields
  .map((field) => {
    const groups = categories
      .filter((id) => topics[id].field === field)
      .map((id) => ({
        id,
        papers: papers.filter((paper) => paper.topic === id),
      }))
      .filter((group) => group.papers.length);
    return { field, groups };
  })
  .filter((region) => region.groups.length);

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
