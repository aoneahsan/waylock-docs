import siteConfig from '@generated/docusaurus.config';
import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';

import {afterQuietStart} from './quietStart';

/**
 * GA4, Clarity and Amplitude for the guides. The guides have no signed-in page,
 * so replay may run everywhere. Only the path travels: a query or hash can hold a search term.
 * Google hears nothing while a search is on screen, because the page's title repeats the word.
 */
type Ids = {gaId: string; clarityId: string; amplitudeKey: string};
type Host = Window & Record<`ga-disable-${string}`, boolean> & {clarity?: Queue; dataLayer?: IArguments[]; gtag?: (...args: unknown[]) => void};
type Queue = {(...args: unknown[]): void; q?: IArguments[]};

const ids = (siteConfig.customFields?.analytics ?? {gaId: '', clarityId: '', amplitudeKey: ''}) as Ids;
const DEVICE_KEY = 'waylock-docs-analytics-device';

let device: Promise<string> | null = null;

/** One anonymous id per browser, kept through strata-storage like every other stored value. */
function deviceId(): Promise<string> {
  device ??= import('strata-storage')
    .then(({defineStorage}) => defineStorage({namespace: 'waylock', keyPrefix: false, adapters: {localStorage: {}}, defaultStorages: ['localStorage']}))
    .then(storage => {
      const saved = storage.getSync(DEVICE_KEY, {storage: 'localStorage'});
      if (typeof saved === 'string' && saved) return saved;
      const created = crypto.randomUUID();
      storage.setSync(DEVICE_KEY, created, {storage: 'localStorage'});
      return created;
    })
    .catch(() => crypto.randomUUID());
  return device;
}

/** The search page (`?q=`), or a page opened from it with the word marked (`?_highlight=`). Its title repeats the word. */
function showsSearch(): boolean {
  const query = new URLSearchParams(window.location.search);
  return query.has('q') || query.has('_highlight');
}

/**
 * Google's script held a slowed phone for about half a second when the preset put it in the page's head. Views are
 * queued here from the first moment; the script that sends them comes at the first touch or once the page is quiet.
 */
function startGoogle(id: string): void {
  const vendor = window as unknown as Host;
  vendor[`ga-disable-${id}`] = showsSearch();
  const layer = (vendor.dataLayer ??= []);
  // gtag.js reads `arguments` objects and passes over a plain array in silence.
  vendor.gtag = function gtag() { layer.push(arguments); }; // eslint-disable-line prefer-rest-params
  vendor.gtag('js', new Date());
  vendor.gtag('set', {page_location: location.origin + location.pathname, page_referrer: document.referrer.split('?')[0]});
  vendor.gtag('config', id, {anonymize_ip: true});
  void afterQuietStart().then(() => {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.append(script);
  });
}

function startClarity(projectId: string): void {
  const vendor = window as Window & {clarity?: Queue};
  const queue: Queue = function clarity() { (queue.q ??= []).push(arguments); }; // eslint-disable-line prefer-rest-params
  vendor.clarity = queue;
  // The tag comes with the reader's first touch, key or scroll, never with the page (owner, 2026-12-21): it sets
  // third-party cookies as it starts. The queue above keeps earlier events.
  const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
  const onTouch = (): void => {
    for (const name of events) window.removeEventListener(name, onTouch, true);
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${projectId}`;
    document.head.append(script);
  };
  for (const name of events) window.addEventListener(name, onTouch, {capture: true, passive: true});
}

async function sendAmplitude(path: string): Promise<void> {
  const deviceIdValue = await deviceId();
  await fetch('https://api2.amplitude.com/2/httpapi', {
    method: 'POST', keepalive: true, credentials: 'omit', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({api_key: ids.amplitudeKey, events: [{
      event_type: 'page_viewed', device_id: deviceIdValue, time: Date.now(), platform: 'Web',
      event_properties: {path, site: 'docs'},
    }]}),
  }).catch(() => undefined);
}

if (ExecutionEnvironment.canUseDOM && ids.gaId) startGoogle(ids.gaId);
if (ExecutionEnvironment.canUseDOM && ids.clarityId) startClarity(ids.clarityId);

export function onRouteDidUpdate({location, previousLocation}: {location: Location; previousLocation: Location | null}): void {
  if (!ExecutionEnvironment.canUseDOM) return;
  if (ids.amplitudeKey) void sendAmplitude(location.pathname);
  const vendor = window as unknown as Host;
  if (ids.gaId) vendor[`ga-disable-${ids.gaId}`] = showsSearch();
  vendor.clarity?.('event', 'page_viewed');
  // `config` counts the first page; every page after it is counted here, once its title is in place.
  if (previousLocation === null || previousLocation.pathname === location.pathname || showsSearch()) return;
  window.setTimeout(() => {
    vendor.gtag?.('set', {page_location: window.location.origin + location.pathname});
    vendor.gtag?.('event', 'page_view');
  });
}
