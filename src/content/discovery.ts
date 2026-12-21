import {translate} from '@docusaurus/Translate';
import firstFeedItem from './feed-item-en-GB.json';
import developersFeedItem from './feed-item-developers-en-GB.json';

// Approved reader words for the sitemap and feed pages. src/content/publication.json holds their fingerprints.
export const discovery = {
  sitemap: {
    title: translate({id: 'discovery.sitemap.title', message: 'Find a Waylock guide'}),
    description: translate({id: 'discovery.sitemap.description', message: 'Find any Waylock guide: release status, route controls, account and data, the developer and white-label guides, and all twenty comparison pages.'}),
    intro: translate({id: 'discovery.sitemap.intro', message: 'Start with the guide for your next question. Waylock is in internal testing. Public installation is not available yet. Check release status before relying on any planned route control.'}),
    search: translate({id: 'discovery.sitemap.search', message: 'Search pages'}),
    searchHint: translate({id: 'discovery.sitemap.searchHint', message: 'Route, account or release'}),
    empty: translate({id: 'discovery.sitemap.empty', message: 'No guides match that search.'}),
  },
  feed: {
    title: translate({id: 'discovery.feed.title', message: 'Guide updates'}),
    description: translate({id: 'discovery.feed.description', message: 'Dated changes to the Waylock guides and release status, newest first, with a link to the guide each one changed. The same items are in the RSS feed.'}),
    introDated: translate({id: 'discovery.feed.introDated', message: 'Dated guide updates appear below, newest first. Open an update\'s guide for where things stand now; each update records the change on its date, and the guide may change later.'}),
    rss: translate({id: 'discovery.feed.rss', message: 'Subscribe to RSS'}),
    category: translate({id: 'discovery.feed.category', message: firstFeedItem.category}),
    firstTitle: translate({id: 'discovery.feed.firstTitle', message: firstFeedItem.title}),
    firstBody: translate({id: 'discovery.feed.firstBody', message: firstFeedItem.body}),
    developersCategory: translate({id: 'discovery.feed.developersCategory', message: developersFeedItem.category}),
    developersTitle: translate({id: 'discovery.feed.developersTitle', message: developersFeedItem.title}),
    developersBody: translate({id: 'discovery.feed.developersBody', message: developersFeedItem.body}),
  },
};

export const sitemapPages = [
  {href: '/', title: translate({id: 'discovery.sitemap.overview.title', message: 'Guide overview'}), description: translate({id: 'discovery.sitemap.overview.description', message: "Start with Waylock's current status and the route-control guide index."}), tags: ['overview', 'start'], icon: '⌂'},
  {href: '/guide/release-status/', title: translate({id: 'discovery.sitemap.release.title', message: 'Release status'}), description: translate({id: 'discovery.sitemap.release.description', message: 'Waylock is in internal testing. Public installation is not available yet.'}), tags: ['release', 'Android'], icon: '◷'},
  {href: '/guide/route-controls/', title: translate({id: 'discovery.sitemap.routes.title', message: 'Route controls'}), description: translate({id: 'discovery.sitemap.routes.description', message: 'Read about the planned stop lock, distance range and locked route.'}), tags: ['routes', 'stops'], icon: '◇'},
  {href: '/guide/account-and-data/', title: translate({id: 'discovery.sitemap.account.title', message: 'Account and data'}), description: translate({id: 'discovery.sitemap.account.description', message: 'Find the legal pages, support contact and signed-in deletion path.'}), tags: ['privacy', 'account'], icon: '□'},
  {href: '/guide/compare/', title: translate({id: 'discovery.sitemap.compare.title', message: 'Moving from another app'}), description: translate({id: 'discovery.sitemap.compare.description', message: 'How twenty other route and road trip apps differ from Waylock, and where to start here.'}), tags: ['routes', 'compare'], icon: '↔'},
  {href: '/guide/developers/', title: translate({id: 'discovery.sitemap.developers.title', message: 'Developers'}), description: translate({id: 'discovery.sitemap.developers.description', message: 'Access keys, the API, assistants such as Claude, webhooks and two-step sign-in for your own records.'}), tags: ['api', 'mcp', 'webhooks', 'two-step'], icon: '⌗'},
  {href: '/guide/white-label/', title: translate({id: 'discovery.sitemap.whiteLabel.title', message: 'White-label & licensing'}), description: translate({id: 'discovery.sitemap.whiteLabel.description', message: 'Run Waylock under your own brand: what is delivered, setup, updates and licence checks.'}), tags: ['licence', 'white-label'], icon: '▣'},
  {href: '/ecosystem/', title: translate({id: 'discovery.sitemap.ecosystem.title', message: 'More from Zaions'}), description: translate({id: 'discovery.sitemap.ecosystem.description', message: 'The other products Ahsan Mahmood builds under Zaions, each with a line on the job it does.'}), tags: ['zaions', 'products'], icon: '◎'},
  {href: '/about-developer/', title: translate({id: 'discovery.sitemap.aboutDeveloper.title', message: 'About the developer'}), description: translate({id: 'discovery.sitemap.aboutDeveloper.description', message: 'Who builds Waylock, why he started it, and each dated step so far.'}), tags: ['Ahsan Mahmood', 'aoneahsan', 'developer'], icon: '☺'},
  {href: '/feed/', title: translate({id: 'discovery.sitemap.feed.title', message: 'Guide updates'}), description: translate({id: 'discovery.sitemap.feed.description', message: 'Read dated guide changes once a public update exists.'}), tags: ['updates', 'feed'], icon: '↗'},
];
