// Keep the filtered shelf reachable via a regular link, including in a new tab.
// Use history only when the actual previous entry is that same shelf.
export function linkToLibrary(link: HTMLAnchorElement, path: string) {
  if (!document.referrer) return;
  const from = new URL(document.referrer);
  if (from.origin !== location.origin || from.pathname !== path) return;
  const target = new URL(path, location.origin);
  for (const key of ['q', 'form', 'field', 'book', 'topic', 'author', 'month', 'sort', 'full', 'view', 'page']) {
    const value = from.searchParams.get(key);
    if (value) target.searchParams.set(key, value);
  }
  link.href = target.href;
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
    const nav = window.navigation;
    if (nav?.currentEntry && nav.entries()[nav.currentEntry.index - 1]?.url === from.href) {
      event.preventDefault();
      history.back();
    }
  });
}
