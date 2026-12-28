import type { Member } from './members';
import en from '../i18n/en.json';
import zh from '../i18n/zh.json';
import hant from '../i18n/zh-hant.json';
import ja from '../i18n/ja.json';
import ko from '../i18n/ko.json';
import fr from '../i18n/fr.json';
import de from '../i18n/de.json';
import es from '../i18n/es.json';
import pt from '../i18n/pt.json';
import it from '../i18n/it.json';
import ru from '../i18n/ru.json';
import ar from '../i18n/ar.json';
import hi from '../i18n/hi.json';
import id from '../i18n/id.json';
import tr from '../i18n/tr.json';
import vi from '../i18n/vi.json';

export const locales = {
  'en': { name: 'English', tag: 'en', short: 'EN' },
  'zh': { name: '简体中文', tag: 'zh-CN', short: '简中' },
  'zh-hant': { name: '繁體中文', tag: 'zh-Hant', short: '繁中' },
  'ja': { name: '日本語', tag: 'ja', short: 'JA' },
  'ko': { name: '한국어', tag: 'ko', short: 'KO' },
  'fr': { name: 'Français', tag: 'fr', short: 'FR' },
  'de': { name: 'Deutsch', tag: 'de', short: 'DE' },
  'es': { name: 'Español', tag: 'es', short: 'ES' },
  'pt': { name: 'Português', tag: 'pt', short: 'PT' },
  'it': { name: 'Italiano', tag: 'it', short: 'IT' },
  'ru': { name: 'Русский', tag: 'ru', short: 'RU' },
  'ar': { name: 'العربية', tag: 'ar', short: 'AR' },
  'hi': { name: 'हिन्दी', tag: 'hi', short: 'HI' },
  'id': { name: 'Bahasa Indonesia', tag: 'id', short: 'ID' },
  'tr': { name: 'Türkçe', tag: 'tr', short: 'TR' },
  'vi': { name: 'Tiếng Việt', tag: 'vi', short: 'VI' },
} as const;
export type Language = keyof typeof locales;
export type Section = keyof typeof en.nav;
type Messages = typeof en & { society?: string };

const messages: Record<Language, Messages> = {
  en, zh, 'zh-hant': hant, ja, ko, fr, de, es, pt, it, ru, ar, hi, id, tr, vi,
};

export const defaultLanguage: Language = 'en';
export const languages = Object.keys(locales) as Language[];
export const text = (lang: Language) => messages[lang];
export const society = 'Astrmira Research Society';
export const societyName = (lang: Language) => text(lang).society ?? society;
export const contact = 'contact@astrmira.com';

// The static response must be readable before browser preferences are applied.
export const languagePaths = () => [
  { params: { lang: undefined }, props: { lang: defaultLanguage } },
  ...languages.map((lang) => ({ params: { lang }, props: { lang } })),
];
export const url = (lang: Language | null, path = '') =>
  (lang ? '/' + lang + '/' : '/') + (path ? path + '/' : '');

export function membership(lang: Language) {
  const { join, chapters } = text(lang);
  return [
    { key: 'affiliation', question: join.independent, answer: join.affiliation },
    { key: 'publications', question: join.papers, answer: join.links },
    { key: 'collaboration', question: join.collaborate, answer: chapters.activities },
  ];
}

export function profileText(lang: Language, member: Member) {
  const { name, role } = member;
  const labels = text(lang).members;
  return {
    name,
    role: role === 'independent' ? labels.independent : role,
    affiliation: member.schoolUndisclosed ? labels.schoolUndisclosed : member.affiliation,
  };
}

export const dateLabel = (lang: Language, date: string) =>
  new Date(date).toLocaleDateString(lang === 'en' ? 'en-GB' : locales[lang].tag, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
