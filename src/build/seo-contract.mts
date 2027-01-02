/**
 * Build-output SEO contract for build/, run after `docusaurus build` (`yarn seo:contract`). Not a postBuild hook:
 * hooks run concurrently, so redirect pages and sitemap.xml may not exist yet when one runs.
 * Usage: node src/build/seo-contract.mts [buildDir]
 */
import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {findRetiredWords} from './content-lint.ts';
import {contentPolicy} from './content-policy.mts';
import {DEFAULT_LOCALE, LOCALES, PUBLISHED, alternates, localeBase, pagePath, websiteHref, type LocaleId} from '../i18n/locales.ts';

const host = 'https://waylock-docs.aoneahsan.com';
const siteDir = fileURLToPath(new URL('../..', import.meta.url));
const outDir = process.argv[2] ?? join(siteDir, 'build');
const ownedHost = /(^|\.)(aoneahsan\.com|zaions\.com|trizlink\.com|lifewellapp\.com|playrentparty\.com|nativeupdate\.com|emporacommerce\.com)$/;
// Waylock's own API host (the developer guides link its OpenAPI document) is ours, so it stays followed.
const ownedApi = /^tmaycqghtpbonstmonjd\.supabase\.co$/;
const ownedPath = /^https:\/\/(www\.)?(github\.com\/aoneahsan|linkedin\.com\/in\/aoneahsan|npmjs\.com\/(~aoneahsan|package\/(strata-storage|capacitor-auth-manager)))(\/|$)/;
const personSameAs = ['https://github.com/aoneahsan', 'https://www.linkedin.com/in/aoneahsan', 'https://orcid.org/0009-0006-2311-8687'];
const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// Internal search results are noindex by design: a results page is not content (src/theme/SearchPage).
const searchRoute = '/search/';
const questionsRoute = '/guide/white-label/faq/';
/** The one name of this site and the owner's own words, written out again here so that a slip in the config shows. */
const siteName = 'Waylock guides';
const ownerKeywords = 'ahsan, ahsan mahmood, a1, aone, aoneahsan, a1ahsan, zaions, aoneahsan.com, zaions.com, ahsan projects, zaions projects, zaions products, ahsan products';
const zaionsNames = ['Zaions products', 'Zaions projects'];
type Product = {id: string; url: string; category: string};
const products = (JSON.parse(readFileSync(join(siteDir, 'src/data/ecosystem.json'), 'utf8')) as {products: Product[]}).products;

const failures: string[] = [];
const fail = (where: string, message: string): void => {failures.push(`${where}: ${message}`);};
type Node = Record<string, unknown>;

function htmlFiles(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return name === 'assets' ? [] : htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

/** Attributes of one tag, quoted or (as the minifier writes them) unquoted. */
function attributes(tag: string): Record<string, string> {
  const found: Record<string, string> = {};
  // Strip only a self-closing ` />`: the minifier writes unquoted values such as href=/ecosystem/ that end in a slash.
  const inner = tag.replace(/^<[\w-]+/, '').replace(/>$/, '').replace(/\s\/$/, '');
  for (const [, name, double, single, bare] of inner.matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    found[name.toLowerCase()] = double ?? single ?? bare ?? '';
  }
  return found;
}
const tags = (html: string, name: string) => [...html.matchAll(new RegExp(`<${name}\\b(?:"[^"]*"|'[^']*'|[^'">])*>`, 'gi'))].map(([tag]) => tag);

/** The words a person sees: hidden, inert, display:none, noscript, script, style, svg and template content removed. */
function visibleText(html: string): string {
  const body = html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;
  const tag = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
  const stack: Array<{name: string; hidden: boolean}> = [];
  let hiddenDepth = 0;
  let out = '';
  let last = 0;
  for (let match = tag.exec(body); match; match = tag.exec(body)) {
    if (hiddenDepth === 0) out += body.slice(last, match.index);
    last = tag.lastIndex;
    const [, closing, rawName, attrs = ''] = match;
    if (!rawName) continue;
    const name = rawName.toLowerCase();
    if (closing) {
      const at = stack.map(entry => entry.name).lastIndexOf(name);
      if (at === -1) continue;
      for (const entry of stack.splice(at)) if (entry.hidden) hiddenDepth -= 1;
      out += ' ';
      continue;
    }
    if (voidTags.has(name) || /\/\s*$/.test(attrs)) continue;
    const found = attributes(`<x${attrs}>`);
    const hidden = ['script', 'style', 'svg', 'template', 'noscript'].includes(name) || 'hidden' in found || 'inert' in found
      || /display\s*:\s*none|visibility\s*:\s*hidden/i.test(found.style ?? '');
    stack.push({name, hidden});
    if (hidden) hiddenDepth += 1;
    out += ' ';
  }
  if (hiddenDepth === 0) out += body.slice(last);
  return out.replace(/&[#\w]+;/g, ' ').replace(/\s+/g, ' ').trim();
}
/** Words as the language itself counts them: Chinese and Japanese put no spaces between theirs. */
const wordCount = (text: string, locale: LocaleId = DEFAULT_LOCALE) => locale === DEFAULT_LOCALE
  ? text.split(' ').filter(word => /[a-z0-9]/i.test(word)).length
  : [...new Intl.Segmenter(locale, {granularity: 'word'}).segment(text)].filter(part => part.isWordLike).length;
const words = (locale: LocaleId, file: string) => JSON.parse(readFileSync(join(siteDir, 'i18n', locale, 'words', `${file}.json`), 'utf8')) as Record<string, string>;

function jsonLd(html: string, where: string): Node[] {
  const nodes: Node[] = [];
  for (const [, raw] of html.matchAll(/<script\b[^>]*\btype=(?:"application\/ld\+json"|application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(raw) as Node;
      nodes.push(...(Array.isArray(data['@graph']) ? data['@graph'] as Node[] : [data]));
    } catch {
      fail(where, 'an ld+json block does not parse');
    }
  }
  return nodes;
}

function checkLinks(html: string, where: string): void {
  for (const anchor of tags(html, 'a')) {
    const {href = '', rel = ''} = attributes(anchor);
    if (!/^https?:\/\//.test(href)) continue;
    const owned = ownedHost.test(new URL(href).hostname) || ownedApi.test(new URL(href).hostname) || ownedPath.test(href);
    if (owned && /nofollow|ugc|sponsored/.test(rel)) fail(where, `our own link is not followed: ${href}`);
    if (owned && /noreferrer/.test(rel)) fail(where, `our own link hides where its reader came from: ${href}`);
    if (!owned && !/nofollow/.test(rel)) fail(where, `third-party link without nofollow: ${href}`);
  }
}

function checkHome(html: string, nodes: Node[], locale: LocaleId): void {
  const where = localeBase(locale);
  const home = words(locale, 'home');
  const main = html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? '';
  const text = visibleText(`<body>${main}</body>`);
  if (wordCount(text, locale) < 500) fail(where, `the docs home shows ${wordCount(text, locale)} visible words in its main content (needs 500)`);
  const intro = main.match(/<div\b[^>]*\bid=(?:"home-intro"|home-intro)[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? '';
  const introWords = wordCount(visibleText(`<body>${intro}</body>`), locale);
  // Another language says the same in more or fewer words; the words check holds it to the English text, so only the floor differs.
  const [least, most] = locale === DEFAULT_LOCALE ? [150, 250] : [100, 400];
  if (introWords < least || introWords > most) fail(where, `the intro is ${introWords} words (${least}-${most})`);
  // The page's text has every space folded to a plain one; French writes narrow no-break ones, so the words are folded alike.
  const shows = (phrase: string) => text.includes(phrase.replace(/\s+/g, ' ').trim());
  for (const phrase of [home['home.start.heading'], home['home.popular.heading'], words(locale, 'shared')['guide.byline'].split('{date}')[0].trim(), home['home.questions.heading']]) if (!shows(phrase)) fail(where, `"${phrase}" is not visible`);
  const steps = main.match(/<ol\b[^>]*\bid=(?:"start-here-steps"|start-here-steps)[\s\S]*?<\/ol>/)?.[0] ?? '';
  const stepCount = (steps.match(/<li\b/g) ?? []).length;
  if (stepCount < 3 || stepCount > 5) fail(where, `"Start here" has ${stepCount} steps (3-5)`);
  const guides = main.match(/<ul\b[^>]*\bid=(?:"popular-guides"|popular-guides)[\s\S]*?<\/ul>/)?.[0] ?? '';
  const guideCount = (guides.match(/<li\b/g) ?? []).length;
  if (guideCount < 8 || guideCount > 12) fail(where, `"Popular guides" has ${guideCount} links (8-12)`);
  const faq = nodes.find(node => node['@type'] === 'FAQPage');
  const questions = (faq?.mainEntity as Array<{name: string}> | undefined) ?? [];
  if (questions.length < 4 || questions.length > 6) fail(where, `FAQPage has ${questions.length} questions (4-6)`);
  for (const {name} of questions) if (!shows(name)) fail(where, `FAQ question not visible on the page: ${name}`);
  for (const path of ['/plans', '/download']) if (!main.includes(websiteHref(`https://waylock.aoneahsan.com${path}`, locale))) fail(where, `the body does not link the website's ${path}`);
}

/** /about-developer/: an AboutPage about the publisher, the followed portfolio button, and only real, past dates in order. */
function checkAbout(html: string, nodes: Node[], where: string): void {
  const page = nodes.find(node => node['@type'] === 'AboutPage');
  if (!page || (page.mainEntity as {'@id'?: string} | undefined)?.['@id'] !== 'https://aoneahsan.com/#person') fail(where, 'no AboutPage whose mainEntity is the publisher Person');
  if (!nodes.some(node => node['@type'] === 'BreadcrumbList')) fail(where, 'no BreadcrumbList');
  const main = html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? '';
  const button = tags(main, 'a').map(attributes).find(found => found.href === 'https://aoneahsan.com/');
  if (!button || button.target !== '_blank' || button.rel !== 'noopener') fail(where, 'the portfolio button is not a followed new-tab link to https://aoneahsan.com/');
  // The page is about a person and a product in progress: no publication date may be claimed anywhere on it.
  if (/datePublished/.test(html)) fail(where, 'a datePublished is claimed');
  const days = tags(main, 'time').map(attributes).map(found => found.datetime ?? '').filter(day => day);
  const stops = days.slice(1);
  if (stops.length < 5) fail(where, `only ${stops.length} dated journey stops`);
  for (const day of days) if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || new Date(`${day}T00:00:00Z`) > new Date()) fail(where, `date ${day} is malformed or in the future`);
  if ([...stops].sort().join() !== stops.join()) fail(where, 'journey stops are out of date order');
}

/** What makes a page one language's: its own lang and direction, and the same page named in every published language. */
function checkLanguage(html: string, head: string, route: string, locale: LocaleId): void {
  const {htmlLang, direction} = LOCALES[locale];
  const root = attributes(tags(html, 'html')[0] ?? '<html>');
  if (root.lang !== htmlLang || root.dir !== direction) fail(route, `html is lang=${root.lang} dir=${root.dir}, needs ${htmlLang} ${direction}`);
  const found = tags(head, 'link').map(attributes).filter(({rel, hreflang}) => rel === 'alternate' && hreflang).map(({hreflang, href}) => `${hreflang} ${href}`).sort();
  const wanted = alternates().map(([lang, id]) => `${lang} ${host}${localeBase(id)}${pagePath(route).slice(1)}`).sort();
  if (!found.some(line => line.startsWith('en '))) fail(route, 'hreflang does not name English as "en"');
  if (found.join() !== wanted.join()) fail(route, `hreflang must name exactly ${wanted.join(', ')}`);
  const locales = (name: string) => tags(head, 'meta').map(attributes).filter(({property}) => property === name).map(({content}) => content);
  const own = locales('og:locale');
  const others = locales('og:locale:alternate');
  if (own.length !== 1 || own[0] !== LOCALES[locale].og || others.length !== PUBLISHED.length - 1) fail(route, `og:locale is ${own.join(', ')} with ${others.length} alternates`);
  for (const id of [...own, ...others]) if (!/^[a-z]{2}_[A-Z]{2}$/.test(id)) fail(route, `og:locale ${id} has no region`);
  for (const [, language] of html.matchAll(/"inLanguage":"([^"]+)"/g)) if (language !== htmlLang) fail(route, `JSON-LD says inLanguage ${language}`);
}

/** Who the site and its owner are, said the same way on every page. */
function checkIdentity(head: string, nodes: Node[], where: string): void {
  const meta = (name: string) => tags(head, 'meta').map(attributes).filter(found => (found.name ?? found.property) === name).map(({content}) => content).join(' + ');
  if (meta('og:site_name') !== siteName) fail(where, `og:site_name is "${meta('og:site_name')}"`);
  if (nodes.find(node => node['@type'] === 'WebSite' && String(node['@id']).endsWith('#website'))?.name !== siteName) fail(where, `the WebSite node is not named ${siteName}`);
  if (meta('author') !== 'Ahsan Mahmood (aoneahsan)') fail(where, `the author tag is "${meta('author')}"`);
  if (!meta('keywords').endsWith(`, ${ownerKeywords}`) || meta('keywords').split(ownerKeywords).length !== 2) fail(where, "the keywords tag does not end with the owner's list, once");
  const zaions = nodes.find(node => node['@id'] === 'https://zaions.com/#organization');
  if (JSON.stringify(zaions?.alternateName) !== JSON.stringify(zaionsNames)) fail(where, "the Zaions Organization lacks the owner profile's alternateName");
}

/** The buyers' questions: one FAQPage, in the page's own language, holding each heading and the answer under it. */
function checkQuestions(html: string, nodes: Node[], where: string): void {
  const flat = (text: string) => text.replace(/&(?:quot|apos|amp|nbsp|#\w+);|["'&]/g, ' ').replace(/\s+/g, ' ').trim();
  const guide = html.match(/<article\b[\s\S]*?<\/article>/)?.[0].replace(/<a\b[^>]*\bhash-link\b[^>]*>[\s\S]*?<\/a>/g, '') ?? '';
  const headings = [...guide.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map(([, text]) => flat(text.replace(/<[^>]+>/g, '')));
  const asked = (nodes.find(node => node['@type'] === 'FAQPage')?.mainEntity as Array<{name: string; acceptedAnswer: {text: string}}> | undefined) ?? [];
  if (!headings.length || asked.map(({name}) => flat(name)).join('|') !== headings.join('|')) fail(where, `FAQPage holds ${asked.length} of the ${headings.length} questions on the page`);
  const shown = flat(guide.replace(/<span class=(?:"sr-only"|sr-only)>[\s\S]*?<\/span>/g, '').replace(/<\/(?:p|li|h2)>/g, ' ').replace(/<[^>]+>/g, ''));
  for (const {name, acceptedAnswer} of asked) if (!acceptedAnswer.text || !shown.includes(flat(acceptedAnswer.text))) fail(where, `the FAQPage answer to "${name}" is not what the page says`);
}

/** /ecosystem/<id>/: about that product and no other, in three crumbs, with a followed way to its own site. */
function checkProduct(html: string, nodes: Node[], route: string): void {
  const product = products.find(({id}) => pagePath(route) === `/ecosystem/${id}/`);
  if (!product) {fail(route, 'is not a product of the roster'); return;}
  const isPerson = product.category === 'portfolio';
  const about = isPerson ? 'https://aoneahsan.com/#person' : `${host}${route}#product`;
  if ((nodes.find(node => node['@id'] === `${host}${route}#webpage`)?.mainEntity as {'@id'?: string} | undefined)?.['@id'] !== about) fail(route, `no WebPage about ${about}`);
  if (nodes.some(node => node['@type'] === 'SoftwareApplication' && node.url === product.url) === isPerson) fail(route, isPerson ? 'his own site is called an application' : 'no SoftwareApplication for the product');
  const crumbs = nodes.filter(node => node['@type'] === 'BreadcrumbList');
  if (crumbs.length !== 1 || (crumbs[0].itemListElement as unknown[]).length !== 3) fail(route, 'needs one BreadcrumbList of three steps');
  const main = html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? '';
  if ((main.match(/<h1\b/g) ?? []).length !== 1 || (main.match(/<h2\b/g) ?? []).length !== 3) fail(route, 'needs one title and three questions');
  if (!tags(main, 'a').map(attributes).some(({href, rel}) => href === product.url && rel === 'noopener')) fail(route, `no followed link to ${product.url}`);
}

/** Every language holds the same pages, the feed names its language, and seo/finish.mjs is told of the same list. */
function checkLanguages(canonicals: ReadonlySet<string>, titles: Map<string, string>): void {
  const paths = (id: LocaleId): string[] => [...canonicals].map(url => url.slice(host.length)).filter(path => id === DEFAULT_LOCALE ? pagePath(path) === path : path.startsWith(localeBase(id))).map(pagePath).sort();
  const english = paths(DEFAULT_LOCALE);
  for (const id of PUBLISHED) {
    if (paths(id).join() !== english.join()) fail(localeBase(id), 'does not hold the same pages as English');
    const feed = join(outDir, localeBase(id), 'feed.xml');
    if (!existsSync(feed) || !readFileSync(feed, 'utf8').includes(`<language>${LOCALES[id].htmlLang}</language>`)) fail(`${localeBase(id)}feed.xml`, 'is missing or names another language');
    if (id !== DEFAULT_LOCALE) for (const path of english) {
      const own = titles.get(localeBase(id) + path.slice(1));
      if (own !== undefined && own === titles.get(path)) fail(localeBase(id) + path.slice(1), `has the English title and description: ${own.slice(0, 80)}`);
    }
  }
  for (const id of Object.keys(LOCALES) as LocaleId[]) if (!PUBLISHED.includes(id) && existsSync(join(outDir, id))) fail(localeBase(id), 'is built but not published');
  const facts = (JSON.parse(readFileSync(join(siteDir, 'seo/project.seo.json'), 'utf8')) as {locales: string[]}).locales;
  if (facts.join() !== PUBLISHED.join()) fail('seo/project.seo.json', `"locales" must be ${JSON.stringify(PUBLISHED)}, the published list`);
}

function run(): void {
  if (!existsSync(join(outDir, 'index.html'))) throw new Error(`No build at ${outDir}; run docusaurus build first`);
  const config = readFileSync(join(siteDir, 'docusaurus.config.ts'), 'utf8');
  if (!/trailingSlash:\s*true/.test(config)) fail('docusaurus.config.ts', 'trailingSlash must be true on GitHub Pages');
  if (!/onBrokenLinks:\s*'throw'/.test(config)) fail('docusaurus.config.ts', "onBrokenLinks must be 'throw'");
  const sitemap = readFileSync(join(outDir, 'sitemap.xml'), 'utf8');
  const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc));
  const canonicals = new Set<string>();
  const titles = new Map<string, string>();
  const crumbs: Array<{route: string; item: string}> = [];
  for (const file of htmlFiles(outDir)) {
    const rel = relative(outDir, file).replaceAll('\\', '/');
    const html = readFileSync(file, 'utf8');
    const head = html.match(/<head>([\s\S]*?)<\/head>/i)?.[1] ?? '';
    const robots = tags(head, 'meta').map(attributes).find(found => found.name === 'robots')?.content ?? '';
    const policy = head.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/);
    if (policy?.[1] !== contentPolicy(html)) fail(rel, 'the Content-Security-Policy tag is missing or does not match the inline scripts');
    else if (head.search(/<(?:script|style|link)\b/i) < (policy.index ?? 0)) fail(rel, 'something loads before the Content-Security-Policy tag');
    const locale = PUBLISHED.find(id => id !== DEFAULT_LOCALE && rel.startsWith(`${id}/`)) ?? DEFAULT_LOCALE;
    if (rel === '404.html' || rel === `${locale}/404.html`) {
      if (!/noindex/.test(robots)) fail(`/${rel}`, 'the 404 page is not noindex');
      if (tags(html, 'link').some(tag => 'hreflang' in attributes(tag))) fail(`/${rel}`, 'the 404 page names other languages (hreflang)');
      continue;
    }
    if (!rel.endsWith('index.html')) {fail(rel, 'a flat .html page makes a second, slashless URL (trailingSlash: true writes x/index.html)'); continue;}
    const route = `/${rel.slice(0, -'index.html'.length)}`;
    if (/<meta[^>]*http-equiv=(?:"refresh"|refresh)/i.test(head)) continue;
    const page = pagePath(route);
    if (page === searchRoute) {
      if (!/noindex/.test(robots)) fail(route, 'internal search results should be noindex');
      continue;
    }
    if (/noindex/i.test(robots) || /noindex/i.test(head)) fail(route, 'noindex on a public page');
    if (page.startsWith('/guide/tags/')) fail(route, 'a tag page is built again (tags are retired, SA-P32)');
    if ((head.match(/<title\b/g) ?? []).length !== 1) fail(route, 'needs exactly one <title>');
    if (tags(head, 'meta').map(attributes).filter(found => found.name === 'description').length !== 1) fail(route, 'needs exactly one meta description');
    const canonical = tags(head, 'link').map(attributes).filter(found => found.rel === 'canonical').map(found => found.href);
    if (canonical.length !== 1 || canonical[0] !== `${host}${route}`) fail(route, `canonical must be exactly ${host}${route}, found ${canonical.join(', ') || 'none'}`);
    canonicals.add(`${host}${route}`);
    checkLanguage(html, head, route, locale);
    titles.set(route, `${head.match(/<title[^>]*>([^<]*)/)?.[1] ?? ''} | ${tags(head, 'meta').map(attributes).find(found => found.name === 'description')?.content ?? ''}`);
    const nodes = jsonLd(html, route);
    if (nodes.some(node => JSON.stringify(node).includes('SearchAction'))) fail(route, 'SearchAction in JSON-LD');
    const person = nodes.find(node => node['@id'] === 'https://aoneahsan.com/#person');
    const sameAs = (person?.sameAs as string[] | undefined) ?? [];
    if (!person || personSameAs.some(url => !sameAs.includes(url))) fail(route, 'no publisher Person with sameAs');
    if (!nodes.some(node => node['@type'] === 'Organization' && node.name === 'Zaions')) fail(route, 'no Zaions Organization');
    checkIdentity(head, nodes, route);
    for (const node of nodes) if (node['@type'] === 'BreadcrumbList') crumbs.push(...(node.itemListElement as Array<{item: string}>).map(({item}) => ({route, item})));
    if (nodes.filter(node => node['@type'] === 'FAQPage').length > 1) fail(route, 'has more than one FAQPage');
    if (page === questionsRoute) checkQuestions(html, nodes, route);
    if (page.startsWith('/ecosystem/') && page !== '/ecosystem/') checkProduct(html, nodes, route);
    if (page === '/ecosystem/') for (const {id} of products) if (!tags(html, 'a').some(a => attributes(a).href === `${route}${id}/`)) fail(route, `does not link ${route}${id}/`);
    const app = nodes.find(node => node['@type'] === 'SoftwareApplication' && node['@id'] === 'https://waylock.aoneahsan.com/#app');
    const offers = (app?.offers as Array<{price?: string; priceCurrency?: string}> | undefined) ?? [];
    if (!app || !offers.length || offers.some(offer => !offer.price || offer.priceCurrency !== 'USD')) fail(route, 'no SoftwareApplication with real offers');
    if (!nodes.some(node => node['@type'] === 'WebSite')) fail(route, 'no WebSite JSON-LD');
    const block = html.match(/<section\b[^>]*data-ecosystem[\s\S]*?<\/section>/)?.[0] ?? '';
    const siblings = new Set(tags(block, 'a').map(a => attributes(a).href ?? '').filter(href => /^https:/.test(href)).map(href => new URL(href).host));
    if (siblings.size < 8 || [...siblings].some(found => found.startsWith('waylock'))) fail(route, `the "More from Zaions" block links ${siblings.size} sibling hosts (8-12, never Waylock)`);
    if (page !== '/ecosystem/' && tags(block, 'a').filter(a => /\/ecosystem\/[^/]+\/$/.test(attributes(a).href ?? '')).length < 8) fail(route, 'the "More from Zaions" cards do not link the product pages');
    const footer = html.match(/<footer\b[\s\S]*<\/footer>/)?.[0] ?? '';
    // 'raise indexing odds', part 3: the aoneahsan.com project page, followed (the link-law check above refuses nofollow).
    for (const target of [...['/', '/plans', '/download'].map(path => websiteHref(`https://waylock.aoneahsan.com${path}`, locale)), `${localeBase(locale)}ecosystem/`, `${localeBase(locale)}about-developer/`, 'https://aoneahsan.com/projects/com.aoneahsan.waylock']) {
      if (!tags(footer, 'a').some(a => attributes(a).href === target)) fail(route, `the footer does not link ${target}`);
    }
    if (!visibleText(footer).includes(words(locale, 'site')['footer.credit'])) fail(route, 'the footer credit is missing');
    checkLinks(html, route);
    if (page === '/') checkHome(html, nodes, locale);
    if (page === '/about-developer/') checkAbout(html, nodes, route);
  }
  checkLanguages(canonicals, titles);
  for (const {path, found} of findRetiredWords(outDir, ['.'])) fail(path, `says "${found}", which was retired when Waylock opened to everyone`);
  for (const {route, item} of crumbs) if (!canonicals.has(item)) fail(route, `breadcrumb data names ${item}, which is not a page's own address`);
  for (const id of PUBLISHED) for (const product of products) if (!canonicals.has(`${host}${localeBase(id)}ecosystem/${product.id}/`)) fail(`${localeBase(id)}ecosystem/${product.id}/`, 'the product has no page');
  const named = new Set([...sitemap.matchAll(/hreflang="([^"]+)"/g)].map(([, lang]) => lang));
  if ([...named].sort().join() !== [...PUBLISHED, 'x-default'].sort().join()) fail('sitemap.xml', `hreflang names ${[...named].join(', ')}`);
  if ((JSON.parse(readFileSync(join(outDir, 'site.webmanifest'), 'utf8')) as {name: string}).name !== siteName) fail('site.webmanifest', `is not named ${siteName}`);
  for (const file of ['llms.txt', 'llms-full.txt']) if (!readFileSync(join(outDir, file), 'utf8').startsWith(`# ${siteName}\n`)) fail(file, `does not open with "# ${siteName}"`);
  for (const loc of listed) if (!canonicals.has(loc)) fail('sitemap.xml', `${loc} is not a built, indexable, self-canonical page`);
  for (const canonical of canonicals) if (!listed.has(canonical)) fail('sitemap.xml', `${canonical} is missing`);
  const removed = JSON.parse(readFileSync(join(siteDir, 'src/build/seo-removed-paths.json'), 'utf8')) as {paths: string[]};
  for (const path of removed.paths) {
    const file = join(outDir, path, 'index.html');
    if (!existsSync(file) || !/http-equiv=(?:"refresh"|refresh)/.test(readFileSync(file, 'utf8'))) fail(path, 'a removed URL has no redirect');
  }
  if (!/^User-agent: GPTBot$/m.test(readFileSync(join(outDir, 'robots.txt'), 'utf8'))) fail('robots.txt', 'the AI crawlers are not named');
  const llms = readFileSync(join(outDir, 'llms.txt'), 'utf8');
  for (const [, url] of llms.matchAll(/\((https:\/\/waylock-docs\.aoneahsan\.com\/[^)#]*)\)/g)) if (!url.endsWith('/') && !/\.\w+$/.test(url)) fail('llms.txt', `slashless guide URL ${url}`);
  const builder = llms.match(/^## Who builds it\n([\s\S]*?)(?=^## )/m)?.[1] ?? '';
  for (const address of ['https://aoneahsan.com', 'https://zaions.com']) if (!builder.split(/\s/).includes(address)) fail('llms.txt', `"Who builds it" does not name ${address}`);
  if (failures.length) {
    process.stderr.write(`SEO contract failed (${failures.length}):\n${failures.map(line => `  - ${line}`).join('\n')}\n`);
    // Not exit(): that cuts a long list short when it goes to a pipe.
    process.exitCode = 1;
    return;
  }
  process.stdout.write(`SEO contract passed: ${canonicals.size} indexable pages in ${PUBLISHED.length} language${PUBLISHED.length === 1 ? '' : 's'}, sitemap equal to canonicals.\n`);
}

run();
