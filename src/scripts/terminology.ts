import { aliases, translations } from '../data/terminology';
import { normal } from './query';

// Skip spellings shared by different concepts and try longer phrases first.
const dictionary = new Map<string, string | null>();
for (const [id, labels] of Object.entries(translations)) {
  const target = normal(labels.en);
  for (const label of [...Object.values(labels), ...(aliases[id] ?? [])]) {
    const source = normal(label);
    if (!source) continue;
    if (!dictionary.has(source)) dictionary.set(source, target);
    else if (dictionary.get(source) !== target) dictionary.set(source, null);
  }
}
const keys = [...dictionary.keys()]
  .filter(key => dictionary.get(key) && dictionary.get(key) !== key)
  .sort((a, b) => b.length - a.length);
const eastAsian = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const pattern = (words: string[]) => words.map(key => key.replace(/[.*+?^{}$()|[\]\\]/g, '\\$&')).join('|');
const standalone = pattern(keys.filter(key => !eastAsian.test(key)));
const unspaced = pattern(keys.filter(key => eastAsian.test(key)));
const rules = [
  standalone && '(?<![\\p{L}\\p{N}])(?:' + standalone + ')(?![\\p{L}\\p{N}])',
  unspaced,
].filter(Boolean);
const tokens = rules.length ? new RegExp(rules.join('|'), 'gu') : undefined;
const initials = new Set(Object.values(aliases).flat().filter(alias => /^[A-Z]+$/.test(alias)));

export function researchQuery(input: string, concepts?: Set<string>) {
  const original = normal(input);
  if (!tokens) return original;
  return original.replace(tokens, term => {
    // Preserve ordinary words such as "saw" in English sentences.
    const caps = term.toUpperCase();
    if (initials.has(caps) && !input.includes(caps) && original !== term) return term;
    const english = dictionary.get(term)!;
    concepts?.add(english);
    return ' ' + english + ' ';
  }).replace(/\s+/g, ' ').trim();
}
