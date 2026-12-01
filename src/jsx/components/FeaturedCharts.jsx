import ButtonAnchor from '@unctad-infovis/general-tools/components/ButtonAnchor.jsx';
import ChartDataWrapper from '@unctad-infovis/general-tools/components/ChartDataWrapper.jsx';
import useIsVisible from '@unctad-infovis/general-tools/helpers/UseIsVisible.js';

import CountryDeepLink from './CountryDeepLink.jsx';
import PageTop from './PageTop.jsx';
import PillarHeading from './PillarHeading.jsx';
import StatTile from './StatTile.jsx';
import './FeaturedCharts.css';

const FeaturedCharts = ({ meta, pillars }) => {
  // StatTile's fade-in only turns opaque once its parent carries `stat_tile_group--inview`.
  const [gridRef, inView] = useIsVisible(0.3);

  return (
    <section className="featured_charts featured-charts pillar_section" data-pillar={meta.pillar_id}>
      <PageTop />
      <div className="featured_charts_content">
        <PillarHeading description={meta.description} kicker={meta.kicker} pillar_id={meta.pillar_id} pillars={pillars} title={meta.title} title_class="featured_charts_title" />
        <div className={`featured_charts_stats stat_tile_group${inView ? ' stat_tile_group--inview' : ''}`} ref={gridRef}>
          {meta.stats.map((stat, idx) => (
            <StatTile decimals={stat.decimals} delay={idx * 150} key={stat.label} label={stat.label} lead={stat.lead} numeric={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
          ))}
        </div>
        {meta.chart_id && (
          <div className="featured_charts_chart">
            <ChartDataWrapper chart_id={meta.chart_id} />
          </div>
        )}
        <div className="featured_charts_footer">
          {meta.country_deep_link?.enabled && <CountryDeepLink countries={meta.country_deep_link.countries} dashboard_url={meta.dashboard_url} label={meta.country_deep_link.label} param_name={meta.country_deep_link.param_name} />}
          <ButtonAnchor className="featured_charts_dashboard_cta" text={meta.dashboard_cta_label} url={meta.dashboard_url} />
        </div>
      </div>
    </section>
  );
};

export default FeaturedCharts;
