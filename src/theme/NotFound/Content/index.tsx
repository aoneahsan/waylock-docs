import React, {useEffect, useState} from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import words from '@words/shared.json';
import Heading from '@theme/Heading';
import {useLocation} from '@docusaurus/router';
import {discovery} from '../../../content/discovery';
import {currentLocale} from '../../../i18n/current';
import {LOCALES, PUBLISHED, isLocale, localeBase, type LocaleId} from '../../../i18n/locales';
import styles from './styles.module.css';

type Lines = Record<string, string>;

const own: Lines = {...words, index: discovery.sitemap.title};

/**
 * The host answers every unknown address with this one page, in English. Asked for under another language's folder, it
 * says its lines in that language (src/build/site-output.ts writes them there) and leads back to that language's pages.
 */
function useAskedLanguage(): {locale: LocaleId; lines: Lines} {
  const first = useLocation().pathname.split('/')[1] ?? '';
  const [asked, setAsked] = useState<{locale: LocaleId; lines: Lines}>({locale: currentLocale, lines: own});
  useEffect(() => {
    if (!isLocale(first) || first === currentLocale || !PUBLISHED.includes(first)) return undefined;
    let left = false;
    void fetch(`${localeBase(first)}not-found.json`).then(answer => answer.ok ? answer.json() as Promise<Lines> : Promise.reject(new Error(String(answer.status))))
      .then(lines => {if (!left) setAsked({locale: first, lines});}).catch(() => undefined);
    return () => {left = true;};
  }, [first]);
  return asked;
}

/** The page for an address these guides do not have, in the website's words: a route whose last stop is not there. */
export default function NotFoundContent(): React.JSX.Element {
  const {locale, lines} = useAskedLanguage();
  const title = lines['notFound.meta.title'];
  // Another language is another build of the site: an ordinary link, not a route of this one.
  const link = (className: string, path: string, text: string): React.JSX.Element =>
    locale === currentLocale ? <Link className={className} to={path}>{text}</Link> : <a className={className} href={localeBase(locale) + path.slice(1)}>{text}</a>;
  return (
    <main id="main" className={styles.page} lang={LOCALES[locale].htmlLang} dir={LOCALES[locale].direction}>
      <Head><title>{title}</title><meta property="og:title" content={title}/></Head>
      <div className={styles.inner}>
        <div>
          <p className={styles.eyebrow}>{lines['notFound.eyebrow']}</p>
          <Heading as="h1" className={styles.title}>{lines['notFound.title']}</Heading>
          <p className={styles.lead}>{lines['notFound.lead']}</p>
          <div className={styles.actions}>
            {link(styles.home, '/', lines['notFound.home'])}
            {link(styles.index, '/sitemap/', lines.index)}
          </div>
        </div>
        <svg className={styles.map} viewBox="0 0 380 300" aria-hidden="true" focusable="false">
          <path className={styles.streets} d="M30 0V300M130 0V300M270 0V300M0 50H380M0 180H380M0 250H380"/>
          <path className={styles.driven} d="M35 248C93 221 75 65 145 90S196 168 232 176"/>
          <path className={styles.missing} d="M232 176C286 184 318 104 336 62"/>
          <circle className={styles.stop} cx="35" cy="248" r="12"/>
          <circle className={styles.stop} cx="145" cy="90" r="12"/>
          <circle className={styles.empty} cx="345" cy="38" r="18"/>
        </svg>
      </div>
    </main>
  );
}
