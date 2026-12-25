import React from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Interpolate from '@docusaurus/Interpolate';
import pageDates from '@page-dates';
import siteWords from '@words/site.json';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import {about, journeyStops, websitePath} from '../content/about-developer';
import {formatGuideDate} from '../content/publication';
import {currentLanguage, pageUrl} from '../i18n/current';
import {NewTabLink} from '../components/NewTabLink';
import {PERSON_ID} from '../data/structured-data';
import styles from './about-developer.module.css';

const page = pageUrl('/about-developer/');
const UPDATED = pageDates['/about-developer/'].updated;

/** Catalogue prose with [label](/path) links: website paths become absolute links to the website, mailto stays. */
function Rich({text}: {text: string}): React.JSX.Element {
  return <>{text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, index) => {
    const anchor = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!anchor) return <React.Fragment key={index}>{part}</React.Fragment>;
    return anchor[2].startsWith('mailto:') ? <a key={index} href={anchor[2]}>{anchor[1]}</a> : <NewTabLink key={index} href={websitePath(anchor[2])}>{anchor[1]}</NewTabLink>;
  })}</>;
}

/** `/about-developer/`: who builds Waylock and why, its dated steps, how it is made. Drawn first in the click dummy. */
export default function AboutDeveloper(): React.JSX.Element {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {'@type': 'AboutPage', '@id': `${page}#page`, url: page, name: about('meta.title'), description: about('meta.description'), inLanguage: currentLanguage.htmlLang,
        dateModified: UPDATED, isPartOf: {'@id': pageUrl('/#website')}, about: {'@id': PERSON_ID}, mainEntity: {'@id': PERSON_ID}, breadcrumb: {'@id': `${page}#breadcrumb`}},
      {'@type': 'BreadcrumbList', '@id': `${page}#breadcrumb`, itemListElement: [
        {'@type': 'ListItem', position: 1, name: siteWords['site.title'], item: pageUrl('/')},
        {'@type': 'ListItem', position: 2, name: about('crumb'), item: page},
      ]},
    ],
  };
  const more: Array<[string, string]> = [['ecosystem', '/ecosystem/'], ['project', 'https://aoneahsan.com/projects/com.aoneahsan.waylock'], ['projects', 'https://aoneahsan.com/projects'],
    ['zaions', 'https://zaions.com/'], ['github', 'https://github.com/aoneahsan'], ['linkedin', 'https://www.linkedin.com/in/aoneahsan']];
  return (
    <Layout title={about('meta.title')} description={about('meta.description')}>
      <Head><script type="application/ld+json">{JSON.stringify(graph)}</script></Head>
      <main id="main" className={styles.page}>
        <section className={styles.hero} aria-labelledby="page-title">
          <p className={styles.kicker}>{about('eyebrow')}</p>
          <Heading as="h1" id="page-title">{about('title')}</Heading>
          <p className={styles.lead}>{about('lead')}</p>
          <p className={styles.lead}>{about('lead2')}</p>
          <p className={styles.updated}><Interpolate values={{date: <time dateTime={UPDATED}>{formatGuideDate(UPDATED)}</time>}}>{about('updated')}</Interpolate></p>
          <div className={styles.actions}>
            <NewTabLink href="https://aoneahsan.com/" className="button button--primary button--lg">{about('portfolio')}</NewTabLink>
            <NewTabLink href="https://zaions.com/" className={styles.secondary}>{about('zaions')}</NewTabLink>
          </div>
        </section>

        <section className={styles.block} aria-labelledby="vision">
          <Heading as="h2" id="vision">{about('vision.title')}</Heading>
          <p>{about('vision.body')}</p>
          <ol className={styles.drivers}>
            {['traveller', 'rider', 'driver'].map((id, index) => (
              <li key={id}><span className={styles.stop} aria-hidden="true">{index + 1}</span><Heading as="h3" id={`vision-${id}`}>{about(`vision.${id}.title`)}</Heading><p>{about(`vision.${id}.body`)}</p></li>
            ))}
          </ol>
          <div className={styles.turn}>
            <div><Heading as="h3" id="wrong-turn">{about('vision.wrongTurn.title')}</Heading><p>{about('vision.wrongTurn.body')}</p></div>
            <ul className={styles.lines}>
              {['locked', 'back', 'now'].map(id => <li key={id}><span className={`${styles.line} ${styles[`line_${id}`]}`} aria-hidden="true"/><span>{about(`vision.line.${id}`)}</span></li>)}
            </ul>
          </div>
          <p className={styles.note}>{about('vision.status')}</p>
        </section>

        <section className={styles.block} aria-labelledby="journey">
          <Heading as="h2" id="journey">{about('journey.title')}</Heading>
          <p>{about('journey.intro')}</p>
          <ol className={styles.route}>
            {journeyStops.map(stop => (
              <li key={stop.id}><time dateTime={stop.date}>{formatGuideDate(stop.date)}</time><p>{about(`journey.${stop.id}.body`)}</p></li>
            ))}
            <li className={styles.next}><span className={styles.when}>{about('journey.next.label')}</span><p><Rich text={about('journey.next.body')}/></p></li>
          </ol>
        </section>

        <section className={styles.block} aria-labelledby="built">
          <Heading as="h2" id="built">{about('built.title')}</Heading>
          <dl className={styles.built}>
            {['app', 'data', 'ads', 'site'].map(id => <div key={id}><dt>{about(`built.${id}.title`)}</dt><dd><Rich text={about(`built.${id}.body`)}/></dd></div>)}
          </dl>
        </section>

        <section className={styles.block} aria-labelledby="more">
          <Heading as="h2" id="more">{about('more.title')}</Heading>
          <ul className={styles.more}>
            {more.map(([id, href]) => (
              <li key={id}>{href.startsWith('/') ? <Link to={href}>{about(`more.${id}.label`)}</Link> : <NewTabLink href={href}>{about(`more.${id}.label`)}</NewTabLink>}<span>{about(`more.${id}.line`)}</span></li>
            ))}
          </ul>
        </section>

        <section className={styles.block} aria-labelledby="contact">
          <Heading as="h2" id="contact">{about('contact.title')}</Heading>
          <p><Rich text={about('contact.body')}/></p>
        </section>
      </main>
    </Layout>
  );
}
