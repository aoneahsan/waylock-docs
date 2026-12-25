import words from '@words/home.json';

/**
 * The guide home's reading path (click-dummy amendment of 2026-12-18): intro, four first steps, ten popular guides and five questions.
 * Facts: the website's /plans and /download pages, the release-status guide and the Story Bible's limits
 * (no promise of the shortest route, an arrival time or savings).
 */
export const homeIntro = [
  words['home.about.p1'],
  words['home.about.p2'],
];

export type HomeLink = {title: string; text: string; href: string; external?: boolean};

export const startSteps: HomeLink[] = [
  {title: words['home.step.release.title'], text: words['home.step.release.text'], href: '/guide/release-status/'},
  {title: words['home.step.routes.title'], text: words['home.step.routes.text'], href: '/guide/route-controls/'},
  {title: words['home.step.plans.title'], text: words['home.step.plans.text'], href: 'https://waylock.aoneahsan.com/plans', external: true},
  {title: words['home.step.download.title'], text: words['home.step.download.text'], href: 'https://waylock.aoneahsan.com/download', external: true},
];

export const popularGuides: HomeLink[] = [
  {title: words['home.popular.release'], text: words['home.popular.release.text'], href: '/guide/release-status/'},
  {title: words['home.popular.routes'], text: words['home.popular.routes.text'], href: '/guide/route-controls/'},
  {title: words['home.popular.account'], text: words['home.popular.account.text'], href: '/guide/account-and-data/'},
  {title: words['home.popular.compare'], text: words['home.popular.compare.text'], href: '/guide/compare/'},
  {title: words['home.popular.spoke'], text: words['home.popular.spoke.text'], href: '/guide/compare/spoke/'},
  {title: words['home.popular.google'], text: words['home.popular.google.text'], href: '/guide/compare/google-maps/'},
  {title: words['home.popular.developers'], text: words['home.popular.developers.text'], href: '/guide/developers/'},
  {title: words['home.popular.assistants'], text: words['home.popular.assistants.text'], href: '/guide/developers/assistants/'},
  {title: words['home.popular.whiteLabel'], text: words['home.popular.whiteLabel.text'], href: '/guide/white-label/'},
  {title: words['home.popular.whiteLabelFaq'], text: words['home.popular.whiteLabelFaq.text'], href: '/guide/white-label/faq/'},
];

export const homeQuestions = [
  {q: words['home.faq.install.q'], a: words['home.faq.install.a']},
  {q: words['home.faq.phones.q'], a: words['home.faq.phones.a']},
  {q: words['home.faq.plans.q'], a: words['home.faq.plans.a']},
  {q: words['home.faq.promise.q'], a: words['home.faq.promise.a']},
  {q: words['home.faq.delete.q'], a: words['home.faq.delete.a']},
];

export const homeCopy = {
  aboutHeading: words['home.about.heading'],
  startIndex: words['home.start.index'],
  startHeading: words['home.start.heading'],
  popularIndex: words['home.popular.index'],
  popularHeading: words['home.popular.heading'],
  questionsHeading: words['home.questions.heading'],
};
