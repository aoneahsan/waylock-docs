import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import words from '@words/apps.json';
import {currentLocale} from '../i18n/current';
import {websiteHref} from '../i18n/locales';
import {CURRENT_SURFACE, PLATFORMS} from '@site/src/data/platforms';
import styles from './apps.module.css';

/** `/apps` — "Get {Product}": every released surface, from `src/data/platforms.ts`. */
export default function Apps(): ReactNode {
  return (
    <Layout title={words['page.metaTitle']} description={words['page.description']}>
      <main className="container margin-vert--xl">
        <Heading as="h1">{words['page.title']}</Heading>
        <p className={styles.lead}>{words['page.lead']}</p>
        <div className={styles.grid}>
          {PLATFORMS.map((platform) => {
            const current = platform.id === CURRENT_SURFACE;
            return (
              <article key={platform.id} className={styles.card}>
                <span className={styles.kicker}>{words[`${platform.id}.name`]}</span>
                <Heading as="h2" className={styles.title}>{words[`${platform.id}.title`]}</Heading>
                <p>{words[`${platform.id}.text`]}</p>
                {current
                  ? <span className={styles.here}>{words['page.here']}</span>
                  : <Link rel="noopener" className={platform.primary ? 'button button--primary' : 'button button--secondary'} href={websiteHref(platform.href, currentLocale)}>{words[`${platform.id}.cta`]}</Link>}
              </article>
            );
          })}
        </div>
      </main>
    </Layout>
  );
}
