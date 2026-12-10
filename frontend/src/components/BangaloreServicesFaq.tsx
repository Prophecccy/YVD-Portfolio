import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, ChevronDown, MapPin } from 'lucide-react';
import {
  BANGALORE_SERVICES,
  BANGALORE_SERVICE_AREAS,
  FAQ_ITEMS,
} from '../data/faq';
import { SOFA_CATALOG } from '../data/sofas';
import { GOOGLE_RATING_VALUE, GOOGLE_REVIEW_COUNT } from '../utils/seo';
import './BangaloreServicesFaq.css';

const BangaloreServicesFaq = () => {
  return (
    <section
      className="services-faq-section"
      id="services"
      aria-label="Bangalore Custom Sofas, Sofa Repair & Frequently Asked Questions"
    >
      <div className="services-faq-container">
        <header className="services-faq-header">
          <div className="services-faq-meta-row">
            <span className="services-faq-eyebrow">
              <MapPin size={14} aria-hidden="true" />
              <span>HAL 3rd Stage &amp; Murugeshpalya &bull; Bangalore</span>
            </span>
            <span className="freshness-badge">
              {SOFA_CATALOG.length} Custom Designs &bull; {GOOGLE_RATING_VALUE}&#9733; ({GOOGLE_REVIEW_COUNT} Reviews)
            </span>
          </div>
          <h2>
            Custom Sofas &amp; <span className="text-gold">Sofa Repair.</span>
          </h2>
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
                <Link to={service.ctaHref} className="card-pill service-cta-pill">
                  <span>{service.ctaLabel}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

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

        <div className="faq-block" id="faq">
          <div className="faq-header">
            <span className="services-faq-eyebrow">Quick Answers</span>
            <h3>Frequently Asked Questions</h3>
          </div>

          <div className="faq-accordion-list">
            {FAQ_ITEMS.map((item) => (
              <details key={item.id} className="faq-accordion-item">
                <summary className="faq-accordion-trigger">
                  <span>{item.question}</span>
                  <ChevronDown size={16} className="faq-accordion-icon" aria-hidden="true" />
                </summary>
                <p className="faq-accordion-answer">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BangaloreServicesFaq;
