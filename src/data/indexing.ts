import records from './records.json';

// Readers, citation tags and both sitemaps agree on the primary academic URL.
export const workPath = (p: { id: string; pages: number }) =>
  p.pages ? '/papers/' + p.id + '/' : '/en/research/' + p.id + '/';

const works = new Map(records.map((p) => [p.id, workPath(p)]));
export const topicLanguages = ['zh', 'en'] as const;
export const topicLanguage = (lang: string) => (lang === 'zh' ? 'zh' : 'en');

// A translated title or toolbar still presents the same English abstract.
// Keep the localized views navigable, without publishing each as a new edition.
export function canonicalPath(path: string) {
  const edition = path.match(/^\/papers\/([^/]+)\/expanded\/$/);
  if (edition) return works.get(edition[1]) ?? path;
  const detail = path.match(/^\/([^/]+)\/research\/(topics\/)?([^/]+)\/$/);
  if (detail) {
    const [, lang, topic, id] = detail;
    if (topic) return '/' + topicLanguage(lang) + '/research/topics/' + id + '/';
    return works.get(id) ?? path;
  }
  return path;
}

export function inSitemap(url: string) {
  const { pathname } = new URL(url);
  // Unprefixed site navigation selects a language in the browser.
  return !/^\/(?:$|(?:about|join|members|research)\/)/.test(pathname) && canonicalPath(pathname) === pathname;
}
