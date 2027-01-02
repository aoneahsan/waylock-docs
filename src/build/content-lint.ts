import {readdirSync, readFileSync, statSync} from 'node:fs';
import {join} from 'node:path/posix';

const roots = ['docs', 'i18n', 'src/pages', 'src/content', 'src/components', 'src/theme', 'static'];
// Working records kept beside the guides but never built (docusaurus.config.ts excludes them): they cite decisions by number.
const records = new Set(['docs/search-consoles', 'docs/features']);
const badNames = /(^|\/)(?:\.env(?:\.|$)|.*\.(?:jks|keystore|pem|p8)$|.*(?:secret|credential|serviceaccount).*)/i;
const badText = /NEEDS DECISION|SELF-CHECK|Mount check|Editorial status|Publication check|\bD-\d{3}\b|review candidate|TODO: publish|AIza[0-9A-Za-z_-]{20,}/i;

/** A marker only in capitals: "held until" is also ordinary English (a product page's line about lab results). */
const heldText = /\bHELD UNTIL\b/;

/**
 * The release status Waylock had until 2 January 2027, when it opened to everyone, in each language's own words.
 * No page, picture, feed or build file may say it again. Records keep their old wording.
 */
const retiredWords = new RegExp([
  String.raw`internal[\s-]+test`, String.raw`check\s+availability`,
  '内部测试', '查看能否安装', '还不能公开安装',
  'इंटरनल टेस्ट', 'उपलब्धता देखें',
  'pruebas? internas?', 'ver disponibilidad', 'الاختبار الداخلي', 'اختبار داخلي', 'مراجعة التوفر',
  'tests? internes?', 'voir la disponibilité', 'testes? internos?',
  'внутренн[а-яё]+ тестировани', 'проверить доступность', '内部テスト', '提供状況を確認',
  'اندرونی ٹیسٹنگ', 'دستیابی دیکھیں',
].join('|'), 'i');
const ownFile = 'src/build/content-lint.ts';
const published = ['docs', 'i18n', 'src', 'static', 'seo/project.seo.json', 'docusaurus.config.ts', 'sidebars.ts', 'README.md'];

/** Every text file under `roots` that still gives the retired release status, with the words it uses. */
export function findRetiredWords(baseDir: string, roots: readonly string[] = published): Array<{path: string; found: string}> {
  const hits: Array<{path: string; found: string}> = [];
  const inspect = (path: string): void => {
    if (records.has(path) || path === ownFile) return;
    const file = join(baseDir, path);
    if (statSync(file).isDirectory()) {for (const name of readdirSync(file)) inspect(join(path, name)); return;}
    if (!/\.(?:mdx?|m?[jt]sx?|json|txt|xml|html|svg|css|webmanifest)$/.test(path)) return;
    const found = readFileSync(file, 'utf8').match(retiredWords)?.[0];
    if (found) hits.push({path, found});
  };
  for (const root of roots) inspect(root);
  return hits;
}

/** Returns one line per shipped file with a forbidden name, an editorial marker or credential-like text. */
export function findContentFailures(siteDir: string): string[] {
  const failures: string[] = [];
  const inspect = (directory: string): void => {
    for (const entry of readdirSync(join(siteDir, directory), {withFileTypes: true})) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) {if (!records.has(path)) inspect(path); continue;}
      if (badNames.test(path)) {failures.push(`Disallowed file: ${path}`); continue;}
      if (/\.(?:md|mdx|tsx|ts|json|txt|xml|html|svg)$/.test(path) && [badText, heldText].some(pattern => pattern.test(readFileSync(join(siteDir, path), 'utf8')))) {
        failures.push(`Review marker or credential-like text: ${path}`);
      }
    }
  };
  for (const root of roots) inspect(root);
  for (const {path, found} of findRetiredWords(siteDir)) failures.push(`Retired release status "${found}": ${path}`);
  return failures;
}
