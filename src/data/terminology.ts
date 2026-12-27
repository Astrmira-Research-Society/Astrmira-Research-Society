import snapshot from './vocabulary.json';
import type { Language } from './site';

type Labels = Partial<Record<Language, string>> & { en: string };
const ids: Record<string, string | null> = snapshot.terms;
export const translations: Record<string, Labels> = snapshot.entities;
export const aliases: Record<string, string[]> = snapshot.aliases;

export function vocabularyEntry(keyword: string) {
  const id = ids[keyword];
  if (!id || !Object.hasOwn(translations, id)) return;
  return { id, labels: translations[id], source: 'https://www.wikidata.org/wiki/' + id };
}
