import {translate} from '@docusaurus/Translate';

/**
 * The guide home's working sections (21 December 2026): setup, the first run, first tasks, concepts, a glossary,
 * a troubleshooting map and how plans touch the guides. Every line comes from the Android app's own strings
 * (waylock/feature/*, waylock/app/src/main/res/values/strings.xml), the website's /plans and /privacy, and the
 * other guides here. Screens are described as the internal-testing build has them; device checks remain open.
 */
const tr = (id: string, message: string): string => translate({id, message});

export const homeDefinition = tr('home.definition', 'Waylock is an Android route planner for drivers with several stops in a day: hold the stops that cannot move, and Waylock puts the rest in order around them.');

export type GuideStep = {title: string; text: string};
export type GuideTerm = {term: string; text: string};

export const setup = {
  index: tr('home.setup.index', '05 / Setup'),
  heading: tr('home.setup.heading', 'What you need before the first route'),
  paragraphs: [
    tr('home.setup.p1', 'An Android phone on Android 8.0 or newer, a Google account signed in on that phone, and an invitation to the internal test. Waylock is installed from Google Play through a private opt-in link; there is no public listing and no file to download yet.'),
    tr('home.setup.p2', 'You sign in with Google and nothing else. If the phone has no Google account, sign-in stops with code G02, so add one in Android settings first. A working connection matters too: the map, place search and routes are all requests to Google, and your plans are saved to your Waylock account.'),
    tr('home.setup.p3', 'Waylock asks for three permissions, each at the moment it needs it. Location is asked for when guidance needs your position, and you can still plan stops without it. Notifications are asked for only if you turn them on in Settings. The microphone is asked for when you tap Speak in the Assistant.'),
  ],
};

export const firstRun = {
  index: tr('home.firstRun.index', '06 / First run'),
  heading: tr('home.firstRun.heading', 'Your first ten minutes in the app'),
  intro: tr('home.firstRun.intro', 'This is the order the screens come in on a fresh install of the testing build.'),
  steps: [
    {title: tr('home.firstRun.s1.title', 'Continue with Google'), text: tr('home.firstRun.s1.text', 'Pick the account to use. Waylock restores it on later launches; if that fails, the screen names a code you can send to support.')},
    {title: tr('home.firstRun.s2.title', 'Read the one-line notice'), text: tr('home.firstRun.s2.text', 'A bar says that using Waylock means agreeing to the Privacy Policy and Terms, and that usage is counted to improve the app. Tap Okay.')},
    {title: tr('home.firstRun.s3.title', 'Go through the route primer'), text: tr('home.firstRun.s3.text', 'Three short lessons: keep a stop in place, find a stop along the way, choose after a wrong turn. They illustrate the controls and use no live search.')},
    {title: tr('home.firstRun.s4.title', 'Choose what Waylock can use'), text: tr('home.firstRun.s4.text', 'Set location and notifications to Ask when needed or Not now. Either way, you can change them later in Android settings.')},
  ] as GuideStep[],
};

export const firstDelivery = {
  index: tr('home.delivery.index', '07 / First task'),
  heading: tr('home.delivery.heading', 'Plan your first delivery run'),
  intro: tr('home.delivery.intro', 'Six steps from an empty Delivery planner to an order you can drive. The route controls guide explains the reasoning behind each one.'),
  steps: [
    {title: tr('home.delivery.s1.title', 'Add the stops'), text: tr('home.delivery.s1.text', 'Search a place or address, or tap the map and choose Use this point. On Free, a pin is the way in, because Free includes no Waylock-funded place searches.')},
    {title: tr('home.delivery.s2.title', 'Fix what cannot move'), text: tr('home.delivery.s2.text', 'Hold position keeps a stop at its number. First and Last pin it to an end. "Visit before" ties it to another stop.')},
    {title: tr('home.delivery.s3.title', 'Add windows if you need them'), text: tr('home.delivery.s3.text', 'Give a stop a window start and end, typed as YYYY-MM-DD HH:mm, and a service time in whole minutes. Leave both empty when they do not matter.')},
    {title: tr('home.delivery.s4.title', 'Optimise the remaining stops'), text: tr('home.delivery.s4.text', 'Waylock works out an order for everything you left free. Held stops stay where they are.')},
    {title: tr('home.delivery.s5.title', 'Review your stop order'), text: tr('home.delivery.s5.text', 'Each fixed stop shows its reason, and a stop that may miss its window is flagged. Edit stops if something looks wrong.')},
    {title: tr('home.delivery.s6.title', 'Use the order'), text: tr('home.delivery.s6.text', 'Free opens it in Google Maps. On Pro, Use this order saves it for guidance inside Waylock, and at each stop you record Delivered, Could not deliver or Skip for now.')},
  ] as GuideStep[],
};

export const firstTrip = {
  index: tr('home.trip.index', '08 / Second task'),
  heading: tr('home.trip.heading', 'Plan a trip with a stop by distance'),
  intro: tr('home.trip.intro', 'The Trip planner comes with Pro. It suits a long drive where you know roughly how far along you want a stop.'),
  steps: [
    {title: tr('home.trip.s1.title', 'Set both ends'), text: tr('home.trip.s1.text', 'Choose a starting point and a destination. Ranges are measured along the road between them.')},
    {title: tr('home.trip.s2.title', 'Describe the stop'), text: tr('home.trip.s2.text', 'Type what you want and the from and to distances, such as a petrol stop between 100 and 150 km. Switch to miles if you prefer.')},
    {title: tr('home.trip.s3.title', 'Pick where the range starts'), text: tr('home.trip.s3.text', 'Measure from the trip origin, or from the previous stop when one request depends on another.')},
    {title: tr('home.trip.s4.title', 'Choose a match'), text: tr('home.trip.s4.text', 'Find stops lists the places in range, each with about how many minutes it adds and how far along the route it sits. Pick one per request, then preview the route.')},
  ] as GuideStep[],
  afterwards: tr('home.trip.afterwards', 'Already on the road? Add a stop to this trip opens "Ask for a stop ahead": a request and a distance, a proposed place with the time it adds, and Confirm stop before anything changes.'),
};

export const onTheRoad = {
  index: tr('home.road.index', '09 / On the road'),
  heading: tr('home.road.heading', 'Drive the route you chose'),
  intro: tr('home.road.intro', 'What the guidance screens are designed to do once a Pro route is running. Pull over before you choose anything.'),
  steps: [
    {title: tr('home.road.s1.title', 'Confirm the route'), text: tr('home.road.s1.text', 'Route preview offers the routes Google found, with minutes and distance for each. The one you confirm becomes the route you lock, and Start guidance hands it to Google\'s turn-by-turn.')},
    {title: tr('home.road.s2.title', 'After a wrong turn, choose'), text: tr('home.road.s2.text', 'A sheet shows your locked route, a dashed way back and a dotted new route, each with about how many minutes it adds or saves. Without a choice, guidance heads back after 15 seconds.')},
    {title: tr('home.road.s3.title', 'Record each stop'), text: tr('home.road.s3.text', 'On arrival, choose Delivered, Could not deliver or Skip for now, then Save outcome before moving on. A failed save asks you to try again first.')},
    {title: tr('home.road.s4.title', 'Ask for a change'), text: tr('home.road.s4.text', 'The Assistant takes a typed request, or a spoken one after you tap Speak. It shows a proposed change, and only Confirm change applies it.')},
  ] as GuideStep[],
  after: tr('home.road.after', 'Ended early? Saved trip ready appears in History with each outcome. Review the remaining route, let Waylock check a fresh one, and start the next leg when you are ready. Nothing resumes on its own, and an outcome you recorded never changes because a route check failed.'),
};

export const concepts = {
  heading: tr('home.concepts.heading', 'How Waylock thinks about a route'),
  items: [
    {term: tr('home.concepts.split.title', 'The plan and the guidance are separate'), text: tr('home.concepts.split.text', 'Waylock decides the order of your stops and keeps the route you chose. Turn-by-turn guidance comes from Google, through Google Maps on Free or the Navigation SDK inside Waylock on Pro. When guidance reroutes, the line you locked is still Waylock\'s own overlay, so it does not disappear with it.')},
    {term: tr('home.concepts.estimates.title', 'Estimates, never promises'), text: tr('home.concepts.estimates.text', 'An order uses current travel-time data when it is available and approximate distances when it is not, and the result says which. Times carry "about". No guide here promises the shortest route, a deadline or an arrival time.')},
    {term: tr('home.concepts.allowance.title', 'Daily allowances'), text: tr('home.concepts.allowance.text', 'Each plan has a daily allowance for planning, place searches and Waylock-funded AI requests. When one runs out, the app says so in plain words and points you to Plans. A "temporarily at capacity" message is different: it means the shared service is busy, so try again later.')},
    {term: tr('home.concepts.saved.title', 'Saved trips come back in legs'), text: tr('home.concepts.saved.text', 'A started trip is saved with each stop\'s outcome. Picking it up needs a fresh route check, and a long trip returns as several legs, each reviewed and started on its own. Outcomes you already recorded stay in History.')},
    {term: tr('home.concepts.account.title', 'One account on the website and in the app'), text: tr('home.concepts.account.text', 'Plans are bought on the website and reach the app once payment is confirmed and you are signed in with the same Google account. Account deletion also starts on the website, from a signed-in page.')},
  ] as GuideTerm[],
};

export const glossary = {
  heading: tr('home.glossary.heading', 'Glossary of Waylock terms'),
  terms: [
    {term: tr('home.glossary.held.term', 'Held stop'), text: tr('home.glossary.held.text', 'A stop kept at its position number while the others are reordered. Release position frees it again.')},
    {term: tr('home.glossary.firstLast.term', 'First, Last, Visit before'), text: tr('home.glossary.firstLast.text', 'Ordering rules: a stop at either end of the run, or a stop that has to come before another one.')},
    {term: tr('home.glossary.window.term', 'Time window'), text: tr('home.glossary.window.text', 'The start and end time a stop should be visited within. Missing one is shown as a warning, not hidden.')},
    {term: tr('home.glossary.service.term', 'Service time'), text: tr('home.glossary.service.text', 'The whole minutes you expect to spend at a stop.')},
    {term: tr('home.glossary.locked.term', 'Locked route'), text: tr('home.glossary.locked.text', 'The route you confirmed before guidance, drawn by Waylock so it stays visible after a reroute.')},
    {term: tr('home.glossary.back.term', 'Back to your route'), text: tr('home.glossary.back.text', 'The dashed line towards your locked route after a wrong turn. It is the default after 15 seconds without a choice.')},
    {term: tr('home.glossary.new.term', 'New route'), text: tr('home.glossary.new.text', 'The dotted line that continues from where you are instead of returning.')},
    {term: tr('home.glossary.range.term', 'Distance range'), text: tr('home.glossary.range.text', 'A from and to distance along the road where a trip stop should fall, in kilometres or miles.')},
    {term: tr('home.glossary.outcome.term', 'Stop outcome'), text: tr('home.glossary.outcome.text', 'What happened at a stop: Delivered, Could not deliver or Skipped. Outcomes are saved with the trip.')},
    {term: tr('home.glossary.leg.term', 'Leg'), text: tr('home.glossary.leg.text', 'One part of a long saved trip, started on its own after a fresh route check.')},
    {term: tr('home.glossary.byok.term', 'Your own AI key'), text: tr('home.glossary.byok.text', 'An Anthropic or OpenAI key you add in Settings. It is encrypted on the phone, lifts only Waylock\'s daily AI cap, and your provider may charge you for its use.')},
  ] as GuideTerm[],
};
