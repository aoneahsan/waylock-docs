import React from 'react';
import Footer from '@theme-original/Footer';
import {useLocation} from '@docusaurus/router';
import {pagePath} from '../../i18n/locales';
import {EcosystemBand} from '../../components/EcosystemBand';

/** Wraps the theme footer with "More from Zaions"; the full list shows its own instead, and a product's page leaves that product out. */
export default function FooterWrapper(): React.JSX.Element {
  const page = pagePath(useLocation().pathname).replace(/\/?$/, '/');
  const [, own] = page.match(/^\/ecosystem\/([^/]+)\/$/) ?? [];
  return (
    <>
      {page === '/ecosystem/' ? null : <EcosystemBand without={own}/>}
      <Footer/>
    </>
  );
}
