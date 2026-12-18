import React from 'react';
import Footer from '@theme-original/Footer';
import {useLocation} from '@docusaurus/router';
import {EcosystemBand} from '../../components/EcosystemBand';

/** Wraps the theme footer with "More from Zaions"; the full list page shows its own list instead. */
export default function FooterWrapper(): React.JSX.Element {
  const {pathname} = useLocation();
  return (
    <>
      {pathname.startsWith('/ecosystem') ? null : <EcosystemBand/>}
      <Footer/>
    </>
  );
}
