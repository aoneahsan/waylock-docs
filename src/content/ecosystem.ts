import {translate} from '@docusaurus/Translate';
import roster from '../data/ecosystem.json';

/**
 * "More from Zaions" for the guides site. Products come from the vendored roster (src/data/ecosystem.json, record
 * commit in its sourceCommit), Waylock removed there and again here. Each line is this site's own angle: what a
 * reader would go to that product's guides to learn. Facts only from the roster's records; no prices.
 */
export type EcosystemProduct = {id: string; name: string; visitName?: string; url: string; docsUrl?: string | null; category: string; logo: string; featured?: boolean};

const lines: Record<string, string> = {
  'aoneahsan-portfolio': translate({id: 'ecosystem.product.aoneahsan-portfolio', message: 'The developer’s own site: what he has shipped since January 2018 and how he takes on new work.'}),
  slackvault: translate({id: 'ecosystem.product.slackvault', message: 'A read-only copy of your team’s Slack; its guides cover setting up the Slack app and the Firebase project.'}),
  ztools: translate({id: 'ecosystem.product.ztools', message: 'A site of small text, image and developer tools; its guides say which ones run in your browser and which use a server.'}),
  'native-update': translate({id: 'ecosystem.product.native-update', message: 'Over-the-air updates for Capacitor apps; its guides cover signing a bundle and rolling one back.'}),
  netcage: translate({id: 'ecosystem.product.netcage', message: 'Blocks the internet for chosen Android apps; its guides explain profiles and schedules by time of day.'}),
  habitforge: translate({id: 'ecosystem.product.habitforge', message: 'A habit tracker drawn as a rope; its guides show how a missed day frays it and how check-ins work.'}),
  eatthis: translate({id: 'ecosystem.product.eatthis', message: 'Food lookup by nutrient, mood or time of day; its guides explain how a serving is measured.'}),
  lifewell: translate({id: 'ecosystem.product.lifewell', message: 'Pages for the people in your life and a family tree; its guides cover sharing photos and notes with them.'}),
  rentparty: translate({id: 'ecosystem.product.rentparty', message: 'A property-trading board game for one phone, CPU players or an online room; its guides hold the rules.'}),
  clearhire: translate({id: 'ecosystem.product.clearhire', message: 'Resumes exported as PDF and DOCX, plus a job-application tracker; its guides walk through both.'}),
  trizlink: translate({id: 'ecosystem.product.trizlink', message: 'Editable short links, link-in-bio pages and QR codes; its guides cover changing where a link goes.'}),
  'video-controls-plus': translate({id: 'ecosystem.product.video-controls-plus', message: 'Its guides list all 40+ keyboard shortcuts and what each control does.'}),
  achat: translate({id: 'ecosystem.product.achat', message: 'Messaging by username, invite link or QR code; its guides explain who can reach you.'}),
  callvault: translate({id: 'ecosystem.product.callvault', message: 'Its guides explain which recordings stay on the phone and how private backup works.'}),
  'capacitor-auth-manager': translate({id: 'ecosystem.product.capacitor-auth-manager', message: 'Its guides walk a Capacitor app through Google sign-in setup on each platform.'}),
  empora: translate({id: 'ecosystem.product.empora', message: 'Its guides go module by module through what a WooCommerce shop can switch on.'}),
  labflow: translate({id: 'ecosystem.product.labflow', message: 'Lab orders, samples and results; its guides follow a result through validation to release.'}),
  'linux-cleanup': translate({id: 'ecosystem.product.linux-cleanup', message: 'A Linux cleanup command; its guides list each path it can clear and how the dry run works.'}),
  macleanup: translate({id: 'ecosystem.product.macleanup', message: 'A Mac cleanup script in numbered sections you can read before running it, with a dry run.'}),
  pregnancypal: translate({id: 'ecosystem.product.pregnancypal', message: 'Pregnancy tracking week by week; its guides explain the logs and the report for a doctor visit.'}),
  smsapp: translate({id: 'ecosystem.product.smsapp', message: 'Bulk texts sent from your own Android phone; its guides explain the gaps between messages.'}),
  'strata-storage': translate({id: 'ecosystem.product.strata-storage', message: 'One storage API across browser and native storage; its guides compare each adapter.'}),
  tilawah: translate({id: 'ecosystem.product.tilawah', message: 'Tajweed and Tafseer lessons with progress, and live recitation sessions booked in your timezone.'}),
  windowsweep: translate({id: 'ecosystem.product.windowsweep', message: 'A Windows cleanup that names each path first and offers a dry run that removes nothing.'}),
};

export const ecosystemProducts: EcosystemProduct[] = (roster.products as EcosystemProduct[]).filter(product => product.id !== 'waylock');
export const featuredProducts = ecosystemProducts.filter(product => product.featured);
/** "{name} guides": the link to another product's guides site. */
export const ecosystemGuides = (name: string): string => translate({id: 'ecosystem.guides', message: '{name} guides'}, {name});
export const ecosystemLine = (id: string): string => lines[id] ?? '';

export const ecosystemCopy = {
  kicker: translate({id: 'ecosystem.kicker', message: 'More apps by Ahsan Mahmood'}),
  title: translate({id: 'ecosystem.title', message: 'More from Zaions'}),
  intro: translate({id: 'ecosystem.intro', message: 'Waylock is one of the products Ahsan Mahmood builds under Zaions. Each of these has its own guides too.'}),
  all: translate({id: 'ecosystem.all', message: 'See all products from Zaions'}),
  pageTitle: translate({id: 'ecosystem.page.title', message: 'Products from Zaions'}),
  pageDescription: translate({id: 'ecosystem.page.description', message: 'The other products Ahsan Mahmood builds under the Zaions name, with a line on what each one\'s guides cover and followed links to its own site and guides.'}),
  pageLead: translate({id: 'ecosystem.page.lead', message: 'Waylock is one of {count} products Ahsan Mahmood builds and runs under Zaions. Each card links to the product\'s own site and, where it has one, to its guides.'}, {count: String(ecosystemProducts.length + 1)}),
};
