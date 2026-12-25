import {openStorage} from '../client/storage';
import {localeBase, pagePath, type LocaleId} from './locales';

/** The page a reader is on, in another language. */
export const languageHref = (locale: LocaleId, pathname: string): string => localeBase(locale) + pagePath(pathname).slice(1);

/**
 * The one way a language is chosen, from the header, the phone menu and the footer. The choice is kept under `locale`,
 * and the reader stays on the same page, search and place in it. Nothing else ever moves a reader between languages.
 */
export async function chooseLanguage(locale: LocaleId): Promise<void> {
  try {
    (await openStorage()).setSync('locale', locale, {storage: 'localStorage'});
  } catch { /* A browser that keeps nothing still changes the language. */ }
  const {pathname, search, hash} = window.location;
  window.location.assign(languageHref(locale, pathname) + search + hash);
}
