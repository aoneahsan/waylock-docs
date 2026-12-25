import React from 'react';
import ComponentTypes from '@theme-original/NavbarItem/ComponentTypes';
import {LanguageList, LanguagePicker, hasLanguages} from '../../components/LanguagePicker';

/** The language control: a globe in the header, the list itself in the phone menu. */
function LanguageItem({mobile = false}: {mobile?: boolean}): React.JSX.Element | null {
  if (!hasLanguages) return null;
  return mobile ? <li className="menu__list-item language language--menu"><LanguageList/></li> : <div className="navbar__item language-item"><LanguagePicker place="header"/></div>;
}

export default {...ComponentTypes, 'custom-language': LanguageItem};
