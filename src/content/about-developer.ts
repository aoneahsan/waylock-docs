import {translate} from '@docusaurus/Translate';
import website from './about-developer-en-GB.json';

/**
 * Words for /about-developer/ on the guides. The base is the website's catalogue (waylock-website/src/i18n/
 * about-developer-en-GB.json, copied here as about-developer-en-GB.json; the click dummy's check.mjs holds the website
 * and dummy copies equal). The lines below differ only where "this website" would be wrong on the guides, plus the
 * guides' own first commit (waylock-docs 5ad7265, 21 October 2026). Every date comes from a commit or a dated decision.
 */
const guidesOnly: Record<string, string> = {
  'aboutDeveloper.meta.title': "About Waylock's developer: Ahsan Mahmood",
  'aboutDeveloper.lead2': 'If you are reading these guides to decide whether to rely on a planned control, this page says who is behind Waylock and what has actually happened so far, by date.',
  'aboutDeveloper.journey.4.body': 'First commit of the Waylock website, with account deletion from a signed-in page built in from the start.',
  'aboutDeveloper.journey.6.body': 'The Waylock website and these guides go public.',
  'aboutDeveloper.journey.8.body': 'The Waylock website can be added to a phone\'s home screen. Nothing is cached for offline use.',
  'aboutDeveloper.journey.guides.date': '2026-10-21',
  'aboutDeveloper.journey.guides.body': 'First commit of these guides.',
  'aboutDeveloper.built.site.body': 'These guides are a Docusaurus site on GitHub Pages, built to plain HTML so they read without JavaScript. The Waylock website is written out the same way, and React takes over once it loads.',
};

const words: Record<string, string> = {...(website as Record<string, string>), ...guidesOnly};

/** One string by its key without the `aboutDeveloper.` prefix, through Docusaurus's translate for the locale build. */
export function about(key: string): string {
  const id = `aboutDeveloper.${key}`;
  if (!(id in words)) throw new Error(`Missing about-developer string: ${id}`);
  return translate({id, message: words[id]});
}

/** The dated stops in date order: the website's ten, with the guides' first commit in its place. */
export const journeyStops: readonly string[] = ['1', '2', '3', 'guides', '4', '5', '6', '7', '8', '9', '10'];

/** The website pages the shared words link with a site path; on the guides they are absolute and followed. */
export const websitePath = (path: string): string => (path.startsWith('/') ? `https://waylock.aoneahsan.com${path}` : path);
