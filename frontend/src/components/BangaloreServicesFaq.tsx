import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, MapPin, MessageCircle } from 'lucide-react';
import {
  BANGALORE_SERVICES,
  BANGALORE_SERVICE_AREAS,
  BESPOKE_PROCESS_STEPS,
  CATEGORY_QUICK_LINKS,
  FAQ_ITEMS,
  REUPHOLSTERY_VS_NEW_SNIPPET,
  SOFA_COMPARISON_ROWS,
} from '../data/faq';
import { SOFA_CATALOG } from '../data/sofas';
import { GOOGLE_RATING_VALUE, GOOGLE_REVIEW_COUNT } from '../utils/seo';
import './BangaloreServicesFaq.css';

const BangaloreServicesFaq = () => {
  const [showAllFaqMobile, setShowAllFaqMobile] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const visibleFaqItems =
    isMobile && !showAllFaqMobile ? FAQ_ITEMS.slice(0, 2) : FAQ_ITEMS;

  return (
    <section
      className="services-faq-section"
      id="services"
      aria-label="Bangalore Custom Sofas, Sofa Repair & Frequently Asked Questions"
    >
      <div className="services-faq-container">
        {/* 1. Core Bangalore Offerings + Freshness Stamp */}
        <header className="services-faq-header">
          <div className="services-faq-meta-row">
            <span className="services-faq-eyebrow">
              <MapPin size={14} aria-hidden="true" />
              <span>HAL 3rd Stage &bull; Serving All of Bangalore</span>
            </span>
            <span className="freshness-badge">
              Updated Dec 2026 &bull; {SOFA_CATALOG.length} Custom Designs &bull; {GOOGLE_RATING_VALUE}&#9733; ({GOOGLE_REVIEW_COUNT} Google Reviews)
            </span>
          </div>
          <h2>
            Custom Sofas &amp; <span className="text-gold">Sofa Restoration.</span>
          </h2>
          <p className="services-faq-subhead">
            Whether commissioning a made-to-measure L-shaped sectional or restoring a beloved frame with fresh foam and upholstery, every piece is crafted inside our Bangalore workshop.
          </p>
        </header>

        <div className="services-grid">
          {BANGALORE_SERVICES.map((service) => (
            <article key={service.id} className="service-card" id={service.id}>
              <div className="service-card-top">
                <span className="service-eyebrow">{service.eyebrow}</span>
                <h3>{service.title}</h3>
                <p className="service-summary">{service.summary}</p>
              </div>

              <ul className="service-highlights">
                {service.highlights.map((point) => (
                  <li key={point}>
                    <Check size={14} className="service-check" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="service-card-footer">
                {service.ctaType === 'internal' ? (
                  <Link to={service.ctaHref} className="card-pill service-cta-pill">
                    <span>{service.ctaLabel}</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                ) : (
                  <a
                    href={service.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-pill service-cta-pill"
                  >
                    <MessageCircle size={14} aria-hidden="true" />
                    <span>{service.ctaLabel}</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* 2. Strategic Internal Link Sculpting to Filtered Commercial Categories */}
        <div className="category-sculpt-block" aria-label="Explore custom sofa categories">
          <div className="category-sculpt-head">
            <span className="services-faq-eyebrow">Browse by Seating Category</span>
            <h3>Explore Made-to-Order Silhouettes</h3>
          </div>
          <div className="category-sculpt-grid">
            {CATEGORY_QUICK_LINKS.map((cat) => (
              <Link key={cat.href} to={cat.href} className="category-sculpt-card">
                <div className="category-sculpt-title-row">
                  <span className="category-sculpt-title">{cat.label}</span>
                  <ArrowUpRight size={15} className="category-sculpt-arrow" aria-hidden="true" />
                </div>
                <p>{cat.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* 3. Featured Snippet Hijack Blocks: 45-Word Answer + Comparison Table + 4-Step Process */}
        <div className="snippet-grid">
          <div className="snippet-card">
            <span className="services-faq-eyebrow">Quick Answer &amp; Comparison</span>
            <h3>{REUPHOLSTERY_VS_NEW_SNIPPET.question}</h3>
            <p className="snippet-definition">{REUPHOLSTERY_VS_NEW_SNIPPET.answer}</p>

            <div className="comparison-table-wrap">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th scope="col">Criteria</th>
                    <th scope="col">Yadhu Associates (Custom / Reupholstery)</th>
                    <th scope="col">Off-the-Rack Showroom</th>
                  </tr>
                </thead>
                <tbody>
                  {SOFA_COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <th scope="row">{row.feature}</th>
                      <td>{row.yadhu}</td>
                      <td>{row.showroom}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="snippet-card">
            <span className="services-faq-eyebrow">Workshop Workflow</span>
            <h3>How to Commission a Custom Sofa or Repair in Bangalore</h3>
            <ol className="process-steps-list">
              {BESPOKE_PROCESS_STEPS.map((item) => (
                <li key={item.step} className="process-step-item">
                  <span className="process-step-num" aria-hidden="true">
                    0{item.step}
                  </span>
                  <div className="process-step-body">
                    <h4>{item.title}</h4>
                    <p>{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* 4. Local Service Areas */}
        <div className="areas-strip" aria-label="Bangalore areas served">
          <span className="areas-label">Bangalore Areas Served</span>
          <ul className="areas-list">
            {BANGALORE_SERVICE_AREAS.map((area) => (
              <li key={area} className="area-chip">
                {area}
              </li>
            ))}
          </ul>
        </div>

        {/* 5. Direct Q&A + Zero-Volume Specific Questions */}
        <div className="faq-block" id="faq">
          <div className="faq-header">
            <span className="services-faq-eyebrow">Workshop Guide &amp; FAQ</span>
            <h3>Common &amp; Specialist Questions</h3>
          </div>

          <div className="faq-grid">
            {visibleFaqItems.map((item) => (
              <article key={item.id} className="faq-card">
                <h4>{item.question}</h4>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>

          {FAQ_ITEMS.length > 2 && (
            <button
              type="button"
              className="faq-see-more-btn"
              onClick={() => setShowAllFaqMobile((prev) => !prev)}
            >
              {showAllFaqMobile ? 'Show Less' : `See More (${FAQ_ITEMS.length - 2} more)`}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default BangaloreServicesFaq;
