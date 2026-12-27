import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import facts from '../../seo/project.seo.json';
import {SITE_NAME} from '../data/structured-data';

export const AUTHOR = 'Ahsan Mahmood (aoneahsan)';

/** The keywords tag: what people look Waylock up by, then the owner's own list, word for word from his profile record. */
export const KEYWORDS = [facts.primaryKeyword, ...facts.secondaryKeywords,
  'ahsan, ahsan mahmood, a1, aone, aoneahsan, a1ahsan, zaions, aoneahsan.com, zaions.com, ahsan projects, zaions projects, zaions products, ahsan products'].join(', ');

/**
 * The manifest and the top of llms-full.txt, under this site's own name. seo/finish.mjs is one file for every Zaions site
 * and would call these guides "Waylock Docs"; it keeps a file that is already there and adds each page's text to the second.
 */
export function writeNamedFiles(outDir: string): void {
  const icons = [{src: facts.sites.docs.touchIcon, type: 'image/png', sizes: '180x180'}];
  writeFileSync(join(outDir, 'site.webmanifest'), `${JSON.stringify({name: SITE_NAME, short_name: facts.name, start_url: '/', display: 'browser', theme_color: facts.themeColor, background_color: facts.themeColor, icons})}\n`);
  writeFileSync(join(outDir, 'llms-full.txt'), `# ${SITE_NAME}\n\n> ${facts.definition}\n`);
}
