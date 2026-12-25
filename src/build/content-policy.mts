import {createHash} from 'node:crypto';
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const google = ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://www.googletagmanager.com'];
// Clarity's collector asks Bing for its shared id with a one-pixel picture.
const clarity = ['https://*.clarity.ms', 'https://c.bing.com'];

const TAG = /<meta http-equiv="Content-Security-Policy" content="[^"]*">/g;
const hash = (text: string): string => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

/** The hashes of a page's own inline blocks. A script with a `src` is allowed by address, and JSON-LD never runs. */
function inlineHashes(html: string, tag: 'script' | 'style'): string[] {
  const blocks = [...html.matchAll(new RegExp(`<${tag}\\b([^>]*)>([\\s\\S]*?)</${tag}>`, 'gi'))]
    .filter(([, attributes]) => !/\ssrc=|ld\+json/i.test(attributes));
  return [...new Set(blocks.map(([, , text]) => hash(text)))];
}

/**
 * What one page may load: this site, the three analytics services (src/client/analytics.ts) and its own inline blocks.
 * One part is loose: `style` attributes. Docusaurus colours every code sample with them, and an attribute has no hash.
 * `style-src` repeats that for browsers without the two finer directives.
 */
export function contentPolicy(html: string): string {
  return [
    "default-src 'none'",
    `script-src ${["'self'", ...inlineHashes(html, 'script'), 'https://www.googletagmanager.com', 'https://*.clarity.ms'].join(' ')}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    `style-src-elem ${["'self'", ...inlineHashes(html, 'style')].join(' ')}`,
    "style-src-attr 'unsafe-inline'",
    "font-src 'self'",
    `img-src ${["'self'", 'data:', ...google, ...clarity].join(' ')}`,
    `connect-src ${["'self'", 'https://api2.amplitude.com', ...google, ...clarity].join(' ')}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; ');
}

/** Writes the policy into every built page. GitHub Pages sends no headers of ours, so it is a tag, first in the head. */
export function writeContentPolicy(outDir: string): number {
  const pages = readdirSync(outDir, {recursive: true, encoding: 'utf8'}).filter(name => name.endsWith('.html'));
  for (const name of pages) {
    const file = join(outDir, name);
    const html = readFileSync(file, 'utf8').replace(TAG, '');
    const placed = html.replace(/<head>(?:\s*<meta charset=[^>]*>)?/i, start => `${start}<meta http-equiv="Content-Security-Policy" content="${contentPolicy(html)}">`);
    if (placed === html) throw new Error(`${name}: no <head> to put the content policy in`);
    writeFileSync(file, placed);
  }
  return pages.length;
}
