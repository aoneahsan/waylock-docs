import React from 'react';
import words from '@words/shared.json';
import {currentLocale} from '../i18n/current';
import {websiteHref} from '../i18n/locales';

type NewTabLinkProps = React.ComponentProps<'a'>;

/** A link that opens a new tab and says so to a screen reader. Followed unless the caller's `rel` says otherwise. The website opens in the reader's language. */
export function NewTabLink({children, href, rel = 'noopener', ...props}: NewTabLinkProps): React.JSX.Element {
  return (
    <a {...props} href={href && websiteHref(href, currentLocale)} target="_blank" rel={rel}>
      {children}
      <span className="sr-only"> {words['link.newTab']}</span>
    </a>
  );
}
