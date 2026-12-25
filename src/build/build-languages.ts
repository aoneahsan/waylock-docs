import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {DEFAULT_LOCALE, PUBLISHED} from '../i18n/locales';
import {checkWords} from './words-check';

/**
 * Builds every published language, each in a process of its own. In one process the search plugin keeps the first
 * language's word splitter, and every later index would be split as English. English goes first: it clears build/.
 */
export function buildLanguages(siteDir: string): void {
  if (PUBLISHED[0] !== DEFAULT_LOCALE || new Set(PUBLISHED).size !== PUBLISHED.length) throw new Error('PUBLISHED starts with English and names each language once');
  const failures = PUBLISHED.flatMap(locale => checkWords(siteDir, locale));
  if (failures.length) throw new Error(`A published language is not ready:\n${failures.join('\n')}`);
  const docusaurus = join(dirname(createRequire(join(siteDir, 'package.json')).resolve('@docusaurus/core/package.json')), 'bin/docusaurus.mjs');
  for (const locale of PUBLISHED) {
    const {status} = spawnSync(process.execPath, [docusaurus, 'build', '--locale', locale], {cwd: siteDir, stdio: 'inherit'});
    if (status !== 0) throw new Error(`The ${locale} build failed`);
  }
}
