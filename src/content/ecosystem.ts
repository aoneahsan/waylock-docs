import {interpolate} from '@docusaurus/Interpolate';
import words from '@words/ecosystem.json';
import roster from '../data/ecosystem.json';

/**
 * "More from Zaions" for the guides site. Products come from the vendored roster (src/data/ecosystem.json, record
 * commit in its sourceCommit), Waylock removed there and again here. Each line is this site's own angle: what a
 * reader would go to that product's guides to learn. Facts only from the roster's records; no prices.
 */
export type EcosystemProduct = {id: string; name: string; visitName?: string; url: string; docsUrl?: string | null; category: string; logo: string; featured?: boolean};

const lines: Record<string, string> = {
  'aoneahsan-portfolio': words['ecosystem.product.aoneahsan-portfolio'],
  slackvault: words['ecosystem.product.slackvault'],
  ztools: words['ecosystem.product.ztools'],
  'native-update': words['ecosystem.product.native-update'],
  netcage: words['ecosystem.product.netcage'],
  habitforge: words['ecosystem.product.habitforge'],
  eatthis: words['ecosystem.product.eatthis'],
  lifewell: words['ecosystem.product.lifewell'],
  rentparty: words['ecosystem.product.rentparty'],
  clearhire: words['ecosystem.product.clearhire'],
  trizlink: words['ecosystem.product.trizlink'],
  'video-controls-plus': words['ecosystem.product.video-controls-plus'],
  achat: words['ecosystem.product.achat'],
  callvault: words['ecosystem.product.callvault'],
  'capacitor-auth-manager': words['ecosystem.product.capacitor-auth-manager'],
  empora: words['ecosystem.product.empora'],
  labflow: words['ecosystem.product.labflow'],
  'linux-cleanup': words['ecosystem.product.linux-cleanup'],
  macleanup: words['ecosystem.product.macleanup'],
  pregnancypal: words['ecosystem.product.pregnancypal'],
  smsapp: words['ecosystem.product.smsapp'],
  'strata-storage': words['ecosystem.product.strata-storage'],
  tilawah: words['ecosystem.product.tilawah'],
  windowsweep: words['ecosystem.product.windowsweep'],
  learnquest: words['ecosystem.product.learnquest'],
};

export const ecosystemProducts: EcosystemProduct[] = (roster.products as EcosystemProduct[]).filter(product => product.id !== 'waylock');
export const featuredProducts = ecosystemProducts.filter(product => product.featured);
/** "{name} guides": the link to another product's guides site. */
export const ecosystemGuides = (name: string): string => interpolate(words['ecosystem.guides'], {name});
/** "Visit {name}": the link to another product's own site. */
export const ecosystemVisit = (name: string): string => interpolate(words['ecosystem.visit'], {name});
/** "More about {name}": the link to that product's page in these guides. */
export const ecosystemAbout = (name: string): string => interpolate(words['ecosystem.about'], {name});
export const ecosystemPath = (id: string): string => `/ecosystem/${id}/`;
/** The products before and after this one in the roster, so each page is reached from three places: the list and its two neighbours. */
export const ecosystemNeighbours = (id: string): EcosystemProduct[] => {
  const at = ecosystemProducts.findIndex(product => product.id === id);
  const count = ecosystemProducts.length;
  return [ecosystemProducts[(at - 1 + count) % count], ecosystemProducts[(at + 1) % count]];
};
export const ecosystemLine = (id: string): string => lines[id] ?? '';

export const ecosystemCopy = {
  kicker: words['ecosystem.kicker'],
  title: words['ecosystem.title'],
  intro: words['ecosystem.intro'],
  all: words['ecosystem.all'],
  trail: words['ecosystem.item.trail'],
  runs: words['ecosystem.item.runs'],
  pageTitle: words['ecosystem.page.title'],
  pageDescription: words['ecosystem.page.description'],
  pageLead: interpolate(words['ecosystem.page.lead'], {count: String(ecosystemProducts.length + 1)}),
};
