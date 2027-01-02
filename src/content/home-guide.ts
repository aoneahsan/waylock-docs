import words from '@words/home.json';

/**
 * The guide home's working sections (21 December 2026): setup, the first run, first tasks, concepts, a glossary,
 * a troubleshooting map and how plans touch the guides. Every line comes from the Android app's own strings
 * (waylock/feature/*, waylock/app/src/main/res/values/strings.xml), the website's /plans and /privacy, and the
 * other guides here. Screens are described as the current app has them; some route controls still wait for a check on a phone.
 */

export const homeDefinition = words['home.definition'];

/** `id` names the heading's address: the same in every language. */
export type GuideStep = {id: string; title: string; text: string};
export type GuideTerm = {term: string; text: string};
type GuideIdea = GuideTerm & {id: string};

export const setup = {
  index: words['home.setup.index'],
  heading: words['home.setup.heading'],
  paragraphs: [
    words['home.setup.p1'],
    words['home.setup.p2'],
    words['home.setup.p3'],
  ],
};

export const firstRun = {
  index: words['home.firstRun.index'],
  heading: words['home.firstRun.heading'],
  intro: words['home.firstRun.intro'],
  steps: [
    {id: 'continue-with-google', title: words['home.firstRun.s1.title'], text: words['home.firstRun.s1.text']},
    {id: 'read-the-one-line-notice', title: words['home.firstRun.s2.title'], text: words['home.firstRun.s2.text']},
    {id: 'go-through-the-route-primer', title: words['home.firstRun.s3.title'], text: words['home.firstRun.s3.text']},
    {id: 'choose-what-waylock-can-use', title: words['home.firstRun.s4.title'], text: words['home.firstRun.s4.text']},
  ] as GuideStep[],
};

export const firstDelivery = {
  index: words['home.delivery.index'],
  heading: words['home.delivery.heading'],
  intro: words['home.delivery.intro'],
  steps: [
    {id: 'add-the-stops', title: words['home.delivery.s1.title'], text: words['home.delivery.s1.text']},
    {id: 'fix-what-cannot-move', title: words['home.delivery.s2.title'], text: words['home.delivery.s2.text']},
    {id: 'add-windows-if-you-need-them', title: words['home.delivery.s3.title'], text: words['home.delivery.s3.text']},
    {id: 'optimise-the-remaining-stops', title: words['home.delivery.s4.title'], text: words['home.delivery.s4.text']},
    {id: 'review-your-stop-order', title: words['home.delivery.s5.title'], text: words['home.delivery.s5.text']},
    {id: 'use-the-order', title: words['home.delivery.s6.title'], text: words['home.delivery.s6.text']},
  ] as GuideStep[],
};

export const firstTrip = {
  index: words['home.trip.index'],
  heading: words['home.trip.heading'],
  intro: words['home.trip.intro'],
  steps: [
    {id: 'set-both-ends', title: words['home.trip.s1.title'], text: words['home.trip.s1.text']},
    {id: 'describe-the-stop', title: words['home.trip.s2.title'], text: words['home.trip.s2.text']},
    {id: 'pick-where-the-range-starts', title: words['home.trip.s3.title'], text: words['home.trip.s3.text']},
    {id: 'choose-a-match', title: words['home.trip.s4.title'], text: words['home.trip.s4.text']},
  ] as GuideStep[],
  afterwards: words['home.trip.afterwards'],
};

export const onTheRoad = {
  index: words['home.road.index'],
  heading: words['home.road.heading'],
  intro: words['home.road.intro'],
  steps: [
    {id: 'confirm-the-route', title: words['home.road.s1.title'], text: words['home.road.s1.text']},
    {id: 'after-a-wrong-turn-choose', title: words['home.road.s2.title'], text: words['home.road.s2.text']},
    {id: 'record-each-stop', title: words['home.road.s3.title'], text: words['home.road.s3.text']},
    {id: 'ask-for-a-change', title: words['home.road.s4.title'], text: words['home.road.s4.text']},
  ] as GuideStep[],
  after: words['home.road.after'],
};

export const concepts = {
  heading: words['home.concepts.heading'],
  items: [
    {id: 'the-plan-and-the-guidance-are-separate', term: words['home.concepts.split.title'], text: words['home.concepts.split.text']},
    {id: 'estimates-never-promises', term: words['home.concepts.estimates.title'], text: words['home.concepts.estimates.text']},
    {id: 'daily-allowances', term: words['home.concepts.allowance.title'], text: words['home.concepts.allowance.text']},
    {id: 'saved-trips-come-back-in-legs', term: words['home.concepts.saved.title'], text: words['home.concepts.saved.text']},
    {id: 'one-account-on-the-website-and-in-the-app', term: words['home.concepts.account.title'], text: words['home.concepts.account.text']},
  ] as GuideIdea[],
};

export const glossary = {
  heading: words['home.glossary.heading'],
  terms: [
    {term: words['home.glossary.held.term'], text: words['home.glossary.held.text']},
    {term: words['home.glossary.firstLast.term'], text: words['home.glossary.firstLast.text']},
    {term: words['home.glossary.window.term'], text: words['home.glossary.window.text']},
    {term: words['home.glossary.service.term'], text: words['home.glossary.service.text']},
    {term: words['home.glossary.locked.term'], text: words['home.glossary.locked.text']},
    {term: words['home.glossary.back.term'], text: words['home.glossary.back.text']},
    {term: words['home.glossary.new.term'], text: words['home.glossary.new.text']},
    {term: words['home.glossary.range.term'], text: words['home.glossary.range.text']},
    {term: words['home.glossary.outcome.term'], text: words['home.glossary.outcome.text']},
    {term: words['home.glossary.leg.term'], text: words['home.glossary.leg.text']},
    {term: words['home.glossary.byok.term'], text: words['home.glossary.byok.text']},
  ] as GuideTerm[],
};
