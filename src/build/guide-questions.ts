import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const ENTITIES: Record<string, string> = {'&quot;': '"', '&apos;': "'", '&nbsp;': ' ', '&lt;': '<', '&gt;': '>', '&amp;': '&'};

/** What a reader sees of some markup: a heading's own link and the notes for screen readers left out. */
const plain = (html: string): string => html
  .replace(/<a\b[^>]*\bhash-link\b[^>]*>[\s\S]*?<\/a>/g, '')
  .replace(/<span\b[^>]*\bclass=(?:"sr-only"|sr-only)[^>]*>[\s\S]*?<\/span>/g, '')
  .replace(/<\/(?:p|li|ul|ol)>/g, ' ').replace(/<[^>]+>/g, '')
  .replace(/&#(?:x([\da-f]+)|(\d+));/gi, (_, hex?: string, digits?: string) => String.fromCodePoint(hex ? parseInt(hex, 16) : Number(digits)))
  .replace(/&\w+;/g, entity => ENTITIES[entity] ?? entity)
  .replace(/[ \t\r\n]+/g, ' ').trim();

/**
 * Writes the FAQPage data of a guide made of questions, read from the page as it was built, so each language's data says
 * what that page says. Every second-level heading is a question and the text up to the next one is its answer.
 */
export function writeGuideQuestions(outDir: string, address: string): void {
  const file = join(outDir, 'guide/white-label/faq/index.html');
  const html = readFileSync(file, 'utf8');
  const guide = html.match(/<div class="theme-doc-markdown[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? '';
  const questions = [...guide.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2\b|<\/div>|$)/g)].map(([, name, text]) => ({name: plain(name), text: plain(text)}));
  if (!questions.length || questions.some(({name, text}) => !name || !text)) throw new Error(`${address}: a question or its answer is missing`);
  const data = {
    '@context': 'https://schema.org', '@type': 'FAQPage', '@id': `${address}#faq`,
    mainEntity: questions.map(({name, text}) => ({'@type': 'Question', name, acceptedAnswer: {'@type': 'Answer', text}})),
  };
  const script = `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
  const at = html.lastIndexOf('</body>');
  if (at === -1) throw new Error(`${address}: the built page has no </body>`);
  writeFileSync(file, html.slice(0, at) + script + html.slice(at));
}
