/**
 * The ten languages of these guides, and the one list of those a reader can open. A language joins PUBLISHED once
 * `yarn words <language>` passes; the switcher, the sitemap, hreflang and the build all follow that list.
 */
export type LocaleId = 'en' | 'zh-Hans' | 'hi' | 'es' | 'ar' | 'fr' | 'pt-BR' | 'ru' | 'ja' | 'ur';

type LocaleRow = {
  /** The language in its own script, as the switcher shows it. */
  label: string;
  direction: 'ltr' | 'rtl';
  htmlLang: string;
  /** og:locale, in the language and region form previews expect: the website's own table. */
  og: string;
  /** For dates: Hindi, Arabic and Urdu keep the digits 0-9. */
  format: string;
  /**
   * What the search index is built with. Hindi and Japanese stand alone because their word splitters do not mix with the
   * English one. No splitter exists for Urdu: the Persian one shares its letters, where the Arabic one drops them.
   */
  search: string[];
  /** The typeface folder under static/fonts/ that only this language loads. */
  font?: string;
};

export const LOCALES: Record<LocaleId, LocaleRow> = {
  en: {label: 'English', direction: 'ltr', htmlLang: 'en-GB', og: 'en_GB', format: 'en-GB', search: ['en']},
  'zh-Hans': {label: '简体中文', direction: 'ltr', htmlLang: 'zh-Hans', og: 'zh_CN', format: 'zh-Hans', search: ['en', 'zh'], font: 'noto-sans-sc'},
  hi: {label: 'हिन्दी', direction: 'ltr', htmlLang: 'hi', og: 'hi_IN', format: 'hi-u-nu-latn', search: ['hi'], font: 'noto-sans-devanagari'},
  es: {label: 'Español', direction: 'ltr', htmlLang: 'es', og: 'es_LA', format: 'es-419', search: ['en', 'es']},
  ar: {label: 'العربية', direction: 'rtl', htmlLang: 'ar', og: 'ar_AR', format: 'ar-u-nu-latn', search: ['en', 'ar'], font: 'noto-sans-arabic'},
  fr: {label: 'Français', direction: 'ltr', htmlLang: 'fr', og: 'fr_FR', format: 'fr', search: ['en', 'fr']},
  'pt-BR': {label: 'Português (Brasil)', direction: 'ltr', htmlLang: 'pt-BR', og: 'pt_BR', format: 'pt-BR', search: ['en', 'pt']},
  ru: {label: 'Русский', direction: 'ltr', htmlLang: 'ru', og: 'ru_RU', format: 'ru', search: ['en', 'ru']},
  ja: {label: '日本語', direction: 'ltr', htmlLang: 'ja', og: 'ja_JP', format: 'ja', search: ['ja'], font: 'noto-sans-jp'},
  ur: {label: 'اردو', direction: 'rtl', htmlLang: 'ur', og: 'ur_PK', format: 'ur-u-nu-latn', search: ['fa'], font: 'noto-nastaliq-urdu'},
};

export const DEFAULT_LOCALE: LocaleId = 'en';

/** The languages a reader can open, English first. */
export const PUBLISHED: readonly LocaleId[] = ['en', 'zh-Hans', 'hi', 'es', 'ar', 'fr', 'pt-BR', 'ru', 'ja', 'ur'];

export const isLocale = (value: string): value is LocaleId => value in LOCALES;

/** Where a language lives: English at the root, every other one under its own folder. */
export const localeBase = (locale: LocaleId): string => (locale === DEFAULT_LOCALE ? '/' : `/${locale}/`);

/**
 * Every address of one page for hreflang, x-default last. A language is named by its id: English is `en` for readers
 * anywhere, though the page itself says it is written in `en-GB`.
 */
export const alternates = (locales: readonly LocaleId[] = PUBLISHED): Array<[hreflang: string, locale: LocaleId]> =>
  [...locales.map((id): [string, LocaleId] => [id, id]), ['x-default', DEFAULT_LOCALE]];

/** A path without its language folder: `/ar/apps/` and `/apps/` are the same page. */
export function pagePath(pathname: string): string {
  const [, first = ''] = pathname.split('/');
  return first !== DEFAULT_LOCALE && isLocale(first) ? pathname.slice(first.length + 1) || '/' : pathname;
}

const WEBSITE = 'https://waylock.aoneahsan.com';
/** The website's pages with one address for every language; they open in the language their reader saved. */
const ONE_ADDRESS = /^\/(account|checkout|auth|oauth|developers|admin|family-invitation|referral|white-label\/thank-you)(\/|$)/;

/** One of the website's pages at its address in a language, so a reader crossing over keeps theirs. Any other address, and any file, stays. */
export function websiteHref(href: string, locale: LocaleId): string {
  if (locale === DEFAULT_LOCALE || !(href === WEBSITE || href.startsWith(`${WEBSITE}/`))) return href;
  const rest = href.slice(WEBSITE.length);
  const path = rest.replace(/[?#].*$/, '');
  if (ONE_ADDRESS.test(path) || /\.[a-z\d]+$/.test(path)) return href;
  return `${WEBSITE}/${locale}${rest === '/' ? '' : rest}`;
}
