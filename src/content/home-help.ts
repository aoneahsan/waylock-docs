import {translate} from '@docusaurus/Translate';
import type {GuideTerm} from './home-guide';

/**
 * The guide home's help sections (21 December 2026). Each troubleshooting row quotes a message or code the
 * Android app shows (waylock/app, feature/navigate, feature/trip, feature/delivery, core/maps strings) and says
 * what to do next. Plan facts come from the website's /plans page.
 */
const tr = (id: string, message: string): string => translate({id, message});

export const troubleshooting = {
  heading: tr('home.trouble.heading', 'Troubleshooting map: what a message means'),
  intro: tr('home.trouble.intro', 'Find the words on your screen, then the next step. Codes are worth keeping: they tell support which step stopped.'),
  groups: [
    {
      heading: tr('home.trouble.signIn.heading', 'Signing in'),
      rows: [
        {term: tr('home.trouble.g01.term', 'Code G01: Google sign-in closed before it finished'), text: tr('home.trouble.g01.text', 'The Google sheet was dismissed. Try again; if it keeps closing on its own, send the code.')},
        {term: tr('home.trouble.g02.term', 'Code G02: no Google account on this device'), text: tr('home.trouble.g02.text', 'Add a Google account in Android settings and try again. If one is already there, send the code.')},
        {term: tr('home.trouble.g03.term', 'Code G03: Google sign-in could not finish'), text: tr('home.trouble.g03.text', 'Try again. If it keeps happening, send the code with your phone model and Android version.')},
        {term: tr('home.trouble.a01.term', 'Codes A01, A02, A03: Waylock could not sign you in'), text: tr('home.trouble.a01.text', 'Google answered, but checking or restoring your Waylock account failed or timed out. Check your connection and try again, then send the code if it continues.')},
        {term: tr('home.trouble.deletion.term', 'This account is set to be deleted'), text: tr('home.trouble.deletion.text', 'Sign-in stops while a deletion waits. To keep the account, cancel the deletion on the website\'s delete-account page during the 7 days.')},
      ] as GuideTerm[],
    },
    {
      heading: tr('home.trouble.planning.heading', 'Planning'),
      rows: [
        {term: tr('home.trouble.m01.term', 'Code M01: the map has not loaded'), text: tr('home.trouble.m01.text', 'Check your connection and tap Try again. Choose a pin only after the map appears; if it stays blank, describe the screen to support.')},
        {term: tr('home.trouble.order.term', 'Could not find an order for these stops'), text: tr('home.trouble.order.text', 'The rules you set cannot all be met at once. Check the held stops and time windows, loosen one and optimise again.')},
        {term: tr('home.trouble.matrix.term', 'Travel-time data is unavailable'), text: tr('home.trouble.matrix.text', 'The order was still made, from approximate distances and times. Read it with that in mind.')},
        {term: tr('home.trouble.allowance.term', 'You have used today\'s planning allowance'), text: tr('home.trouble.allowance.text', 'The daily limit for your plan is reached. Check your plan on the website for a higher limit, or plan again tomorrow.')},
        {term: tr('home.trouble.range.term', 'No place matched this range'), text: tr('home.trouble.range.text', 'Widen the range by the step offered, or change the request. If the message says the stretch may be behind your current position, move the range further ahead.')},
      ] as GuideTerm[],
    },
    {
      heading: tr('home.trouble.road.heading', 'On the road'),
      rows: [
        {term: tr('home.trouble.capacity.term', 'Route choices are temporarily at capacity'), text: tr('home.trouble.capacity.text', 'The off-route choices could not load right now. Your locked route stays visible; try again when stopped.')},
        {term: tr('home.trouble.return.term', 'A return path is unavailable'), text: tr('home.trouble.return.text', 'There is no way back to the locked route from here, so there is no timed default either. Choose the new route or keep the locked line as a reference.')},
        {term: tr('home.trouble.outcome.term', 'The outcome was not saved'), text: tr('home.trouble.outcome.text', 'Try saving it again before moving on to the next stop, so History holds the right result.')},
        {term: tr('home.trouble.update.term', 'Update Waylock to keep going'), text: tr('home.trouble.update.text', 'A newer build is required. Take the update the screen offers; your saved stops stay in History while you do.')},
      ] as GuideTerm[],
    },
  ],
  support: tr('home.trouble.support', 'Still stuck? Email the code, your phone model, your Android version and the step you were on. Never send a password, an access key or a sign-in token.'),
};

export const plansInPractice = {
  heading: tr('home.plans.heading', 'What your plan changes in these guides'),
  paragraphs: [
    tr('home.plans.p1', 'Free costs nothing. It plans a run on your phone with held stops and First and Last, then opens the estimated order in Google Maps for the driving. Place searches inside Waylock are not included on Free, so stops come from map pins.'),
    tr('home.plans.p2', 'Pro is $9.99 a month or $99.90 a year, for one driver. It adds place search inside the app, the Trip planner, guidance inside Waylock with the locked route on top, and the off-route choices. Family, from $26.97 a month for three seats at $8.99 a seat, is Pro for a household and is not on sale yet.'),
    tr('home.plans.p3', 'Plans are bought on the website after signing in with Google, through Polar\'s checkout. Polar\'s billing portal is where you cancel or change your card. The app itself sells nothing.'),
  ],
};

export const aboutGuides = {
  heading: tr('home.aboutGuides.heading', 'How these guides are written and kept'),
  paragraphs: [
    tr('home.aboutGuides.p1', 'Every guide here describes the Android build in internal testing. The screens and messages are taken from the app itself, but none of the route controls has passed the device checks a release claim needs, so read the steps as how the app is designed to behave.'),
    tr('home.aboutGuides.p2', 'Each page shows the date it last changed, and a dated change also appears on the Updates page and in the RSS feed. When the release status moves, the release-status guide changes first and the rest follow.'),
    tr('home.aboutGuides.p3', 'The guides are written in English with British spelling, the same as the app and the website. Waylock is built by Ahsan Mahmood under the Zaions name, and the team answers at the support address below.'),
  ],
};
