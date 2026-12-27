// The same comparison rules apply to catalogue entries, result notes and search input.
// Preserve the spelling of titles and external identifiers in all published metadata.
const numbers = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const dimensions = new RegExp('\\b(' + numbers.join('|') + '|\\d+)\\s*(?:dimensions?|dimensional|d)\\b', 'g');
const counts = new RegExp('\\b(' + numbers.join('|') + ')(?= (?:pairs?\\b|tiles?\\b|pages?\\b))', 'g');
const number = (word: string) => String(numbers.includes(word) ? numbers.indexOf(word) : word);

export function normal(text: string) {
  return text.normalize('NFKC').toLowerCase()
    .replace(/https?:\/\/(?:(?:dx\.)?doi\.org\/|orcid\.org\/|(?:www\.)?zenodo\.org\/records\/|arxiv\.org\/(?:abs|pdf)\/)/g, '')
    .replace(/\bdoi:\s*/g, '')
    .replace(/\b([a-z]{2,})['’]s\b/g, '$1')
    .replace(/\b(\d{4})-(\d{4})-(\d{4})-(\d{3}[\dx])\b/g, '$1$2$3$4')
    .replace(/[‐‑‒–—-]/g, ' ')
    .replace(/\b([a-z]{2,})\s*(\d+)\s*([a-z])\b/g, '$1 $2 $3')
    .replace(dimensions, (_, n: string) => number(n) + 'd')
    .replace(counts, number)
    .replace(/\b(\d+) (pairs?|tiles?|pages?)\b/g, '$1$2')
    .replace(/[，,;:!?？；：”“"「」]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

export function queryTerms(text: string) {
  const words = normal(text).replace(/\.$/, '').split(' ').filter(Boolean);
  // A question can contain several function words with no counterpart in a title.
  const meaningful = words.filter(w => !/^(?:is|are|the|does|do|did|what|when|how|why|can|a|an|in|of|with|for|on|to|and|which|where|find|show|me)$/.test(w));
  return meaningful.length ? meaningful : words;
}

export function contains(text: string, word: string) {
  if (!text.includes(word)) return false;
  // A measurement or count is a whole token, e.g. 5D must not match 15D.
  if (/^\d+(?:d|pairs?|tiles?|pages?)$/.test(word)) return new RegExp('\\b' + word + '\\b').test(text);
  return true;
}

// Each library embeds a single alias list. Keep the query the visitor typed in the URL.
export function institutionQuery(container: HTMLElement) {
  const [name, ...aliases]: string[] = JSON.parse(container.dataset.society!);
  return (input: string) => {
    for (const alias of aliases) input = input.replaceAll(alias, ' ' + name + ' ');
    return input;
  };
}
