import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path/posix';

const roots = ['docs', 'i18n', 'src/pages', 'src/content', 'src/components', 'src/theme', 'static'];
// Working records kept beside the guides but never built (docusaurus.config.ts excludes them): they cite decisions by number.
const records = new Set(['docs/search-consoles', 'docs/features']);
const badNames = /(^|\/)(?:\.env(?:\.|$)|.*\.(?:jks|keystore|pem|p8)$|.*(?:secret|credential|serviceaccount).*)/i;
const badText = /NEEDS DECISION|SELF-CHECK|Mount check|Editorial status|Publication check|\bD-\d{3}\b|review candidate|TODO: publish|AIza[0-9A-Za-z_-]{20,}/i;

/** A marker only in capitals: "held until" is also ordinary English (a product page's line about lab results). */
const heldText = /\bHELD UNTIL\b/;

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
  return failures;
}
