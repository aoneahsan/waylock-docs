import words from '@words/shared.json';
import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';

import {holdPage} from './holdPage';
import {openStorage} from './storage';

/**
 * The one Appearance control for the guides (D-102): the Waylock website's panel, axes and words, opened from the
 * header button in docusaurus.config.ts. static/appearance-prepaint.js applies the saved choices before paint.
 */
type Axis = {key: string; attr: string; def: string; values: string[]};

let panel: HTMLElement | null = null;
/** Gives the page back after the panel covered it. */
let release: (() => void) | null = null;
let audio: AudioContext | null = null;

const text = (key: string): string => (words as Record<string, string>)[key];
const root = (): HTMLElement => document.documentElement;
const axes = (): Axis[] => (window as Window & {WAYLOCK_AXES?: Axis[]}).WAYLOCK_AXES ?? [];
const resolve = (value: string): string =>
  value === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : value;

function make<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Saved through strata-storage under the website's keys (waylock:pref:<axis>), which the pre-paint script reads. */
function save(key: string, value: string): void {
  void openStorage().then(store => store.setSync(`pref:${key}`, value, {storage: 'localStorage'})).catch(() => undefined);
}

function showResolved(preference: string): void {
  const resolved = resolve(preference);
  root().setAttribute('data-theme', resolved);
  root().setAttribute('data-appearance', resolved);
}

function sync(): void {
  panel?.querySelectorAll<HTMLElement>('[role=radio]').forEach(card => {
    const chosen = root().getAttribute(`data-${card.dataset.axis}`) === card.dataset.value;
    card.setAttribute('aria-checked', String(chosen));
    card.tabIndex = chosen ? 0 : -1;
  });
}

function applyAxis(axis: Axis, value: string): void {
  if (!axis.values.includes(value)) return;
  root().setAttribute(`data-${axis.attr}`, value);
  if (axis.key === 'appearance') showResolved(value);
  save(axis.key, value);
  sync();
}

/** Under 640px the open panel fills the screen: nothing behind it takes focus, a press or a screen reader until it closes. */
function cover(on: boolean): void {
  if (!panel) return;
  const full = on && window.innerWidth < 640;
  panel.setAttribute('aria-modal', String(full));
  if (!full) {
    release?.();
    release = null;
  } else release ??= holdPage(panel);
  document.querySelector('[data-action=theme]')?.setAttribute('aria-expanded', String(on));
}

function close(returnFocus = true): void {
  if (!panel || panel.hidden) return;
  panel.hidden = true;
  cover(false);
  if (returnFocus) document.querySelector<HTMLElement>('[data-action=theme]')?.focus();
}

function preview(axis: Axis, value: string, card: HTMLElement): void {
  const shape = (className: string, text?: string) => {
    const node = make('span', className, text);
    node.setAttribute('aria-hidden', 'true');
    card.append(node);
  };
  if (axis.key === 'palette') shape(`theme-swatch theme-swatch-${value}`);
  if (axis.key === 'radius') shape(`theme-radius-preview theme-radius-${value}`);
  if (axis.key === 'density') shape(`theme-density-preview theme-density-${value}`);
  if (axis.key === 'surface-style') shape(`theme-surface-preview theme-surface-${value}`);
  if (axis.key === 'type-scale' || axis.key === 'font') shape(`theme-type-preview theme-type-${value}`, 'Aa');
}

function build(): HTMLElement {
  const aside = make('aside', 'theme-panel');
  aside.id = 'waylock-theme-panel';
  aside.hidden = true;
  aside.setAttribute('role', 'dialog');
  aside.setAttribute('aria-modal', 'false');
  aside.setAttribute('aria-label', words['theme.title']);
  const head = make('div', 'theme-panel-head');
  const title = make('div');
  title.append(make('p', 'theme-kicker', words['theme.yourView']), make('h2', '', words['theme.title']));
  const closeButton = make('button', 'theme-close', '×');
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', words['theme.close']);
  closeButton.addEventListener('click', () => close());
  head.append(title, closeButton);
  const options = make('div', 'theme-options');
  for (const axis of axes()) {
    const field = make('section', 'theme-axis');
    const heading = make('h3', '', text(`theme.axis.${axis.key}`));
    heading.id = `axis-${axis.key}`;
    const cards = make('div', 'theme-cards');
    cards.setAttribute('role', 'radiogroup');
    cards.setAttribute('aria-labelledby', heading.id);
    for (const value of axis.values) {
      const card = make('button', 'theme-card');
      card.type = 'button';
      card.dataset.axis = axis.attr;
      card.dataset.value = value;
      card.setAttribute('role', 'radio');
      preview(axis, value, card);
      card.append(make('span', '', text(`theme.${axis.key}-${value}`)));
      card.addEventListener('click', () => applyAxis(axis, value));
      cards.append(card);
    }
    cards.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const index = axis.values.indexOf(root().getAttribute(`data-${axis.attr}`) ?? axis.def);
      const step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? axis.values.length - 1
        : (index + step + axis.values.length) % axis.values.length;
      applyAxis(axis, axis.values[next]);
      cards.querySelector<HTMLElement>(`[data-value="${axis.values[next]}"]`)?.focus();
    });
    field.append(heading, cards);
    options.append(field);
  }
  const foot = make('div', 'theme-panel-foot');
  const reset = make('button', 'button-outline', words['theme.reset']);
  reset.type = 'button';
  reset.addEventListener('click', () => axes().forEach(axis => applyAxis(axis, axis.def)));
  foot.append(reset);
  aside.append(head, make('p', 'theme-intro', words['theme.intro']), options, foot);
  document.body.append(aside);
  // The button names its panel only once the panel is on the page.
  document.querySelector('[data-action=theme]')?.setAttribute('aria-controls', aside.id);
  return aside;
}

function click(event: MouseEvent): void {
  const target = event.target as Element | null;
  if (target?.closest?.('[data-action=theme]')) {
    panel ??= build();
    if (!panel.hidden) {
      close();
      return;
    }
    panel.hidden = false;
    sync();
    cover(true);
    panel.querySelector<HTMLElement>('.theme-close')?.focus();
    return;
  }
  if (root().dataset.sound === 'on' && target?.closest?.('button')) {
    try {
      audio ??= new AudioContext();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.frequency.value = 470;
      gain.gain.value = 0.025;
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start();
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.045);
      oscillator.stop(audio.currentTime + 0.05);
    } catch { /* Sound stays optional when the browser withholds audio. */ }
  }
}

if (ExecutionEnvironment.canUseDOM) {
  // Delegated: the navbar re-renders on route changes, the button with it.
  document.addEventListener('click', click);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  document.addEventListener('pointerdown', event => {
    const target = event.target as Element | null;
    if (panel && !panel.hidden && !panel.contains(target) && !target?.closest?.('[data-action=theme]')) close(false);
  });
  window.addEventListener('resize', () => { if (panel && !panel.hidden) cover(true); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (root().getAttribute('data-theme-preference') === 'system') showResolved('system');
  });
}

/** Another page opens uncovered: the panel closes with the page it was opened on. */
export function onRouteDidUpdate({location, previousLocation}: {location: Location; previousLocation: Location | null}): void {
  if (previousLocation && previousLocation.pathname !== location.pathname) close(false);
}
