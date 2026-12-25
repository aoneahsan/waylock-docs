import React, {type ComponentProps} from 'react';
import Copyright from '@theme-original/Footer/Copyright';
import type CopyrightType from '@theme/Footer/Copyright';
import {LanguagePicker, hasLanguages} from '../../../components/LanguagePicker';

/** The footer's last line: the language button first, then the credit. */
export default function CopyrightWrapper(props: ComponentProps<typeof CopyrightType>): React.JSX.Element {
  return hasLanguages ? <div className="footer__last-line"><LanguagePicker place="footer"/><Copyright {...props}/></div> : <Copyright {...props}/>;
}
