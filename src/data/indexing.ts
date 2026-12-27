import records from './records.json';

// Readers, citation tags and both sitemaps agree on the primary academic URL.
export const workPath = (p: { id: string; pages: number }) =>
  p.pages ? '/papers/' + p.id + '/' : '/en/research/' + p.id + '/';

const works = new Map(records.map((p) => [p.id, workPath(p)]));
export const topicPath = (id: string) => '/en/research/topics/' + id + '/';

// Localized controls share the same topic introduction and paper text.
export function canonicalPath(path: string) {
  // The root serves English HTML and stays put for English visitors.
  if (path === '/en/') return '/';
  const edition = path.match(/^\/papers\/([^/]+)\/expanded\/$/);
  if (edition) return works.get(edition[1]) ?? path;
  const detail = path.match(/^\/([^/]+)\/research\/(topics\/)?([^/]+)\/$/);
  if (detail) {
    const [, , topic, id] = detail;
    if (topic) return topicPath(id);
    return works.get(id) ?? path;
  }
  return path;
}

export function inSitemap(url: string) {
  const { pathname } = new URL(url);
  // Unprefixed site navigation selects a language in the browser.
  return !/^\/(?:about|join|members|research)\//.test(pathname) && canonicalPath(pathname) === pathname;
}
