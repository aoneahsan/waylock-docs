/**
 * The JSON-LD every guide page is served with (docusaurus.config.ts headTags): the publisher Person, Zaions, this
 * guides site and Waylock itself. Person facts come from projects-finalization-record/ecosystem/owner-profile.json
 * (read 2026-12-18); the plan prices are the ones the website's /plans page states (Family is not on sale yet).
 */
const site = 'https://waylock-docs.aoneahsan.com';
const product = 'https://waylock.aoneahsan.com';
export const PERSON_ID = 'https://aoneahsan.com/#person';
const ZAIONS_ID = 'https://zaions.com/#organization';
export const APP_ID = `${product}/#app`;

const offer = (name: string, price: string, duration?: 'P1M' | 'P1Y') => ({
  '@type': 'Offer', name, price, priceCurrency: 'USD', url: `${product}/plans`,
  ...(duration ? {priceSpecification: {'@type': 'UnitPriceSpecification', price, priceCurrency: 'USD', billingDuration: duration, unitCode: duration === 'P1M' ? 'MON' : 'ANN'}} : {}),
});

export const publisherGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person', '@id': PERSON_ID, name: 'Ahsan Mahmood', alternateName: ['Ahsan', 'aoneahsan', 'a1ahsan', 'A1 Ahsan', 'AOne Ahsan'],
      url: 'https://aoneahsan.com/', jobTitle: 'Founder and developer, Zaions', worksFor: {'@id': ZAIONS_ID},
      sameAs: ['https://aoneahsan.com', 'https://zaions.com', 'https://github.com/aoneahsan', 'https://www.linkedin.com/in/aoneahsan',
        'https://www.npmjs.com/~aoneahsan', 'https://www.upwork.com/freelancers/aoneahsan', 'https://orcid.org/0009-0006-2311-8687'],
    },
    {
      '@type': 'Organization', '@id': ZAIONS_ID, name: 'Zaions', url: 'https://zaions.com/', logo: 'https://zaions.com/assets/logos/zaions-mark.png',
      founder: {'@id': PERSON_ID}, sameAs: ['https://zaions.com', 'https://github.com/aoneahsan'],
    },
    {'@type': 'WebSite', '@id': `${site}/#website`, url: `${site}/`, name: 'Waylock guides', inLanguage: 'en-GB', publisher: {'@id': PERSON_ID}, about: {'@id': APP_ID}},
    {
      '@type': 'SoftwareApplication', '@id': APP_ID, name: 'Waylock', url: `${product}/`,
      description: 'An Android route planner that holds a chosen stop in its position while the others are reordered, finds a stop within a distance range, and keeps your chosen route on the map after a wrong turn. Waylock is in internal testing.',
      applicationCategory: 'TravelApplication', operatingSystem: 'Android 8.0 or newer', image: `${product}/assets/waylock-og.png`,
      author: {'@id': PERSON_ID}, publisher: {'@id': PERSON_ID},
      offers: [offer('Free', '0'), offer('Pro, monthly', '9.99', 'P1M'), offer('Pro, yearly', '99.90', 'P1Y')],
    },
  ],
};
