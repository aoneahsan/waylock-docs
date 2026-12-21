import {createHash} from 'node:crypto';
import {existsSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const host = 'https://waylock-docs.aoneahsan.com';

type Route = {path: string; file: string};
type LedgerEntry = {updated: string; words: string};
type Ledger = Record<string, LedgerEntry>;
type SitePaths = {siteDir: string; outDir: string};

const escapeXml = (text: string): string => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

/** The pages inside one built folder: each subfolder's index.html, listed under its slashed URL. */
function folderRoutes(outDir: string, folder: string): Route[] {
  return readdirSync(join(outDir, folder), {withFileTypes: true})
    .filter(entry => entry.isDirectory() && existsSync(join(outDir, folder, entry.name, 'index.html')))
    .map(entry => ({path: `/${folder}/${entry.name}/`, file: `${folder}/${entry.name}/index.html`}));
}

/** Every indexable page, in the one URL form GitHub Pages serves without a hop: `/x/` from `x/index.html`. */
function listRoutes(outDir: string): Route[] {
  const page = (path: string): Route => ({path, file: path === '/' ? 'index.html' : `${path.slice(1)}index.html`});
  const routes: Route[] = ['/', '/guide/release-status/', '/guide/route-controls/', '/guide/account-and-data/', '/sitemap/', '/feed/', '/apps/', '/ecosystem/', '/about-developer/'].map(page);
  for (const section of ['white-label', 'developers', 'compare']) {
    routes.push(page(`/guide/${section}/`), ...folderRoutes(outDir, `guide/${section}`));
  }
  return routes;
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

/** Reads one built route and refuses a wrong canonical or a stray noindex, then returns its words fingerprint. */
function inspectRoute(outDir: string, route: Route): string {
  const file = join(outDir, route.file);
  if (!existsSync(file)) throw new Error(`Missing built route: ${file}`);
  const html = readFileSync(file, 'utf8');
  const canonical = html.match(/<link[^>]*rel=(?:"canonical"|canonical)[^>]*>/)?.[0] ?? '';
  if (!canonical.includes(`href=${host}${route.path}`) && !canonical.includes(`href="${host}${route.path}"`)) throw new Error(`Canonical mismatch: ${route.path}`);
  if (html.includes('noindex')) throw new Error(`Unexpected noindex: ${route.path}`);
  return fingerprint(html);
}

/** Prints the page ledger the current build would need, for updating src/content/page-dates.json after a words change. */
export function printLedger({siteDir, outDir}: SitePaths): void {
  const ledger = readJson<Ledger>(join(siteDir, 'src/content/page-dates.json'));
  const next: Record<string, {updated: string; words: string}> = {};
  for (const route of listRoutes(outDir)) {
    next[route.path] = {updated: ledger[route.path]?.updated ?? 'SET-MEANINGFUL-CONTENT-DATE', words: inspectRoute(outDir, route)};
  }
  process.stdout.write(`${JSON.stringify(next, null, 2)}\n`);
}

function writeSitemap(outDir: string, routes: Array<Route & {changed: string}>): void {
  const urls = routes.map(route => `  <url><loc>${escapeXml(host + route.path)}</loc><lastmod>${route.changed}</lastmod></url>`);
  writeFileSync(join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
}

function writeNotFound(outDir: string): void {
  const file = join(outDir, '404.html');
  if (!existsSync(file)) throw new Error('404.html missing from built output');
  const notFound = readFileSync(file, 'utf8')
    .replace(/<link\b(?=[^>]*\brel=(?:"canonical"|canonical))[^>]*>/gi, '')
    .replace(/<meta\b(?=[^>]*\bproperty=(?:"og:url"|og:url))[^>]*>/gi, '')
    .replace('</head>', '<meta name="robots" content="noindex"></head>');
  if (!notFound.includes('name="robots" content="noindex"') || /<link\b[^>]*\brel=(?:"canonical"|canonical)/i.test(notFound) || /<meta\b[^>]*\bproperty=(?:"og:url"|og:url)/i.test(notFound)) {
    throw new Error('404.html index/canonical contract failed');
  }
  writeFileSync(file, notFound);
}

type FeedItem = {date: string; path: string; category: string; title: string; body: string};

function validDay(day: string | null): boolean {
  if (day === null) return true;
  const at = new Date(`${day}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(at.getTime()) && at.toISOString().slice(0, 10) === day && at <= new Date();
}

function feedItemXml(item: FeedItem): string {
  const link = `${host}${item.path}`;
  return `<item><title>${escapeXml(item.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${new Date(`${item.date}T00:00:00Z`).toUTCString()}</pubDate><category>${escapeXml(item.category)}</category><description>${escapeXml(item.body)}</description></item>`;
}

/** Writes feed.xml newest first: the guide-home update, the developer launch, then the first release-status update once it has a date. */
function writeFeed({siteDir, outDir}: SitePaths): void {
  const firstDate = readJson<{firstFeedPublicationDate: string | null}>(join(siteDir, 'src/content/publication.json')).firstFeedPublicationDate;
  const first = readJson<Omit<FeedItem, 'date' | 'path'>>(join(siteDir, 'src/content/feed-item-en-GB.json'));
  const developers = readJson<FeedItem>(join(siteDir, 'src/content/feed-item-developers-en-GB.json'));
  const home = readJson<FeedItem>(join(siteDir, 'src/content/feed-item-home-en-GB.json'));
  if (!validDay(firstDate) || !validDay(developers.date) || !validDay(home.date)) throw new Error('Invalid or future feed date');
  const items: FeedItem[] = [home, developers, ...(firstDate ? [{...first, date: firstDate, path: '/guide/release-status/'}] : [])]
    .sort((a, b) => b.date.localeCompare(a.date));
  const newest = new Date(`${items[0].date}T00:00:00Z`).toUTCString();
  const rss = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Waylock guide updates</title><link>${host}/feed/</link><description>Dated changes to Waylock's public guides and release status.</description><language>en-GB</language><lastBuildDate>${newest}</lastBuildDate><atom:link href="${host}/feed.xml" rel="self" type="application/rss+xml"/>${items.map(feedItemXml).join('')}</channel></rss>\n`;
  writeFileSync(join(outDir, 'feed.xml'), rss);
}

/**
 * Holds every built page to its recorded words and date, then writes sitemap.xml, feed.xml and the noindexed 404.
 * Runs synchronously so a concurrent postBuild hook never reads a half-written file.
 */
export function verifyAndWriteSiteOutput({siteDir, outDir}: SitePaths): void {
  const ledger = readJson<Ledger>(join(siteDir, 'src/content/page-dates.json'));
  const routes = listRoutes(outDir).map(route => {
    const words = inspectRoute(outDir, route);
    const saved = ledger[route.path];
    if (!saved || saved.words !== words || !/^\d{4}-\d{2}-\d{2}$/.test(saved.updated) || new Date(saved.updated) > new Date()) {
      throw new Error(`${route.path}: page words/date differ from src/content/page-dates.json. Current words fingerprint: ${words}`);
    }
    return {...route, changed: saved.updated};
  });
  if (Object.keys(ledger).length !== routes.length) throw new Error('page-dates.json includes a stale or missing route');
  writeSitemap(outDir, routes);
  writeNotFound(outDir);
  writeFeed({siteDir, outDir});
  if (!existsSync(join(outDir, 'CNAME'))) throw new Error('CNAME missing from built output');
  process.stdout.write(`Verified ${routes.length} routes, sitemap.xml, feed.xml and CNAME.\n`);
}
