import {translate} from '@docusaurus/Translate';

/**
 * The guide home's reading path (click-dummy amendment of 2026-12-18): intro, four first steps, ten popular guides and five questions.
 * Facts: the website's /plans and /download pages, the release-status guide and the Story Bible's limits
 * (no promise of the shortest route, an arrival time or savings).
 */
export const homeIntro = [
  translate({id: 'home.about.p1', message: 'Waylock is an Android route planner for people who drive to several places in a day and need some of those places to stay put. A courier may need one drop to stay third in the run whatever happens to the rest; a family errand run may need the pharmacy before the school gate. Waylock lets you hold a chosen stop in its position while it reorders the others, look for a matching stop within a distance range of where you start or of the stop before, and keep your chosen route drawn on the map after a wrong turn, while Google\'s navigation does the turn-by-turn guiding underneath.'}),
  translate({id: 'home.about.p2', message: 'These guides explain how each of those controls is meant to work, what the Android release can and cannot do today, and where your account and data live. Waylock is in internal testing: invited testers install it through a private opt-in link, and public installation is not available yet. Device checks on the route controls are still open, so read the guides as a description of planned behaviour, never as a promise about arrival times or the shortest route. Plans are bought on the website, not in the app.'}),
];

export type HomeLink = {title: string; text: string; href: string; external?: boolean};

export const startSteps: HomeLink[] = [
  {title: translate({id: 'home.step.release.title', message: 'Check where the release stands'}), text: translate({id: 'home.step.release.text', message: 'The release-status guide lists what is left before a public Google Play listing.'}), href: '/guide/release-status/'},
  {title: translate({id: 'home.step.routes.title', message: 'Read how the route controls are meant to work'}), text: translate({id: 'home.step.routes.text', message: 'Stop lock, distance range and the locked route after a wrong turn, with their limits.'}), href: '/guide/route-controls/'},
  {title: translate({id: 'home.step.plans.title', message: 'Compare the plans on the website'}), text: translate({id: 'home.step.plans.text', message: 'Free costs nothing. Pro is $9.99 a month or $99.90 a year, bought through Polar on the website.'}), href: 'https://waylock.aoneahsan.com/plans', external: true},
  {title: translate({id: 'home.step.download.title', message: 'See where Waylock can be installed'}), text: translate({id: 'home.step.download.text', message: 'The download page links to Google Play once open testing begins. For now, only invited testers can install.'}), href: 'https://waylock.aoneahsan.com/download', external: true},
];

export const popularGuides: HomeLink[] = [
  {title: translate({id: 'home.popular.release', message: 'Release status'}), text: translate({id: 'home.popular.release.text', message: 'Internal testing, and the checks still open.'}), href: '/guide/release-status/'},
  {title: translate({id: 'home.popular.routes', message: 'Route controls'}), text: translate({id: 'home.popular.routes.text', message: 'Hold a stop, pick one in range, recover from a wrong turn.'}), href: '/guide/route-controls/'},
  {title: translate({id: 'home.popular.account', message: 'Account and data'}), text: translate({id: 'home.popular.account.text', message: 'Legal pages, support and the signed-in deletion path.'}), href: '/guide/account-and-data/'},
  {title: translate({id: 'home.popular.compare', message: 'Moving from another app'}), text: translate({id: 'home.popular.compare.text', message: 'One page for each of twenty route and road trip apps.'}), href: '/guide/compare/'},
  {title: translate({id: 'home.popular.spoke', message: 'Moving from Spoke Route Planner'}), text: translate({id: 'home.popular.spoke.text', message: 'Where a Spoke user starts in Waylock.'}), href: '/guide/compare/spoke/'},
  {title: translate({id: 'home.popular.google', message: 'Moving from Google Maps'}), text: translate({id: 'home.popular.google.text', message: 'What changes when Waylock plans the order.'}), href: '/guide/compare/google-maps/'},
  {title: translate({id: 'home.popular.developers', message: 'Waylock for developers'}), text: translate({id: 'home.popular.developers.text', message: 'Access keys, the API and what each plan allows.'}), href: '/guide/developers/'},
  {title: translate({id: 'home.popular.assistants', message: 'Connect Claude or ChatGPT'}), text: translate({id: 'home.popular.assistants.text', message: 'Add the MCP address and approve what an assistant may do.'}), href: '/guide/developers/assistants/'},
  {title: translate({id: 'home.popular.whiteLabel', message: 'Running Waylock under your own brand'}), text: translate({id: 'home.popular.whiteLabel.text', message: 'What a white-label licence is and who it suits.'}), href: '/guide/white-label/'},
  {title: translate({id: 'home.popular.whiteLabelFaq', message: 'Questions buyers ask'}), text: translate({id: 'home.popular.whiteLabelFaq.text', message: 'Source code, other licensees, Play publishing and buyouts.'}), href: '/guide/white-label/faq/'},
];

export const homeQuestions = [
  {q: translate({id: 'home.faq.install.q', message: 'Can I install Waylock today?'}), a: translate({id: 'home.faq.install.a', message: 'Only as an invited tester. Waylock is in internal testing, and testers install it from Google Play through a private opt-in link. Public installation is not available yet; the release-status guide changes when that does.'})},
  {q: translate({id: 'home.faq.phones.q', message: 'Which phones will Waylock run on?'}), a: translate({id: 'home.faq.phones.a', message: 'Waylock is an Android app and needs Android 8.0 or newer.'})},
  {q: translate({id: 'home.faq.plans.q', message: 'What do the Waylock plans cost?'}), a: translate({id: 'home.faq.plans.a', message: 'Free costs nothing. Pro is $9.99 a month or $99.90 a year. Family, from $26.97 a month for three seats at $8.99 a seat, is not on sale yet. Plans are bought on the website through Polar, not in the app.'})},
  {q: translate({id: 'home.faq.promise.q', message: 'Will Waylock find the fastest route or promise an arrival time?'}), a: translate({id: 'home.faq.promise.a', message: 'No. A stop order and its times are estimates, and Google\'s navigation may reroute guidance on the road. Check the order and its constraints before you set off.'})},
  {q: translate({id: 'home.faq.delete.q', message: 'How do I delete my Waylock account?'}), a: translate({id: 'home.faq.delete.a', message: 'Use the signed-in deletion page on the website and confirm with Google again. A requested deletion waits 7 days, and you can cancel it during that wait. This path still needs a live test.'})},
];

export const homeCopy = {
  aboutHeading: translate({id: 'home.about.heading', message: 'What Waylock is for'}),
  startIndex: translate({id: 'home.start.index', message: '01 / First steps'}),
  startHeading: translate({id: 'home.start.heading', message: 'Start here'}),
  popularIndex: translate({id: 'home.popular.index', message: '03 / Reading list'}),
  popularHeading: translate({id: 'home.popular.heading', message: 'Popular guides'}),
  questionsHeading: translate({id: 'home.questions.heading', message: 'Questions people ask first'}),
};
