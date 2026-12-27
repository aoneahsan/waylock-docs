import React, {type ComponentProps} from 'react';
import StructuredData from '@theme-original/DocBreadcrumbs/StructuredData';
import type StructuredDataType from '@theme/DocBreadcrumbs/StructuredData';

const slashed = (href: string): string => href.replace(/\/?$/, '/');

/** A guide's breadcrumb data names each page by its canonical address: the sidebar's own links lack the closing slash and redirect. */
export default function GuideBreadcrumbData({breadcrumbs}: ComponentProps<typeof StructuredDataType>): React.JSX.Element {
  return <StructuredData breadcrumbs={breadcrumbs.map(crumb => (crumb.href ? {...crumb, href: slashed(crumb.href)} : crumb))}/>;
}
