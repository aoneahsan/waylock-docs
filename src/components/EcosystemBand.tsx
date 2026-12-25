import React from 'react';
import Link from '@docusaurus/Link';
import {ecosystemCopy, ecosystemGuides, ecosystemLine, featuredProducts} from '../content/ecosystem';
import {NewTabLink} from './NewTabLink';

/** "More from Zaions" before the footer on every guide page: ten featured products, followed links, and the full list. */
export function EcosystemBand(): React.JSX.Element {
  return (
    <section className="eco-band" data-ecosystem aria-labelledby="eco-band-title">
      <div className="eco-band__inner">
        <p className="eco-band__kicker">{ecosystemCopy.kicker}</p>
        <h2 id="eco-band-title">{ecosystemCopy.title}</h2>
        <p className="eco-band__intro">{ecosystemCopy.intro}</p>
        <ul className="eco-band__cards">
          {featuredProducts.map(product => (
            <li key={product.id}>
              <img src={product.logo} alt="" width={40} height={40} loading="lazy"/>
              <h3><NewTabLink href={product.url}>{product.name}</NewTabLink></h3>
              <p>{ecosystemLine(product.id)}</p>
              {product.docsUrl ? <NewTabLink className="eco-band__guides" href={product.docsUrl}>{ecosystemGuides(product.visitName ?? product.name)}</NewTabLink> : null}
            </li>
          ))}
        </ul>
        <Link className="eco-band__all" to="/ecosystem/">{ecosystemCopy.all}</Link>
      </div>
    </section>
  );
}
