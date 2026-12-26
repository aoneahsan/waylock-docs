import words from '@words/shared.json';
import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';
import {currentLocale} from '../i18n/current';
import {websiteHref} from '../i18n/locales';
import {openStorage} from './storage';

const SEEN_KEY = 'legal-notice-seen';
const VISIBLE_MS = 10_000;
const SITE = 'https://waylock.aoneahsan.com';

function link(label: string, href: string): HTMLAnchorElement {
  const anchor = document.createElement('a');
  anchor.href = websiteHref(href, currentLocale);
  anchor.textContent = label;
  return anchor;
}

function show(): void {
  const wrap = document.createElement('div');
  wrap.className = 'legal-notice-wrap';
  const bar = document.createElement('div');
  bar.className = 'legal-notice';
  bar.setAttribute('role', 'status');
  bar.setAttribute('aria-live', 'polite');
  const terms = document.createElement('p');
  const links: Record<string, HTMLAnchorElement> = {
    '{privacy}': link(words['notice.terms.privacy'], `${SITE}/privacy`),
    '{terms}': link(words['notice.terms.terms'], `${SITE}/terms`),
  };
  terms.append(...words['notice.terms'].split(/(\{\w+\})/).map(part => links[part] ?? part));
  const usage = document.createElement('p');
  usage.textContent = words['notice.usage'];
  const copy = document.createElement('div');
  copy.append(terms, usage);
  const okay = document.createElement('button');
  okay.type = 'button';
  okay.textContent = words['notice.okay'];
  bar.append(copy, okay);
  wrap.append(bar);

  let timer = 0;
  let hovered = false;
  let focused = false;
  const onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') close();
  };
  function close(): void {
    window.clearTimeout(timer);
    document.removeEventListener('keydown', onKey);
    wrap.remove();
  }
  const run = (): void => {
    window.clearTimeout(timer);
    if (!hovered && !focused) timer = window.setTimeout(close, VISIBLE_MS);
  };
  bar.addEventListener('mouseenter', () => { hovered = true; run(); });
  bar.addEventListener('mouseleave', () => { hovered = false; run(); });
  bar.addEventListener('focusin', () => { focused = true; run(); });
  bar.addEventListener('focusout', () => { focused = false; run(); });
  okay.addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.append(wrap);
  run();
}

/** Shows the one quiet legal bar once per browser, marked seen the moment it shows. */
async function showLegalNoticeOnce(): Promise<void> {
  try {
    const storage = await openStorage();
    if (storage.getSync(SEEN_KEY, {storage: 'localStorage'})) return;
    storage.setSync(SEEN_KEY, true, {storage: 'localStorage'});
    show();
  } catch {
    // Without storage the bar could not stay once-only, so it does not show at all.
  }
}

if (ExecutionEnvironment.canUseDOM) {
  if (document.readyState === 'complete') void showLegalNoticeOnce();
  else window.addEventListener('load', () => { void showLegalNoticeOnce(); }, {once: true});
}
