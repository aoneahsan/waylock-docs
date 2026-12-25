import words from '@words/home.json';
import type {GuideTerm} from './home-guide';

/**
 * The guide home's help sections (21 December 2026). Each troubleshooting row quotes a message or code the
 * Android app shows (waylock/app, feature/navigate, feature/trip, feature/delivery, core/maps strings) and says
 * what to do next. Plan facts come from the website's /plans page.
 */

export const troubleshooting = {
  heading: words['home.trouble.heading'],
  intro: words['home.trouble.intro'],
  groups: [
    {
      id: 'signing-in',
      heading: words['home.trouble.signIn.heading'],
      rows: [
        {term: words['home.trouble.g01.term'], text: words['home.trouble.g01.text']},
        {term: words['home.trouble.g02.term'], text: words['home.trouble.g02.text']},
        {term: words['home.trouble.g03.term'], text: words['home.trouble.g03.text']},
        {term: words['home.trouble.a01.term'], text: words['home.trouble.a01.text']},
        {term: words['home.trouble.deletion.term'], text: words['home.trouble.deletion.text']},
      ] as GuideTerm[],
    },
    {
      id: 'planning',
      heading: words['home.trouble.planning.heading'],
      rows: [
        {term: words['home.trouble.m01.term'], text: words['home.trouble.m01.text']},
        {term: words['home.trouble.order.term'], text: words['home.trouble.order.text']},
        {term: words['home.trouble.matrix.term'], text: words['home.trouble.matrix.text']},
        {term: words['home.trouble.allowance.term'], text: words['home.trouble.allowance.text']},
        {term: words['home.trouble.range.term'], text: words['home.trouble.range.text']},
      ] as GuideTerm[],
    },
    {
      id: 'on-the-road',
      heading: words['home.trouble.road.heading'],
      rows: [
        {term: words['home.trouble.capacity.term'], text: words['home.trouble.capacity.text']},
        {term: words['home.trouble.return.term'], text: words['home.trouble.return.text']},
        {term: words['home.trouble.outcome.term'], text: words['home.trouble.outcome.text']},
        {term: words['home.trouble.update.term'], text: words['home.trouble.update.text']},
      ] as GuideTerm[],
    },
  ],
  support: words['home.trouble.support'],
};

export const plansInPractice = {
  heading: words['home.plans.heading'],
  paragraphs: [
    words['home.plans.p1'],
    words['home.plans.p2'],
    words['home.plans.p3'],
  ],
};

export const aboutGuides = {
  heading: words['home.aboutGuides.heading'],
  paragraphs: [
    words['home.aboutGuides.p1'],
    words['home.aboutGuides.p2'],
    words['home.aboutGuides.p3'],
  ],
};
