import Quote from '@unctad-infovis/general-tools/components/Quote.jsx';
import { resolveAsset } from '@unctad-infovis/general-tools/helpers/BasePath.js';

import PillarNav from './PillarNav.jsx';
import './PillarHeading.css';

// Heading shared by the three pillar sections: kicker, title, description, optional quote,
// and a chevron-clipped photo (empty = placeholder).
const PillarHeading = ({ description, kicker, pillar_id, pillars, quote, title, title_class }) => {
  const current = pillars?.items.find(item => item.id === pillar_id);

  return (
    <div className="pillar_heading">
      <div className="pillar_heading_text">
        {kicker && (
          <p className="section_kicker">
            <span aria-hidden="true" className="debt_arrow" />
            {kicker}
          </p>
        )}
        <PillarNav pillar_id={pillar_id} pillars={pillars} />
        <h2 className={title_class}>{title}</h2>
        {description && <p className="pillar_description">{description}</p>}
        {quote && (
          <div className="pillar_quote">
            <Quote name={quote.name} text={quote.text} title={quote.title} variant="bar" />
          </div>
        )}
      </div>
      <figure className="pillar_photo">
        <div className="pillar_photo_image" style={current?.image_url ? { backgroundImage: `url(${resolveAsset(current.image_url)})` } : undefined} />
        {current?.image_credit && <figcaption className="pillar_photo_credit">{current.image_credit}</figcaption>}
      </figure>
    </div>
  );
};

export default PillarHeading;
