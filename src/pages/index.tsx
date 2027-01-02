import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import Interpolate from '@docusaurus/Interpolate';
import words from '@words/home.json';
import {GuideByline} from '../components/ReleaseFacts';
import Head from '@docusaurus/Head';
import {PRIMARY_PLATFORM, platformHref} from '@site/src/data/platforms';
import {homeCopy, homeIntro, homeQuestions, popularGuides, startSteps, type HomeLink} from '../content/home';
import {pageUrl} from '../i18n/current';
import {homeDefinition} from '../content/home-guide';
import {NewTabLink} from '../components/NewTabLink';
import {HomeGettingStarted, HomeReference} from '../components/HomeGuide';

/** A followed link: a guide inside this site, or a page on Waylock's own website. */
function GuideLink({link}: {link: HomeLink}): React.JSX.Element {
  return link.external ? <NewTabLink href={link.href}>{link.title}</NewTabLink> : <Link to={link.href}>{link.title}</Link>;
}

/** The home's own JSON-LD: its visible questions and its place in the site (the publisher graph is site-wide). */
const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {'@type': 'FAQPage', '@id': pageUrl('/#faq'), mainEntity: homeQuestions.map(item => ({'@type': 'Question', name: item.q, acceptedAnswer: {'@type': 'Answer', text: item.a}}))},
    {'@type': 'BreadcrumbList', '@id': pageUrl('/#breadcrumb'), itemListElement: [{'@type': 'ListItem', position: 1, name: words['home.crumb.guides'], item: pageUrl('/')}]},
  ],
};

const guideCards = [
  {
    number: '01',
    title: words['home.hold.title'],
    description: words['home.hold.description'],
    href: '/guide/route-controls#how-would-i-keep-a-delivery-stop-in-position',
  },
  {
    number: '02',
    title: words['home.range.title'],
    description: words['home.range.description'],
    href: '/guide/route-controls#how-would-i-choose-a-stop-within-a-distance-range',
  },
  {
    number: '03',
    title: words['home.wrongTurn.title'],
    description: words['home.wrongTurn.description'],
    href: '/guide/route-controls#what-would-happen-after-a-wrong-turn',
  },
];

export default function Home(): React.JSX.Element {
  return (
    <Layout title={words['home.meta.title']} description={words['home.meta.description']}>
      <Head><script type="application/ld+json">{JSON.stringify(homeJsonLd)}</script></Head>
      <div className="guide-shell">
        <aside className="guide-home-sidebar" aria-label={words['home.navigation.label']}>
          <p className="side-heading">{words['home.startHere']}</p>
          <nav>
            <a aria-current="page" href="#overview">{words['home.nav.overview']}</a>
            <a href="#availability">{words['home.nav.availability']}</a>
            <a href="#start-here">{words['home.nav.start']}</a>
            <a href="#route-controls">{words['home.nav.routeControls']}</a>
            <a href="#popular">{words['home.nav.popular']}</a>
            <a href="#account">{words['home.nav.account']}</a>
            <a href="#setup">{words['home.nav.setup']}</a>
            <a href="#first-delivery">{words['home.nav.firstTask']}</a>
            <a href="#troubleshooting">{words['home.nav.troubleshooting']}</a>
            <a href="#glossary">{words['home.nav.glossary']}</a>
            <a href="#questions">{words['home.nav.questions']}</a>
            <a href="#help">{words['home.nav.help']}</a>
          </nav>
          <div className="side-status"><span className="status-dot"/>{words['home.status.short']}</div>
        </aside>
        <main id="main" className="guide-home-main">
          <section id="overview" className="guide-hero">
            <div className="breadcrumbs">{words['home.crumb.guides']}<span>/</span>{words['home.crumb.overview']}</div>
            <div className="hero-grid">
              <div>
                <p className="eyebrow">{words['home.fieldGuide']}</p>
                <h1>{words['home.heading']}</h1>
                <GuideByline path="/"/>
                <p className="lead">{homeDefinition}</p>
                <p className="lead">{words['home.intro']}</p>
                <p className="lead">{words['home.getWaylock']} <NewTabLink href={PRIMARY_PLATFORM.href}>{words['home.download']}</NewTabLink> · <NewTabLink href={platformHref('web')}>{words['home.website']}</NewTabLink> · <Link to="/apps">{words['home.allApps']}</Link></p>
                <a className="text-link" href="#availability">{words['home.checkStatus']}<span className="go" aria-hidden="true">↗</span></a>
              </div>
              <div className="route-drawing" dir="ltr" aria-hidden="true"><svg viewBox="0 0 380 300"><path className="grid" d="M30 0V300M130 0V300M270 0V300M0 50H380M0 180H380M0 250H380"/><path className="path" d="M35 248 C93 221 75 65 145 90 S225 228 345 38"/><circle cx="35" cy="248" r="12"/><circle cx="145" cy="90" r="12"/><circle cx="345" cy="38" r="12"/></svg><span className="held">03 · {words['home.held']}</span></div>
            </div>
          </section>
          <section id="availability" className="guide-notice">
            <div><span className="notice-label">{words['home.releaseStatus']}</span><h2>{words['home.development']}</h2><p>{words['home.releaseDetail']}</p><Link to="/guide/release-status">{words['home.releaseReadMore']} <span className="go">↗</span></Link></div>
            <span className="notice-seal" aria-hidden="true">W</span>
          </section>
          <section id="about" className="guide-about">
            <h2>{homeCopy.aboutHeading}</h2>
            <div id="home-intro">{homeIntro.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
          </section>
          <section id="start-here" className="guide-group guide-steps">
            <div className="group-heading"><span>{homeCopy.startIndex}</span><h2>{homeCopy.startHeading}</h2></div>
            <ol id="start-here-steps">{startSteps.map(step => <li key={step.href}><h3><GuideLink link={step}/></h3><p>{step.text}</p></li>)}</ol>
          </section>
          <section id="route-controls" className="guide-group">
            <div className="group-heading"><span>{words['home.planningIndex']}</span><h2>{words['home.routeControls']}</h2><p><Interpolate values={{routeControls: <Link to="/guide/route-controls">{words['home.routeIntroLink']}</Link>}}>{words['home.routeIntro']}</Interpolate></p></div>
            <div className="guide-cards">{guideCards.map(card => <Link key={card.number} to={card.href}><span>{card.number}</span><h3>{card.title}</h3><p>{card.description}</p><b>{words['home.readGuide']} <span className="go">↗</span></b></Link>)}</div>
            <p className="guide-cards-note">{words['home.routeLimits']}</p>
          </section>
          <section id="popular" className="guide-group guide-popular">
            <div className="group-heading"><span>{homeCopy.popularIndex}</span><h2>{homeCopy.popularHeading}</h2></div>
            <ul id="popular-guides">{popularGuides.map(guide => <li key={guide.href}><GuideLink link={guide}/><span>{guide.text}</span></li>)}</ul>
          </section>
          <section id="account" className="account-group"><div><span className="group-index">{words['home.accountIndex']}</span><h2>{words['home.accountHeading']}</h2><p><Interpolate values={{accountData: <Link to="/guide/account-and-data">{words['home.accountGuide']}</Link>, privacy: <NewTabLink href="https://waylock.aoneahsan.com/privacy">{words['home.accountPrivacy']}</NewTabLink>, terms: <NewTabLink href="https://waylock.aoneahsan.com/terms">{words['home.accountTerms']}</NewTabLink>, deletion: <NewTabLink href="https://waylock.aoneahsan.com/delete-account">{words['home.accountDeletion']}</NewTabLink>, plans: <NewTabLink href="https://waylock.aoneahsan.com/plans">{words['home.accountPlans']}</NewTabLink>}}>{words['home.accountDetail']}</Interpolate></p></div><div className="account-links"><NewTabLink href="https://waylock.aoneahsan.com/privacy">{words['home.privacy']} <span className="go">↗</span></NewTabLink><NewTabLink href="https://waylock.aoneahsan.com/terms">{words['home.terms']} <span className="go">↗</span></NewTabLink><NewTabLink href="https://waylock.aoneahsan.com/delete-account">{words['home.deletion']} <span className="go">↗</span></NewTabLink></div></section>
          <HomeGettingStarted/>
          <HomeReference/>
          <section id="questions" className="guide-questions">
            <h2>{homeCopy.questionsHeading}</h2>
            <dl>{homeQuestions.map(item => <div key={item.q}><dt>{item.q}</dt><dd>{item.a}</dd></div>)}</dl>
          </section>
          <section id="help" className="guide-help"><div><h2>{words['home.helpHeading']}</h2><p><Interpolate values={{email: <a href="mailto:aoneahsan@gmail.com">aoneahsan@gmail.com</a>}}>{words['home.helpDetail']}</Interpolate></p></div></section>
        </main>
      </div>
    </Layout>
  );
}
