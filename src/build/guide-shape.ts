/** What a guide must keep in every language: its headings' ids, code, links, tables, lists and components. */
export type GuideShape = {
  front: Record<string, string>;
  headings: Array<{level: number; id: string; explicit: boolean}>;
  code: string[];
  inline: string[];
  links: string[];
  tags: string[];
  imports: string[];
  rows: number[];
  items: number;
  /** The text a reader sees, one entry per paragraph, heading, list item or table cell. */
  texts: string[];
};

const FENCE = /^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\2[ \t]*$/gm;
const HEADING_ID = /\s*\{\/\*\s*#([\w-]+)\s*\*\/\}\s*$/;

/** The id Docusaurus gives a heading that names none. */
function headingId(text: string, seen: Map<string, number>): string {
  const plain = text.replace(/`/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '').replace(/\*/g, '');
  const slug = plain.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replace(/ /g, '-');
  const count = seen.get(slug) ?? 0;
  seen.set(slug, count + 1);
  return count ? `${slug}-${count}` : slug;
}

function frontMatter(block: string): Record<string, string> {
  return Object.fromEntries(block.split('\n').map(line => line.match(/^([\w-]+):\s*(.*)$/)).filter(match => match !== null)
    .map(([, key, value]) => [key, value.replace(/^(["'])(.*)\1$/, '$2')]));
}

const cells = (row: string): string[] => row.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(cell => cell.trim());

export function guideShape(markdown: string): GuideShape {
  const [, head = '', rest = markdown] = markdown.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  const code: string[] = [];
  const body = rest.replace(FENCE, block => {code.push(block.trim()); return '\n';});
  const shape: GuideShape = {
    front: frontMatter(head), headings: [], code, inline: [...body.matchAll(/`([^`\n]+)`/g)].map(([, text]) => text),
    links: [...body.matchAll(/\]\(([^)\s]+)/g)].map(([, target]) => target), tags: body.match(/<\/?[A-Za-z][^>]*>/g) ?? [], imports: [], rows: [], items: 0, texts: [],
  };
  const seen = new Map<string, number>();
  let paragraph: string[] = [];
  const flush = (): void => {
    if (paragraph.length) shape.texts.push(paragraph.join(' '));
    paragraph = [];
  };
  for (const line of body.split('\n')) {
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    const item = line.match(/^\s*(?:[-*+]|\d+\.)\s+(.*)$/);
    if (heading || item || !line.trim() || /^(?:import\s|\|)/.test(line)) flush();
    if (heading) {
      const own = heading[2].match(HEADING_ID)?.[1];
      const text = heading[2].replace(HEADING_ID, '');
      shape.headings.push({level: heading[1].length, id: own ?? headingId(text, seen), explicit: own !== undefined});
      shape.texts.push(text);
    } else if (line.startsWith('import ')) shape.imports.push(line.trim());
    else if (line.startsWith('|')) {
      const row = cells(line);
      shape.rows.push(row.length);
      if (!row.every(cell => /^:?-+:?$/.test(cell))) shape.texts.push(...row);
    } else if (item) {
      shape.items += 1;
      paragraph.push(item[1]);
    } else if (line.trim()) paragraph.push(line.trim());
  }
  flush();
  return shape;
}
