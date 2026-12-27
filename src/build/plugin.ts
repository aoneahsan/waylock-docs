import type {LoadContext, Plugin} from '@docusaurus/types';
import {writeContentPolicy} from './content-policy.mts';
import {findContentFailures} from './content-lint';
import {checkPublication} from './publish-check';
import {updateLedger, verifyAndWriteSiteOutput} from './site-output';
import {buildLanguages} from './build-languages';
import {checkWords, countWords} from './words-check';
import {readWords} from '../i18n/files';
import roster from '../data/ecosystem.json';
import {DEFAULT_LOCALE, LOCALES, isLocale, type LocaleId} from '../i18n/locales';

/** The languages a command was asked for: the one named, or every one but English. */
function asked(name?: string): LocaleId[] {
  if (name === undefined) return (Object.keys(LOCALES) as LocaleId[]).filter(id => id !== DEFAULT_LOCALE);
  if (!isLocale(name)) throw new Error(`${name} is not one of: ${Object.keys(LOCALES).join(', ')}`);
  return [name];
}

/** The site's own build steps: the product pages, page-ledger checks and generated files after a build, plus the lint and deploy-gate commands. */
export default function waylockBuildPlugin({siteDir, outDir, baseUrl, i18n}: LoadContext): Plugin {
  return {
    name: 'waylock-build',
    // One page for each product of the roster. It is handed its own lines alone, so no page carries all twenty-four.
    contentLoaded({actions}) {
      const lines = Object.entries(readWords(siteDir, i18n.currentLocale as LocaleId, 'ecosystem-products'));
      for (const {id} of roster.products) {
        const own = `eco.${id}.`;
        const words = Object.fromEntries(lines.filter(([key]) => key.startsWith(own)).map(([key, text]) => [key.slice(own.length), text]));
        actions.addRoute({path: `${baseUrl}ecosystem/${id}/`, component: '@site/src/components/EcosystemDetail.tsx', exact: true, props: {id, words}});
      }
    },
    postBuild() {
      verifyAndWriteSiteOutput({siteDir, outDir, locale: i18n.currentLocale as LocaleId});
    },
    extendCli(cli) {
      cli.command('waylock:lint').description('Refuse editorial markers, forbidden files and credential-like text in shipped sources.').action(() => {
        const failures = findContentFailures(siteDir);
        if (failures.length) {
          process.stderr.write(`${failures.join('\n')}\n`);
          process.exit(1);
        }
        process.stdout.write('Content and file-name check passed.\n');
      });
      cli.command('waylock:publish-check').description('Refuse a deploy until the recorded publication inputs and live pages are real.').action(async () => {
        await checkPublication({siteDir, outDir});
        process.stdout.write('Publication check passed.\n');
      });
      // Last, not in postBuild: seo/finish.mjs and the redirect pages come after that hook, and the policy names each page's own scripts.
      cli.command('waylock:content-policy').description('Write the Content-Security-Policy tag into every built page.').action(() => {
        process.stdout.write(`Content policy written to ${writeContentPolicy(outDir)} pages.\n`);
      });
      cli.command('waylock:ledger [locale] [day]').description('Print the page ledger the English build needs, or record another language\'s pages under a day.').action((locale: string = DEFAULT_LOCALE, day?: string) => {
        process.stdout.write(updateLedger({siteDir, outDir, locale: asked(locale)[0], day}));
      });
      cli.command('waylock:build').description('Build every published language, English first.').action(() => {
        buildLanguages(siteDir);
      });
      cli.command('waylock:words [locale]').description('Hold one language, or all of them, to the English words and guides.').action((locale?: string) => {
        const {catalogues, guides, files} = countWords(siteDir);
        const total = guides + Object.values(catalogues).reduce((sum, count) => sum + count, 0);
        process.stdout.write(`One language is ${Object.keys(catalogues).length} words files and ${files} guides, about ${total} words.\n`);
        for (const id of asked(locale)) {
          const failures = checkWords(siteDir, id);
          process.stdout.write(`${id}: ${failures.length ? `${failures.length} to fix\n${failures.join('\n')}` : 'every key and guide is in place'}\n`);
          if (failures.length) process.exitCode = 1;
        }
      });
    },
  };
}
