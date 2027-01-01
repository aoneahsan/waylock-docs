import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import {interpolate} from '@docusaurus/Interpolate';
import siteWords from '@words/site.json';
import {ecosystemAbout, ecosystemCopy, ecosystemGuides, ecosystemNeighbours, ecosystemPath, ecosystemProducts, ecosystemVisit} from '../content/ecosystem';
import {pageDay} from '../content/publication';
import {currentLanguage, pageUrl} from '../i18n/current';
import {PERSON_ID} from '../data/structured-data';
import {GuideByline} from './ReleaseFacts';
import {NewTabLink} from './NewTabLink';
import styles from './EcosystemDetail.module.css';

/** One product's lines of i18n/<language>/words/ecosystem-products.json, handed over by src/build/plugin.ts. */
export type ProductWords = Record<'runs' | 'meta' | 'description' | 'title' | 'intro' | 'q1' | 'a1' | 'q2' | 'a2' | 'q3' | 'a3', string>;

/** `/ecosystem/<id>/`: another Zaions product from a driver's side of things, in the words its page on the website has. */
export default function EcosystemDetail({id, words}: {id: string; words: ProductWords}): React.JSX.Element {
  const product = ecosystemProducts.find(item => item.id === id);
  if (!product) throw new Error(`Unknown product page: ${id}`);
  const path = ecosystemPath(id);
  const url = pageUrl(path);
  const place = product.visitName ?? product.name;
  // His own site is about him; everything else is software he made.
  const isPerson = product.category === 'portfolio';
  const about = {'@id': isPerson ? PERSON_ID : `${url}#product`};
  const crumbs = [{name: siteWords['site.title'], path: '/'}, {name: ecosystemCopy.pageTitle, path: '/ecosystem/'}, {name: product.name, path}];
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {'@type': 'WebPage', '@id': `${url}#webpage`, url, name: words.meta, description: words.description, inLanguage: currentLanguage.htmlLang, dateModified: pageDay(path),
        isPartOf: {'@id': pageUrl('/#website')}, about, mainEntity: about, breadcrumb: {'@id': `${url}#breadcrumb`}},
      ...(isPerson ? [] : [{'@type': 'SoftwareApplication', '@id': `${url}#product`, name: product.name, url: product.url, description: words.description, creator: {'@id': PERSON_ID}}]),
      {'@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: crumbs.map((crumb, index) => ({'@type': 'ListItem', position: index + 1, name: crumb.name, item: pageUrl(crumb.path)}))},
    ],
  };
  return (
    <Layout title={words.meta} description={words.description}>
      {/* The approved title fills a result line by itself, so the site's name is not added after it. */}
      <Head>
        <title>{words.meta}</title>
        <meta property="og:title" content={words.meta}/>
        <script type="application/ld+json">{JSON.stringify(graph)}</script>
      </Head>
      <main id="main" className={styles.page}>
        <nav className={styles.trail} aria-label={ecosystemCopy.trail}>
          <ol>
            {crumbs.map(crumb => <li key={crumb.path}>{crumb.path === path ? <span aria-current="page">{crumb.name}</span> : <Link to={crumb.path}>{crumb.name}</Link>}</li>)}
          </ol>
        </nav>
        <section className={styles.intro} aria-labelledby="page-title">
          <img className={styles.mark} src={product.logo} alt="" width={72} height={72}/>
          <div>
            <p className={styles.name}>{product.name}</p>
            <Heading as="h1" id="page-title">{words.title}</Heading>
            <p className={styles.lead}>{words.intro}</p>
            <div className={styles.actions}>
              <NewTabLink href={product.url} className="button button--primary button--lg">{ecosystemVisit(place)}</NewTabLink>
              {product.docsUrl ? <NewTabLink href={product.docsUrl} className={styles.guides}>{ecosystemGuides(place)}</NewTabLink> : null}
            </div>
            <p className={styles.runs}>{interpolate(ecosystemCopy.runs, {where: words.runs})}</p>
          </div>
        </section>
        <div className={styles.stops}>
          {([['q1', 'a1'], ['q2', 'a2'], ['q3', 'a3']] as const).map(([question, answer]) => (
            <section key={question}><Heading as="h2" id={question}>{words[question]}</Heading><p>{words[answer]}</p></section>
          ))}
        </div>
        <ul className={styles.next}>
          {ecosystemNeighbours(id).map(item => <li key={item.id}><Link to={ecosystemPath(item.id)}>{ecosystemAbout(item.name)}</Link></li>)}
        </ul>
        <GuideByline path={path}/>
      </main>
    </Layout>
  );
}
