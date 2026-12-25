import React from 'react';
import Link from '@docusaurus/Link';
import {concepts, firstDelivery, firstRun, firstTrip, glossary, onTheRoad, setup, type GuideStep, type GuideTerm} from '../content/home-guide';
import {aboutGuides, plansInPractice, troubleshooting} from '../content/home-help';

const slug = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

/** A numbered section heading in the home's existing group style. */
function Heading({id, index, title, lead}: {id: string; index: string; title: string; lead?: React.ReactNode}): React.JSX.Element {
  return <div className="group-heading"><span>{index}</span><h2 id={`${id}-title`}>{title}</h2>{lead ? <p>{lead}</p> : null}</div>;
}

/** Numbered task cards, the same markup as "Start here". */
function Steps({id, steps}: {id: string; steps: GuideStep[]}): React.JSX.Element {
  return <ol>{steps.map(step => <li key={step.title}><h3 id={`${id}-${slug(step.title)}`}>{step.title}</h3><p>{step.text}</p></li>)}</ol>;
}

/** Terms and their meanings, in the questions list style. */
function Terms({rows}: {rows: GuideTerm[]}): React.JSX.Element {
  return <dl>{rows.map(row => <div key={row.term}><dt>{row.term}</dt><dd>{row.text}</dd></div>)}</dl>;
}

/** Setup, first run and the two first tasks: what a new tester reads before the first route. */
export function HomeGettingStarted(): React.JSX.Element {
  return <>
    <section id="setup" className="guide-about" aria-labelledby="setup-title">
      <Heading id="setup" index={setup.index} title={setup.heading}/>
      {setup.paragraphs.map(text => <p key={text.slice(0, 24)}>{text}</p>)}
    </section>
    <section id="first-run" className="guide-group guide-steps" aria-labelledby="first-run-title">
      <Heading id="first-run" index={firstRun.index} title={firstRun.heading} lead={firstRun.intro}/>
      <Steps id="first-run" steps={firstRun.steps}/>
    </section>
    <section id="first-delivery" className="guide-group guide-steps" aria-labelledby="first-delivery-title">
      <Heading id="first-delivery" index={firstDelivery.index} title={firstDelivery.heading} lead={<>{firstDelivery.intro} <Link to="/guide/route-controls/">Route controls</Link></>}/>
      <Steps id="first-delivery" steps={firstDelivery.steps}/>
    </section>
    <section id="first-trip" className="guide-group guide-steps" aria-labelledby="first-trip-title">
      <Heading id="first-trip" index={firstTrip.index} title={firstTrip.heading} lead={firstTrip.intro}/>
      <Steps id="first-trip" steps={firstTrip.steps}/>
      <p className="guide-cards-note">{firstTrip.afterwards}</p>
    </section>
    <section id="on-the-road" className="guide-group guide-steps" aria-labelledby="on-the-road-title">
      <Heading id="on-the-road" index={onTheRoad.index} title={onTheRoad.heading} lead={onTheRoad.intro}/>
      <Steps id="on-the-road" steps={onTheRoad.steps}/>
      <p className="guide-cards-note">{onTheRoad.after}</p>
    </section>
  </>;
}

/** Concepts, glossary, troubleshooting, plans and how the guides are kept. */
export function HomeReference(): React.JSX.Element {
  return <>
    <section id="concepts" className="guide-questions" aria-labelledby="concepts-title">
      <h2 id="concepts-title">{concepts.heading}</h2>
      {concepts.items.map(item => <React.Fragment key={item.term}><h3 id={`concepts-${slug(item.term)}`}>{item.term}</h3><p>{item.text}</p></React.Fragment>)}
    </section>
    <section id="glossary" className="guide-questions" aria-labelledby="glossary-title">
      <h2 id="glossary-title">{glossary.heading}</h2>
      <Terms rows={glossary.terms}/>
    </section>
    <section id="troubleshooting" className="guide-questions" aria-labelledby="troubleshooting-title">
      <h2 id="troubleshooting-title">{troubleshooting.heading}</h2>
      <p>{troubleshooting.intro}</p>
      {troubleshooting.groups.map(group => <React.Fragment key={group.heading}><h3 id={`troubleshooting-${slug(group.heading)}`}>{group.heading}</h3><Terms rows={group.rows}/></React.Fragment>)}
      <p>{troubleshooting.support} <Link to="/guide/account-and-data/">Account and data</Link></p>
    </section>
    <section id="plans-in-practice" className="guide-about" aria-labelledby="plans-in-practice-title">
      <h2 id="plans-in-practice-title">{plansInPractice.heading}</h2>
      {plansInPractice.paragraphs.map(text => <p key={text.slice(0, 24)}>{text}</p>)}
      <p className="link-alone"><a href="https://waylock.aoneahsan.com/plans">Plans and prices on the website</a></p>
    </section>
    <section id="these-guides" className="guide-about" aria-labelledby="these-guides-title">
      <h2 id="these-guides-title">{aboutGuides.heading}</h2>
      {aboutGuides.paragraphs.map(text => <p key={text.slice(0, 24)}>{text}</p>)}
      <p><Link to="/guide/release-status/">Release status</Link> · <Link to="/feed/">Updates</Link> · <Link to="/sitemap/">Every guide</Link></p>
    </section>
  </>;
}
