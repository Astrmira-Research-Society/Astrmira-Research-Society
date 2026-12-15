import type { Paper } from './research';
import type { Member } from './members';
import zh from '../i18n/zh.json';
import hant from '../i18n/zh-hant.json';
import en from '../i18n/en.json';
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
  'zh': { name: '简体中文', tag: 'zh-CN', short: '简中' },
  'zh-hant': { name: '繁體中文', tag: 'zh-Hant', short: '繁中' },
  'en': { name: 'English', tag: 'en', short: 'EN' },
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
export type Pair = readonly [zh: string, en: string];
type PaperText = { title: string; brief: string; question: string; findings: string };
type Profile = { interests: string; bio?: string; name?: string; affiliation?: string };
type Messages = typeof zh & {
  counts: Record<string, string>;
  papers?: Record<string, PaperText>;
  profiles?: Record<string, Profile>;
};

const messages: Record<Language, Messages> = {
  zh, 'zh-hant': hant, en, ja, ko, fr, de, es, pt, it, ru, ar, hi, id, tr, vi,
};

export const languages = Object.keys(locales) as Language[];
export const text = (lang: Language) => messages[lang];
export const chinese = (lang: Language) => lang === 'zh' || lang === 'zh-hant';
export const society = 'Astrmira Research Society';
export const contact = 'contact@astrmira.com';

// Unprefixed links stay valid as language-neutral entry points. Explicit URLs never auto-switch.
export const languagePaths = () => [
  { params: { lang: undefined }, props: { lang: 'zh' as Language } },
  ...languages.map((lang) => ({ params: { lang }, props: { lang } })),
];
export const url = (lang: Language | null, path = '') =>
  (lang ? '/' + lang + '/' : '/') + (path ? path + '/' : '');

export const pick = (lang: Language, value: Pair) => value[lang === 'zh' ? 0 : 1];
export const paperText = (lang: Language, paper: Paper): PaperText =>
  text(lang).papers?.[paper.id] ?? {
    title: pick(lang, paper.title),
    brief: pick(lang, paper.brief),
    question: pick(lang, paper.question),
    findings: pick(lang, paper.findings),
  };

export function profileText(lang: Language, member: Member) {
  const profile = text(lang).profiles?.[member.slug];
  return {
    name: profile?.name ?? pick(lang, member.name),
    interests: profile?.interests ?? pick(lang, member.interests),
    bio: profile?.bio ?? (member.bio && pick(lang, member.bio)),
    affiliation: profile?.affiliation ?? (member.affiliation && pick(lang, member.affiliation)),
  };
}

export const dateLabel = (lang: Language, date: string) =>
  chinese(lang)
    ? date.replaceAll('-', '.')
    : new Date(date).toLocaleDateString(lang === 'en' ? 'en-GB' : locales[lang].tag, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });
