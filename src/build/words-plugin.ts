import {existsSync} from 'node:fs';
import {join} from 'node:path';
import type {LoadContext, Plugin} from '@docusaurus/types';
import {DEFAULT_LOCALE, type LocaleId} from '../i18n/locales';
import {ledgerFile, readWords, wordsDir} from '../i18n/files';
import {checkWords} from './words-check';

/**
 * Gives a page the words of the language being built: `@words/` is i18n/<language>/words, `@page-dates` that language's
 * page dates, and words/theme.json replaces what Docusaurus and the search box would say. A language that fails the
 * words check does not build. Last among the themes in docusaurus.config.ts, so its lines win over the search theme's.
 */
export default function wordsPlugin({siteDir, i18n}: LoadContext): Plugin {
  const locale = i18n.currentLocale as LocaleId;
  return {
    name: 'waylock-words',
    async loadContent() {
      const failures = checkWords(siteDir, locale);
      if (failures.length) throw new Error(`The ${locale} words are not ready (yarn words ${locale}):\n${failures.join('\n')}`);
      if (locale !== DEFAULT_LOCALE && !existsSync(ledgerFile(siteDir, locale))) {
        throw new Error(`${locale} has no page dates yet. Run: yarn ledger ${locale} <YYYY-MM-DD>`);
      }
    },
    getDefaultCodeTranslationMessages: async () => readWords(siteDir, locale, 'theme'),
    configureWebpack: () => ({resolve: {alias: {
      '@words': wordsDir(siteDir, locale),
      '@page-dates$': ledgerFile(siteDir, locale),
    }}}),
    getPathsToWatch: () => [join(wordsDir(siteDir, locale), '*.json')],
  };
}
