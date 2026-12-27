import React from 'react';
import Head from '@docusaurus/Head';
import {useLocation} from '@docusaurus/router';
import {useThemeConfig} from '@docusaurus/theme-common';
import {DEFAULT_SEARCH_TAG} from '@docusaurus/theme-common/internal';
import SearchMetadata from '@theme/SearchMetadata';
import {currentLanguage, currentLocale, localeUrl} from '../../i18n/current';
import {LOCALES, PUBLISHED, alternates, pagePath} from '../../i18n/locales';

/**
 * The tags every page starts from, in place of the theme's own. The theme takes hreflang and og:locale from the page's
 * `lang`, which gave English as `en-GB` only and previews a bare `hi`; here both come from src/i18n/locales.ts.
 */
export default function SiteMetadata(): React.JSX.Element {
  const {pathname} = useLocation();
  const path = pagePath(pathname).replace(/\/?$/, '/');
  const canonical = localeUrl(currentLocale, path);
  return (
    <>
      <Head>
        <meta property="og:url" content={canonical}/>
        <link rel="canonical" href={canonical}/>
        {alternates().map(([hreflang, id]) => <link key={hreflang} rel="alternate" href={localeUrl(id, path)} hrefLang={hreflang}/>)}
        <meta property="og:locale" content={currentLanguage.og}/>
        {PUBLISHED.filter(id => id !== currentLocale).map(id => <meta key={id} property="og:locale:alternate" content={LOCALES[id].og}/>)}
      </Head>
      <SearchMetadata tag={DEFAULT_SEARCH_TAG} locale={currentLocale}/>
      <Head>{useThemeConfig().metadata.map((tag, index) => <meta key={index} {...tag}/>)}</Head>
    </>
  );
}
