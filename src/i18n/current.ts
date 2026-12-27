import i18n from '@generated/i18n';
import {LOCALES, localeBase, type LocaleId} from './locales';

const SITE = 'https://waylock-docs.aoneahsan.com';

/** The language this page was built in. */
export const currentLocale = i18n.currentLocale as LocaleId;
export const currentLanguage = LOCALES[currentLocale];

/** The full address of a page in one language. */
export const localeUrl = (locale: LocaleId, path: string): string => `${SITE}${localeBase(locale)}${path.slice(1)}`;

/** The full address of a page in this language, for structured data. */
export const pageUrl = (path: string): string => localeUrl(currentLocale, path);
