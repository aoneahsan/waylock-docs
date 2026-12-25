import React from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Translate, {translate} from '@docusaurus/Translate';
import Heading from '@theme/Heading';
import {discovery} from '../../../content/discovery';
import styles from './styles.module.css';

/** The page for an address these guides do not have, in the website's words: a route whose last stop is not there. */
export default function NotFoundContent(): React.JSX.Element {
  const title = translate({id: 'notFound.meta.title', message: 'Page not found | Waylock'});
  return (
    <main id="main" className={styles.page}>
      <Head><title>{title}</title><meta property="og:title" content={title}/></Head>
      <div className={styles.inner}>
        <div>
          <p className={styles.eyebrow}><Translate id="notFound.eyebrow">404</Translate></p>
          <Heading as="h1" className={styles.title}><Translate id="notFound.title">No stop at this address.</Translate></Heading>
          <p className={styles.lead}><Translate id="notFound.lead">The page may have moved, or the link may have a typing mistake. Start again from home, or search every page on the site.</Translate></p>
          <div className={styles.actions}>
            <Link className={styles.home} to="/"><Translate id="notFound.home">Go to home</Translate></Link>
            <Link className={styles.index} to="/sitemap/">{discovery.sitemap.title}</Link>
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
