import sitemapWords from '@words/sitemap.json';
import feedWords from '@words/feed.json';
import feedItems from './feed-items.json';

// Approved reader words for the sitemap and feed pages. src/content/publication.json holds their fingerprints.
export const discovery = {
  sitemap: {
    title: sitemapWords['discovery.sitemap.title'],
    description: sitemapWords['discovery.sitemap.description'],
    intro: sitemapWords['discovery.sitemap.intro'],
    search: sitemapWords['discovery.sitemap.search'],
    searchHint: sitemapWords['discovery.sitemap.searchHint'],
    empty: sitemapWords['discovery.sitemap.empty'],
  },
  feed: {
    title: feedWords['discovery.feed.title'],
    description: feedWords['discovery.feed.description'],
    introDated: feedWords['discovery.feed.introDated'],
    rss: feedWords['discovery.feed.rss'],
  },
};

export const sitemapPages = [
  {href: '/', title: sitemapWords['discovery.sitemap.overview.title'], description: sitemapWords['discovery.sitemap.overview.description'], tags: sitemapWords['discovery.sitemap.overview.tags'], icon: '⌂'},
  {href: '/guide/release-status/', title: sitemapWords['discovery.sitemap.release.title'], description: sitemapWords['discovery.sitemap.release.description'], tags: sitemapWords['discovery.sitemap.release.tags'], icon: '◷'},
  {href: '/guide/route-controls/', title: sitemapWords['discovery.sitemap.routes.title'], description: sitemapWords['discovery.sitemap.routes.description'], tags: sitemapWords['discovery.sitemap.routes.tags'], icon: '◇'},
  {href: '/guide/account-and-data/', title: sitemapWords['discovery.sitemap.account.title'], description: sitemapWords['discovery.sitemap.account.description'], tags: sitemapWords['discovery.sitemap.account.tags'], icon: '□'},
  {href: '/guide/compare/', title: sitemapWords['discovery.sitemap.compare.title'], description: sitemapWords['discovery.sitemap.compare.description'], tags: sitemapWords['discovery.sitemap.compare.tags'], icon: '↔'},
  {href: '/guide/developers/', title: sitemapWords['discovery.sitemap.developers.title'], description: sitemapWords['discovery.sitemap.developers.description'], tags: sitemapWords['discovery.sitemap.developers.tags'], icon: '⌗'},
  {href: '/guide/white-label/', title: sitemapWords['discovery.sitemap.whiteLabel.title'], description: sitemapWords['discovery.sitemap.whiteLabel.description'], tags: sitemapWords['discovery.sitemap.whiteLabel.tags'], icon: '▣'},
  {href: '/ecosystem/', title: sitemapWords['discovery.sitemap.ecosystem.title'], description: sitemapWords['discovery.sitemap.ecosystem.description'], tags: sitemapWords['discovery.sitemap.ecosystem.tags'], icon: '◎'},
  {href: '/about-developer/', title: sitemapWords['discovery.sitemap.aboutDeveloper.title'], description: sitemapWords['discovery.sitemap.aboutDeveloper.description'], tags: sitemapWords['discovery.sitemap.aboutDeveloper.tags'], icon: '☺'},
  {href: '/feed/', title: sitemapWords['discovery.sitemap.feed.title'], description: sitemapWords['discovery.sitemap.feed.description'], tags: sitemapWords['discovery.sitemap.feed.tags'], icon: '↗'},
];

type FeedEntry = {date: string; path: string; category: string; title: string; body: string};

/** The dated updates of /feed/, newest first; the first one shows once the release status has its publication date. */
export function feedEntries(firstDate: string | null): FeedEntry[] {
  return [...feedItems, ...(firstDate ? [{id: 'first', date: firstDate, path: '/guide/release-status/'}] : [])].map(({id, date, path}) => {
    const text = (part: string): string => (feedWords as Record<string, string>)[`discovery.feed.${id}.${part}`];
    return {date, path, category: text('category'), title: text('title'), body: text('body')};
  });
}
