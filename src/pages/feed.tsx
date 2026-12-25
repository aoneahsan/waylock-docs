import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import {discovery, feedEntries} from '../content/discovery';
import {currentLocale} from '../i18n/current';
import {localeBase} from '../i18n/locales';
import {firstPublicationDate, formatGuideDate} from '../content/publication';

const entries = feedEntries(firstPublicationDate);

export default function Feed(): React.JSX.Element {
  return <Layout title={discovery.feed.title} description={discovery.feed.description}>
    <main className="container margin-vert--lg waylock-index">
      <h1>{discovery.feed.title}</h1>
      <p>{discovery.feed.introDated}</p>
      <p><a href={`${localeBase(currentLocale)}feed.xml`}>{discovery.feed.rss}</a></p>
      {entries.map(entry => (
        <article key={entry.path} className="waylock-index-card"><small>{formatGuideDate(entry.date)} · {entry.category}</small><h2><Link to={entry.path}>{entry.title}</Link></h2><p>{entry.body}</p></article>
      ))}
    </main>
  </Layout>;
}
