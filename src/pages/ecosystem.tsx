import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import {ecosystemAbout, ecosystemCopy, ecosystemGuides, ecosystemLine, ecosystemPath, ecosystemProducts} from '../content/ecosystem';
import {pageUrl} from '../i18n/current';
import {NewTabLink} from '../components/NewTabLink';
import {PERSON_ID} from '../data/structured-data';

/** Every other Zaions product, with its own site and guides and a page here. Prerendered by Docusaurus; links are followed. */
export default function Ecosystem(): React.JSX.Element {
  const list = {
    '@context': 'https://schema.org', '@type': 'ItemList', '@id': pageUrl('/ecosystem/#list'), name: ecosystemCopy.pageTitle,
    itemListElement: ecosystemProducts.map((product, index) => ({
      '@type': 'ListItem', position: index + 1,
      item: {'@type': product.category === 'portfolio' ? 'WebSite' : 'SoftwareApplication', name: product.name, url: product.url, description: ecosystemLine(product.id), creator: {'@id': PERSON_ID}},
    })),
  };
  return (
    <Layout title={ecosystemCopy.pageTitle} description={ecosystemCopy.pageDescription}>
      <Head><script type="application/ld+json">{JSON.stringify(list)}</script></Head>
      <main id="main" className="eco-page">
        <p className="eco-band__kicker">{ecosystemCopy.kicker}</p>
        <h1>{ecosystemCopy.pageTitle}</h1>
        <p>{ecosystemCopy.pageLead}</p>
        <section className="eco-band eco-band--page" data-ecosystem aria-label={ecosystemCopy.title}>
          <ul className="eco-band__cards">
            {ecosystemProducts.map(product => (
              <li key={product.id}>
                <img src={product.logo} alt="" width={40} height={40} loading="lazy"/>
                <h2><NewTabLink href={product.url}>{product.name}</NewTabLink></h2>
                <p>{ecosystemLine(product.id)}</p>
                <Link className="eco-band__about" to={ecosystemPath(product.id)}>{ecosystemAbout(product.name)}</Link>
                {product.docsUrl ? <NewTabLink className="eco-band__guides" href={product.docsUrl}>{ecosystemGuides(product.visitName ?? product.name)}</NewTabLink> : null}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Layout>
  );
}
