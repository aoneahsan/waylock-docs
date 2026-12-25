import React from 'react';
import Interpolate, {interpolate} from '@docusaurus/Interpolate';
import words from '@words/shared.json';
import {firstPublicationDate, formatGuideDate, pageUpdatedOn, signedBuildVersion, signedBuildVersionCode} from '../content/publication';

type GuideBylineProps = {path: Parameters<typeof pageUpdatedOn>[0]};

/** The approved byline, dated from the page ledger so the page and its lastmod never disagree. */
export function GuideByline({path}: GuideBylineProps): React.JSX.Element {
  return <p className="guide-byline"><Interpolate values={{date: <time>{pageUpdatedOn(path)}</time>}}>{words['guide.byline']}</Interpolate></p>;
}

/** The dated half of the Play sentence. It stays silent until someone has checked the listing on a recorded day. */
export function PlayCheckedOn(): React.JSX.Element | null {
  return firstPublicationDate ? <>{interpolate(words['guide.checkedOn'], {date: formatGuideDate(firstPublicationDate)})}</> : null;
}

/** Names the build only when the signed build's version is recorded. publish:check refuses a deploy without it. */
export function BuildStatus(): React.JSX.Element {
  return <>{signedBuildVersion && signedBuildVersionCode
    ? interpolate(words['guide.build.version'], {version: signedBuildVersion, code: String(signedBuildVersionCode)})
    : words['guide.build']}</>;
}
