import React from 'react';
import {translate} from '@docusaurus/Translate';

type NewTabLinkProps = React.ComponentProps<'a'>;

/** A link that opens a new tab and says so to a screen reader. Followed unless the caller's `rel` says otherwise. */
export function NewTabLink({children, rel = 'noopener', ...props}: NewTabLinkProps): React.JSX.Element {
  return (
    <a {...props} target="_blank" rel={rel}>
      {children}
      <span className="sr-only"> {translate({id: 'link.newTab', message: '(opens in a new tab)'})}</span>
    </a>
  );
}
