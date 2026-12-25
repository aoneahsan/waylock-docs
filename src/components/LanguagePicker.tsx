import React, {useEffect, useId, useRef, useState} from 'react';
import {useLocation} from '@docusaurus/router';
import words from '@words/shared.json';
import {chooseLanguage, languageHref} from '../i18n/choose';
import {currentLanguage, currentLocale} from '../i18n/current';
import {LOCALES, PUBLISHED, type LocaleId} from '../i18n/locales';

/** One language needs no switcher, so there is none until a second is published. */
export const hasLanguages = PUBLISHED.length > 1;

const Globe = (): React.JSX.Element => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3c-5 5.6-5 12.4 0 18M12 3c5 5.6 5 12.4 0 18"/></svg>;
const Chevron = (): React.JSX.Element => <svg className="language__chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>;

/** The published languages, each in its own script. Links, so they open in a new tab or without JavaScript too. */
export function LanguageList({onChosen}: {onChosen?: () => void}): React.JSX.Element {
  const {pathname} = useLocation();
  const choose = (event: React.MouseEvent, locale: LocaleId): void => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (locale === currentLocale) onChosen?.();
    else void chooseLanguage(locale);
  };
  return (
    <>
      <p className="language__title">{words['language.choose']}</p>
      <ul className="language__list">
        {PUBLISHED.map(locale => {
          const {label, htmlLang, direction} = LOCALES[locale];
          return (
            <li key={locale}>
              <a href={languageHref(locale, pathname)} lang={htmlLang} hrefLang={htmlLang} dir={direction} aria-current={locale === currentLocale ? 'true' : undefined} onClick={event => choose(event, locale)}>{label}</a>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** The button that opens the list: a globe with a short code in the header, the language's own name in the footer. */
export function LanguagePicker({place}: {place: 'header' | 'footer'}): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useId();
  const {pathname} = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const outside = (event: Event): void => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const {label} = currentLanguage;
  const code = currentLocale.split('-')[0].toUpperCase();
  return (
    <div ref={box} className={`language language--${place}`}>
      <button ref={button} type="button" className="language__button" aria-expanded={open} aria-controls={panel} aria-label={`${words['language.name']}: ${label}${place === 'header' ? ` (${code})` : ''}`} onClick={() => setOpen(!open)}>
        <Globe/>
        <span className="language__name">{place === 'header' ? code : label}</span>
        {place === 'footer' ? <Chevron/> : null}
      </button>
      <div id={panel} className="language__panel" hidden={!open}><LanguageList onChosen={() => setOpen(false)}/></div>
    </div>
  );
}
