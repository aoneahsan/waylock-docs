import words from '@words/about.json';

/**
 * Words for /about-developer/ on the guides. They follow the website's own page and differ only where "this website"
 * would be wrong here, plus the guides' first commit (21 October 2026).
 */
export function about(key: string): string {
  const text = (words as Record<string, string>)[key];
  if (text === undefined) throw new Error(`Missing about-developer string: ${key}`);
  return text;
}

/** The dated stops in date order. Every date comes from a commit or a dated decision. */
export const journeyStops: ReadonlyArray<{id: string; date: string}> = [
  {id: '1', date: '2026-10-13'},
  {id: '2', date: '2026-10-13'},
  {id: '3', date: '2026-10-20'},
  {id: 'guides', date: '2026-10-21'},
  {id: '4', date: '2026-10-22'},
  {id: '5', date: '2026-10-30'},
  {id: '6', date: '2026-11-08'},
  {id: '7', date: '2026-11-09'},
  {id: '8', date: '2026-11-17'},
  {id: '9', date: '2026-11-19'},
  {id: '10', date: '2026-11-21'},
  {id: '11', date: '2026-12-25'},
  {id: '12', date: '2027-01-02'},
];

/** The website pages the shared words link with a site path; on the guides they are absolute and followed. */
export const websitePath = (path: string): string => (path.startsWith('/') ? `https://waylock.aoneahsan.com${path}` : path);
