import React from 'react';
import MDXComponents from '@theme-original/MDXComponents';
import {NewTabLink} from '../../components/NewTabLink';
import {TableRegion} from '../../components/TableRegion';

const ThemeLink = MDXComponents.a as React.ComponentType<React.ComponentProps<'a'>>;
const ThemeItem = MDXComponents.li as React.ComponentType<React.ComponentProps<'li'>>;

/** A guide's Markdown link: another site opens in a new tab and says so, a page of these guides or an email address does not. */
function GuideAnchor(props: React.ComponentProps<'a'>): React.JSX.Element {
  if (props.href?.startsWith('mailto:')) return <a {...props}/>;
  return /^https?:\/\//.test(props.href ?? '') ? <NewTabLink {...props}/> : <ThemeLink {...props}/>;
}

/** True when a list item or a cell holds one link and nothing else, so the link is a control and not part of a sentence. */
const linkAlone = (children: React.ReactNode): boolean => React.isValidElement<{href?: string}>(children) && Boolean(children.props.href);

function GuideItem(props: React.ComponentProps<'li'>): React.JSX.Element {
  return <ThemeItem {...props} className={linkAlone(props.children) ? 'link-alone' : props.className}/>;
}

function GuideCell(props: React.ComponentProps<'td'>): React.JSX.Element {
  return <td {...props} className={linkAlone(props.children) ? 'link-alone' : props.className}/>;
}

/** The empty corner above a table's row names is a plain cell: an empty header would be read out as one. */
function GuideHeaderCell(props: React.ComponentProps<'th'>): React.JSX.Element {
  return props.children ? <th {...props}/> : <td/>;
}

export default {...MDXComponents, a: GuideAnchor, li: GuideItem, td: GuideCell, th: GuideHeaderCell, table: TableRegion, NewTabLink};
