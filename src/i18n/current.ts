import i18n from '@generated/i18n';
import {LOCALES, localeBase, type LocaleId} from './locales';

const SITE = 'https://waylock-docs.aoneahsan.com';

/** The language this page was built in. */
export const currentLocale = i18n.currentLocale as LocaleId;
export const currentLanguage = LOCALES[currentLocale];

/** The full address of a page in this language, for structured data. */
export const pageUrl = (path: string): string => `${SITE}${localeBase(currentLocale)}${path.slice(1)}`;
