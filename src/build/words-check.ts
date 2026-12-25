import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {DEFAULT_LOCALE, type LocaleId} from '../i18n/locales';
import {guidesDir, readWords, wordsDir, type Words} from '../i18n/files';
import {guideShape} from './guide-shape';
import names from './untranslated-names.json';

/** The letters each language writes in; the others share ours. */
const SCRIPT: Partial<Record<LocaleId, RegExp>> = {
  'zh-Hans': /\p{Script=Han}/u, hi: /\p{Script=Devanagari}/u, ar: /\p{Script=Arabic}/u, ur: /\p{Script=Arabic}/u, ru: /\p{Script=Cyrillic}/u,
  ja: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u,
};
/** Kept as it is in every language; the two words a reader sees are translated. */
const FIXED_FRONT = ['id', 'slug', 'sidebar_position'];
// Kept beside the guides but never built (docusaurus.config.ts, docs.exclude).
const UNBUILT = /^(?:PACKAGES\.md|features\/|search-consoles\/)/;

const markdownFiles = (dir: string): string[] => !existsSync(dir) ? [] : readdirSync(dir, {recursive: true, encoding: 'utf8'})
  .map(name => name.replaceAll('\\', '/')).filter(name => name.endsWith('.md') && !UNBUILT.test(name)).sort();
const catalogues = (siteDir: string, locale: LocaleId): string[] => {
  const dir = wordsDir(siteDir, locale);
  return existsSync(dir) ? readdirSync(dir).filter(name => name.endsWith('.json')).map(name => name.slice(0, -5)).sort() : [];
};

/** What differs between two lists, whatever their order: a sentence may name two links the other way round. */
function difference(source: string[], translated: string[]): string[] {
  const left = [...translated];
  const lost = source.filter(item => {
    const at = left.indexOf(item);
    if (at === -1) return true;
    left.splice(at, 1);
    return false;
  });
  return [...lost.map(item => `lost ${item}`), ...left.map(item => `added ${item}`)].map(item => item.replace(/\s+/g, ' ').slice(0, 90));
}

const NAMES = new RegExp(`(?<![\\p{L}\\p{N}])(?:${[...names].sort((a, b) => b.length - a.length).map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}])`, 'gu');

/** The words left once code, addresses, tags, placeholders, product names and abbreviations are taken out. */
const ownWords = (text: string): string[] => (text.replace(/`[^`]*`|\]\([^)]*\)|<[^>]+>|\{[^}]*\}|https?:\/\/\S+|\S+@\S+|[\w-]+(?:\.[\w-]+)+/g, ' ').replace(NAMES, ' ')
  .match(/\p{L}[\p{L}\p{M}'’]+/gu) ?? []).filter(word => !/^\p{Lu}+s?$/u.test(word) || word.length > 5);

/** Says why a line still reads as English, or nothing when it does not. */
function stillEnglish(locale: LocaleId, source: ReadonlySet<string>, text: string): string | null {
  const script = SCRIPT[locale];
  const words = ownWords(text);
  if (script) {
    if (words.length && !script.test(text)) return 'is not translated';
    return /(?:(?<![\p{L}])[a-z]{2,}[ ,]+){6}/u.test(text.replace(/`[^`]*`|\]\([^)]*\)|<[^>]+>/g, ' ')) ? 'still holds a run of English' : null;
  }
  return words.length >= 3 && source.has(text) ? 'is not translated' : null;
}

const PLACEHOLDER = /\{\w+\}/g;
const TARGET = /\]\([^)]*\)|[\w.+-]+@[\w-]+\.\w+/g;

function checkCatalogue(locale: LocaleId, file: string, source: Words, translated: Words): string[] {
  const failures: string[] = [];
  const fail = (key: string, message: string): void => {failures.push(`i18n/${locale}/words/${file}.json: "${key}" ${message}`);};
  const forms = new Intl.PluralRules(locale).resolvedOptions().pluralCategories;
  const order = ['zero', 'one', 'two', 'few', 'many', 'other'].filter(form => (forms as string[]).includes(form));
  for (const key of Object.keys(translated)) if (!(key in source)) fail(key, 'is not a key of these guides');
  for (const [key, english] of Object.entries(source)) {
    const text = translated[key];
    if (text === undefined) {fail(key, 'is missing'); continue;}
    if (typeof text !== 'string' || !text.trim()) {fail(key, 'is empty'); continue;}
    if (key.endsWith('.plurals')) {
      const parts = text.split('|');
      if (parts.length !== order.length) fail(key, `needs ${order.length} forms split by "|" (${order.join(', ')}), it has ${parts.length}`);
      const known: string[] = english.match(PLACEHOLDER) ?? [];
      const strange = (text.match(PLACEHOLDER) ?? []).filter(name => !known.includes(name));
      if (strange.length || !known.every(name => parts.at(-1)?.includes(name))) fail(key, `must keep ${known.join(' ')} and no other placeholder`);
    } else {
      const changed = difference(english.match(PLACEHOLDER) ?? [], text.match(PLACEHOLDER) ?? []);
      if (changed.length) fail(key, `changes a placeholder: ${changed.join('; ')}`);
    }
    const links = difference(english.match(TARGET) ?? [], text.match(TARGET) ?? []);
    if (links.length) fail(key, `changes a link or address: ${links.join('; ')}`);
    // A label in capitals is a word, not an abbreviation, when it is the whole line.
    const shouted = text === english && /^\p{Lu}{2,}$/u.test(text) && !(names as string[]).includes(text);
    const reason = shouted ? 'is not translated' : stillEnglish(locale, new Set([english]), text);
    if (reason) fail(key, `${reason}: ${text.slice(0, 80)}`);
  }
  return failures;
}

function checkGuide(locale: LocaleId, file: string, source: string, translated: string): string[] {
  const failures: string[] = [];
  const fail = (message: string): void => {failures.push(`${file} (${locale}): ${message}`);};
  const english = guideShape(source);
  const own = guideShape(translated);
  for (const key of new Set([...Object.keys(english.front), ...Object.keys(own.front)])) {
    if (!(key in own.front) || !(key in english.front)) fail(`front matter ${key} is ${key in own.front ? 'extra' : 'missing'}`);
    else if (FIXED_FRONT.includes(key) && own.front[key] !== english.front[key]) fail(`front matter ${key} must stay ${english.front[key]}`);
  }
  if (own.headings.map(({level}) => level).join() !== english.headings.map(({level}) => level).join()) fail('has other headings than the English guide');
  else own.headings.forEach(({level, id, explicit}, index) => {
    const wanted = english.headings[index].id;
    if (level > 1 && (!explicit || id !== wanted)) fail(`heading ${index + 1} must end with {/* #${wanted} */}`);
  });
  if (own.code.length !== english.code.length) fail(`has ${own.code.length} code blocks, the English guide has ${english.code.length}`);
  else own.code.forEach((block, index) => {if (block !== english.code[index]) fail(`code block ${index + 1} is changed`);});
  for (const [part, name] of [['inline', '`code`'], ['links', 'a link'], ['tags', 'a component or tag'], ['imports', 'an import line']] as const) {
    const changed = difference(english[part], own[part]);
    if (changed.length) fail(`changes ${name}: ${changed.join('; ')}`);
  }
  if (own.rows.join() !== english.rows.join()) fail('has a table of another shape');
  if (own.items !== english.items) fail(`has ${own.items} list items, the English guide has ${english.items}`);
  const lines = new Set([...english.texts, ...Object.values(english.front)]);
  for (const text of [...own.texts, own.front.title ?? '', own.front.description ?? '', own.front.sidebar_label ?? '']) {
    const reason = stillEnglish(locale, lines, text);
    if (reason) fail(`${reason}: ${text.slice(0, 80)}`);
  }
  return failures;
}

/** Holds one language to the English words: every key and guide, nothing extra, placeholders, plurals, code and links kept. */
export function checkWords(siteDir: string, locale: LocaleId): string[] {
  if (locale === DEFAULT_LOCALE) return [];
  const failures: string[] = [];
  const files = catalogues(siteDir, DEFAULT_LOCALE);
  const own = catalogues(siteDir, locale);
  for (const file of own) if (!files.includes(file)) failures.push(`i18n/${locale}/words/${file}.json is not one of the words files`);
  for (const file of files) {
    if (!own.includes(file)) failures.push(`i18n/${locale}/words/${file}.json is missing`);
    else failures.push(...checkCatalogue(locale, file, readWords(siteDir, DEFAULT_LOCALE, file), readWords(siteDir, locale, file)));
  }
  const [from, to] = [guidesDir(siteDir, DEFAULT_LOCALE), guidesDir(siteDir, locale)];
  const guides = markdownFiles(from);
  const translated = markdownFiles(to);
  for (const file of translated) if (!guides.includes(file)) failures.push(`${file} (${locale}): there is no such English guide`);
  for (const file of guides) {
    if (!translated.includes(file)) failures.push(`${file} (${locale}): the guide is missing`);
    else failures.push(...checkGuide(locale, file, readFileSync(join(from, file), 'utf8'), readFileSync(join(to, file), 'utf8')));
  }
  return failures;
}

/** How much one language has to write: the words of the catalogues and of the guides, code left out. */
export function countWords(siteDir: string): {catalogues: Record<string, number>; guides: number; files: number} {
  const count = (texts: string[]): number => texts.reduce((sum, text) => sum + ownWords(text).length, 0);
  const guides = markdownFiles(guidesDir(siteDir, DEFAULT_LOCALE));
  return {
    catalogues: Object.fromEntries(catalogues(siteDir, DEFAULT_LOCALE).map(file => [file, count(Object.values(readWords(siteDir, DEFAULT_LOCALE, file)))])),
    guides: guides.reduce((sum, file) => {
      const {texts, front} = guideShape(readFileSync(join(guidesDir(siteDir, DEFAULT_LOCALE), file), 'utf8'));
      return sum + count([...texts, front.title ?? '', front.description ?? '', front.sidebar_label ?? '']);
    }, 0),
    files: guides.length,
  };
}
