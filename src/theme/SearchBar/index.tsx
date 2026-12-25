import React, {useEffect, useRef} from 'react';
import SearchBar from '@theme-original/SearchBar';
import words from '@words/theme.json';
import {currentLanguage} from '../../i18n/current';

/** The search box names its field "Search" in English and runs it from the left whatever the language; both are set here. */
export default function SearchBarWrapper(props: Record<string, unknown>): React.JSX.Element {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const field = box.current?.querySelector('input');
    field?.setAttribute('aria-label', words['theme.SearchBar.label']);
    field?.setAttribute('dir', currentLanguage.direction);
  });
  return <div ref={box} className="search-box"><SearchBar {...props}/></div>;
}
