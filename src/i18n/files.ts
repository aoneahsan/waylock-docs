import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {DEFAULT_LOCALE, isLocale, type LocaleId} from './locales';

export type Words = Record<string, string>;

/** The language Docusaurus is building; it sets this before it reads the config. */
export function buildingLocale(): LocaleId {
  const locale = process.env.DOCUSAURUS_CURRENT_LOCALE ?? DEFAULT_LOCALE;
  if (!isLocale(locale)) throw new Error(`${locale} is not one of the languages in src/i18n/locales.ts`);
  return locale;
}

export const wordsDir = (siteDir: string, locale: LocaleId): string => join(siteDir, 'i18n', locale, 'words');

export const guidesDir = (siteDir: string, locale: LocaleId): string =>
  join(siteDir, locale === DEFAULT_LOCALE ? 'docs' : `i18n/${locale}/docusaurus-plugin-content-docs/current`);

/** The page dates and word fingerprints of one language (src/build/ledger.ts). */
export const ledgerFile = (siteDir: string, locale: LocaleId): string =>
  join(siteDir, locale === DEFAULT_LOCALE ? 'src/content/page-dates.json' : `i18n/${locale}/page-dates.json`);

/** One words file for the config and the build steps; pages import theirs from `@words/`. */
export function readWords(siteDir: string, locale: LocaleId, file: string): Words {
  const path = join(wordsDir(siteDir, locale), `${file}.json`);
  if (!existsSync(path)) throw new Error(`i18n/${locale}/words/${file}.json is missing. Run: yarn words ${locale}`);
  return JSON.parse(readFileSync(path, 'utf8')) as Words;
}
