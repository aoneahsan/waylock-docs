import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {ledgerFile, readWords} from '../i18n/files';
import {DEFAULT_LOCALE, LOCALES, PUBLISHED, alternates, localeBase, type LocaleId} from '../i18n/locales';
import {writeGuideQuestions} from './guide-questions';
import {writeNamedFiles} from './site-identity';

const host = 'https://waylock-docs.aoneahsan.com';

type Route = {path: string; file: string};
type DatedRoute = Route & {changed: string};
/** `source` is the English page's fingerprint when a translation was recorded, so an English change is never left behind. */
type LedgerEntry = {updated: string; words: string; source?: string};
type Ledger = Record<string, LedgerEntry>;
type SitePaths = {siteDir: string; outDir: string};
type FeedItem = {id: string; date: string; path: string};

const address = (locale: LocaleId, path: string): string => `${host}${localeBase(locale)}${path.slice(1)}`;

const escapeXml = (text: string): string => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

const readLedger = (siteDir: string, locale: LocaleId): Ledger => readJson<Ledger>(ledgerFile(siteDir, locale));
const pageRoute = (path: string): Route => ({path, file: path === '/' ? 'index.html' : `${path.slice(1)}index.html`});

/** The pages inside one built folder: each subfolder's index.html, listed under its slashed URL. */
function folderRoutes(outDir: string, folder: string): Route[] {
  return readdirSync(join(outDir, folder), {withFileTypes: true})
    .filter(entry => entry.isDirectory() && existsSync(join(outDir, folder, entry.name, 'index.html')))
    .map(entry => ({path: `/${folder}/${entry.name}/`, file: `${folder}/${entry.name}/index.html`}));
}

/** Every indexable page, in the one URL form GitHub Pages serves without a hop: `/x/` from `x/index.html`. */
function listRoutes(outDir: string): Route[] {
  const routes: Route[] = ['/', '/guide/release-status/', '/guide/route-controls/', '/guide/account-and-data/', '/sitemap/', '/feed/', '/apps/', '/ecosystem/', '/about-developer/'].map(pageRoute);
  for (const section of ['white-label', 'developers', 'compare']) {
    routes.push(pageRoute(`/guide/${section}/`), ...folderRoutes(outDir, `guide/${section}`));
  }
  return [...routes, ...folderRoutes(outDir, 'ecosystem')];
}

function fingerprint(html: string): string {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (!main) throw new Error('Built page has no main content');
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '';
  const descriptionTag = html.match(/<meta\b(?=[^>]*\bname=(?:"description"|description))[^>]*>/i)?.[0] ?? '';
  const description = descriptionTag.match(/\bcontent=(?:"([^"]*)"|([^\s>]*))/i)?.[1] ?? '';
  const words = `${title} ${description} ${main}`
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[#\w]+;/g, ' ')
    .replace(/\s+/g, ' ').trim();
  return createHash('sha256').update(words).digest('hex').slice(0, 16);
}

/** Reads one built route and refuses a wrong canonical or a stray noindex, then returns its words fingerprint. A translation's leaves its dates out: its byline shows the very day the ledger records. */
function inspectRoute(outDir: string, locale: LocaleId, route: Route): string {
  const file = join(outDir, route.file);
  if (!existsSync(file)) throw new Error(`Missing built route: ${file}`);
  const html = readFileSync(file, 'utf8');
  const canonical = html.match(/<link[^>]*rel=(?:"canonical"|canonical)[^>]*>/)?.[0] ?? '';
  if (!canonical.includes(`href=${address(locale, route.path)}`) && !canonical.includes(`href="${address(locale, route.path)}"`)) throw new Error(`Canonical mismatch: ${address(locale, route.path)}`);
  if (html.includes('noindex')) throw new Error(`Unexpected noindex: ${route.path}`);
  return fingerprint(locale === DEFAULT_LOCALE ? html : html.replace(/<time\b[^>]*>[\s\S]*?<\/time>/gi, ' '));
}

/** The recorded pages of a language, checked against its build: right words, real past dates, no page missing or left over. */
function checkedRoutes(siteDir: string, locale: LocaleId, outDir: string): DatedRoute[] {
  const ledger = readLedger(siteDir, locale);
  const english = readLedger(siteDir, DEFAULT_LOCALE);
  const routes = listRoutes(outDir).map(route => {
    const words = inspectRoute(outDir, locale, route);
    const saved = ledger[route.path];
    if (!saved || saved.words !== words || !validDay(saved.updated)) {
      throw new Error(`${localeBase(locale)}${route.path.slice(1)}: page words/date differ from ${relative(siteDir, ledgerFile(siteDir, locale))}. Current words fingerprint: ${words}`);
    }
    if (locale !== DEFAULT_LOCALE && saved.source !== english[route.path]?.words) {
      throw new Error(`${localeBase(locale)}${route.path.slice(1)}: the English page changed after this translation. Bring the words up to date, then run: yarn ledger ${locale} <YYYY-MM-DD>`);
    }
    return {...route, changed: saved.updated};
  });
  if (Object.keys(ledger).length !== routes.length) throw new Error(`${relative(siteDir, ledgerFile(siteDir, locale))} includes a stale or missing route`);
  return routes;
}

/**
 * English: prints the page ledger the current build would need, for updating src/content/page-dates.json.
 * Another language: records its pages in i18n/<language>/page-dates.json. A page whose words changed takes the given day;
 * one that is not built yet is recorded without words, so the build still refuses it until this runs again.
 */
export function updateLedger({siteDir, outDir, locale, day}: SitePaths & {locale: LocaleId; day?: string}): string {
  const english = readLedger(siteDir, DEFAULT_LOCALE);
  if (locale === DEFAULT_LOCALE) {
    const next: Ledger = {};
    for (const route of listRoutes(outDir)) {
      next[route.path] = {updated: english[route.path]?.updated ?? 'SET-MEANINGFUL-CONTENT-DATE', words: inspectRoute(outDir, locale, route)};
    }
    return `${JSON.stringify(next, null, 2)}\n`;
  }
  if (!day || !validDay(day)) throw new Error(`Give the day these words were written: yarn ledger ${locale} <YYYY-MM-DD>, not in the future`);
  const file = ledgerFile(siteDir, locale);
  const saved: Ledger = existsSync(file) ? readLedger(siteDir, locale) : {};
  const folder = join(outDir, locale);
  const next = Object.fromEntries(Object.keys(english).map(path => {
    const route = pageRoute(path);
    const words = existsSync(join(folder, route.file)) ? inspectRoute(folder, locale, route) : '';
    const same = saved[path] !== undefined && saved[path].words === words && saved[path].source === english[path].words;
    return [path, {updated: same ? saved[path].updated : day, words, source: english[path].words}];
  }));
  writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
  return `${relative(siteDir, file)}: ${Object.keys(next).length} pages recorded, ${Object.values(next).filter(({words}) => !words).length} not built yet.\n`;
}

/** One sitemap for the whole site: every language's pages, each naming the same page in the other languages. */
function writeSitemap(siteDir: string, rootDir: string, locales: LocaleId[]): void {
  const links = (path: string): string => locales.length < 2 ? '' : alternates(locales)
    .map(([lang, id]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(address(id, path))}"/>`).join('');
  const urls = locales.flatMap(id => {
    const ledger = readLedger(siteDir, id);
    return listRoutes(join(rootDir, localeBase(id))).map(({path}) => `  <url><loc>${escapeXml(address(id, path))}</loc><lastmod>${ledger[path].updated}</lastmod>${links(path)}</url>`);
  });
  const names = locales.length < 2 ? '' : ' xmlns:xhtml="http://www.w3.org/1999/xhtml"';
  writeFileSync(join(rootDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${names}>\n${urls.join('\n')}\n</urlset>\n`);
}

const HREFLANG = /<link\b(?=[^>]*\shreflang=)[^>]*>/gi;

/** The 404 page names no address of its own: no canonical, no og:url and no other language, and it stays out of the index. */
function writeNotFound(outDir: string): void {
  const file = join(outDir, '404.html');
  if (!existsSync(file)) throw new Error('404.html missing from built output');
  const notFound = readFileSync(file, 'utf8')
    .replace(/<link\b(?=[^>]*\brel=(?:"canonical"|canonical))[^>]*>/gi, '')
    .replace(/<meta\b(?=[^>]*\bproperty=(?:"og:url"|og:url))[^>]*>/gi, '')
    .replace(HREFLANG, '')
    .replace('</head>', '<meta name="robots" content="noindex"></head>');
  if (!notFound.includes('name="robots" content="noindex"') || /<link\b[^>]*\brel=(?:"canonical"|canonical)/i.test(notFound) || /<meta\b[^>]*\bproperty=(?:"og:url"|og:url)/i.test(notFound) || notFound.search(HREFLANG) !== -1) {
    throw new Error('404.html index/canonical/hreflang contract failed');
  }
  writeFileSync(file, notFound);
}

function validDay(day: string | null): boolean {
  if (day === null) return true;
  const at = new Date(`${day}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(at.getTime()) && at.toISOString().slice(0, 10) === day && at <= new Date();
}

/** Writes a language's feed.xml, newest first: the dated items, then the first release-status update once it has a date. */
function writeFeed(siteDir: string, locale: LocaleId, outDir: string): void {
  const firstDate = readJson<{firstFeedPublicationDate: string | null}>(join(siteDir, 'src/content/publication.json')).firstFeedPublicationDate;
  const words = readWords(siteDir, locale, 'feed');
  const items = [...readJson<FeedItem[]>(join(siteDir, 'src/content/feed-items.json')), ...(firstDate ? [{id: 'first', date: firstDate, path: '/guide/release-status/'}] : [])]
    .sort((a, b) => b.date.localeCompare(a.date));
  if (!items.every(({date}) => validDay(date))) throw new Error('Invalid or future feed date');
  const stamp = (day: string): string => new Date(`${day}T00:00:00Z`).toUTCString();
  const entries = items.map(({id, date, path}) => {
    const text = (part: string): string => escapeXml(words[`discovery.feed.${id}.${part}`]);
    const link = address(locale, path);
    return `<item><title>${text('title')}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${stamp(date)}</pubDate><category>${text('category')}</category><description>${text('body')}</description></item>`;
  });
  const channel = (part: string): string => escapeXml(words[`discovery.feed.channel.${part}`]);
  writeFileSync(join(outDir, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${channel('title')}</title><link>${address(locale, '/feed/')}</link><description>${channel('description')}</description><language>${LOCALES[locale].htmlLang}</language><lastBuildDate>${stamp(items[0].date)}</lastBuildDate><atom:link href="${address(locale, '/feed.xml')}" rel="self" type="application/rss+xml"/>${entries.join('')}</channel></rss>\n`);
}

/**
 * Another language's folder: GitHub Pages answers every unknown address with the root 404 page, so that page fetches the
 * lines of the language it was asked for from here. The files under static/ are served once, from the root.
 */
function finishFolder(siteDir: string, locale: LocaleId, outDir: string): void {
  const shared = readWords(siteDir, locale, 'shared');
  const lines = Object.entries(shared).filter(([key]) => key.startsWith('notFound.'));
  const index = readWords(siteDir, locale, 'sitemap')['discovery.sitemap.title'];
  writeFileSync(join(outDir, 'not-found.json'), JSON.stringify({...Object.fromEntries(lines), index}));
  for (const name of readdirSync(join(siteDir, 'static'))) if (name !== 'img') rmSync(join(outDir, name), {recursive: true, force: true});
}

/**
 * Holds every built page of a language to its recorded words and date, then writes the site's sitemap.xml, the language's
 * feed.xml and the noindexed 404. Runs synchronously so a concurrent postBuild hook never reads a half-written file.
 */
export function verifyAndWriteSiteOutput({siteDir, outDir, locale}: SitePaths & {locale: LocaleId}): void {
  const routes = checkedRoutes(siteDir, locale, outDir);
  const rootDir = locale === DEFAULT_LOCALE ? outDir : dirname(resolve(outDir));
  // English is built first and clears the folder, so what stands there now is what the site will hold.
  writeSitemap(siteDir, rootDir, PUBLISHED.filter(id => id === locale || existsSync(join(rootDir, localeBase(id), 'index.html'))));
  writeNotFound(outDir);
  writeGuideQuestions(outDir, address(locale, '/guide/white-label/faq/'));
  if (locale === DEFAULT_LOCALE) writeNamedFiles(outDir);
  writeFeed(siteDir, locale, outDir);
  if (locale !== DEFAULT_LOCALE) finishFolder(siteDir, locale, outDir);
  if (!existsSync(join(rootDir, 'CNAME'))) throw new Error('CNAME missing from built output');
  process.stdout.write(`Verified ${routes.length} ${locale} routes, sitemap.xml, feed.xml and CNAME.\n`);
}
