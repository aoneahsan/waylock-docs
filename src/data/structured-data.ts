/**
 * The JSON-LD every guide page is served with (docusaurus.config.ts headTags): the publisher Person, Zaions, this
 * guides site and Waylock itself. Person facts come from projects-finalization-record/ecosystem/owner-profile.json
 * (read 2026-12-27); the plan prices are the ones the website's /plans page states.
 */
import type {Words} from '../i18n/files';

const site = 'https://waylock-docs.aoneahsan.com';
const product = 'https://waylock.aoneahsan.com';
export const PERSON_ID = 'https://aoneahsan.com/#person';
const ZAIONS_ID = 'https://zaions.com/#organization';
export const APP_ID = `${product}/#app`;
/** The one name of this site, in every language: og:site_name, the WebSite node, the manifest and llms-full.txt. */
export const SITE_NAME = 'Waylock guides';

const offer = (name: string, price: string, duration?: 'P1M' | 'P1Y') => ({
  '@type': 'Offer', name, price, priceCurrency: 'USD', url: `${product}/plans`,
  ...(duration ? {priceSpecification: {'@type': 'UnitPriceSpecification', price, priceCurrency: 'USD', billingDuration: duration, unitCode: duration === 'P1M' ? 'MON' : 'ANN'}} : {}),
});

/** @param base - where this language's guides start, with its trailing slash */
export const publisherGraph = (words: Words, htmlLang: string, base: string) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person', '@id': PERSON_ID, name: 'Ahsan Mahmood', alternateName: ['Ahsan', 'aoneahsan', 'a1ahsan', 'A1 Ahsan', 'AOne Ahsan'],
      url: 'https://aoneahsan.com/', jobTitle: words['data.jobTitle'], worksFor: {'@id': ZAIONS_ID},
      sameAs: ['https://aoneahsan.com', 'https://zaions.com', 'https://github.com/aoneahsan', 'https://www.linkedin.com/in/aoneahsan',
        'https://www.npmjs.com/~aoneahsan', 'https://www.upwork.com/freelancers/aoneahsan', 'https://orcid.org/0009-0006-2311-8687'],
    },
    {
      '@type': 'Organization', '@id': ZAIONS_ID, name: 'Zaions', alternateName: ['Zaions products', 'Zaions projects'], url: 'https://zaions.com/', logo: 'https://zaions.com/assets/logos/zaions-mark.png',
      founder: {'@id': PERSON_ID}, sameAs: ['https://zaions.com', 'https://github.com/aoneahsan'],
    },
    {'@type': 'WebSite', '@id': `${site}${base}#website`, url: `${site}${base}`, name: SITE_NAME, ...(words['site.title'] === SITE_NAME ? {} : {alternateName: words['site.title']}), inLanguage: htmlLang, publisher: {'@id': PERSON_ID}, about: {'@id': APP_ID}},
    {
      '@type': 'SoftwareApplication', '@id': APP_ID, name: 'Waylock', url: `${product}/`,
      description: words['data.app'],
      applicationCategory: 'TravelApplication', operatingSystem: words['data.system'], image: `${product}/assets/waylock-og.png`,
      author: {'@id': PERSON_ID}, publisher: {'@id': PERSON_ID},
      offers: [offer(words['data.offer.free'], '0'), offer(words['data.offer.month'], '9.99', 'P1M'), offer(words['data.offer.year'], '99.90', 'P1Y'),
        offer(words['data.offer.familyMonth'], '26.97', 'P1M'), offer(words['data.offer.familyYear'], '269.70', 'P1Y')],
    },
  ],
});
