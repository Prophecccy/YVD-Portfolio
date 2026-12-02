import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, MapPin, MessageCircle } from 'lucide-react';
import {
  BANGALORE_SERVICES,
  BANGALORE_SERVICE_AREAS,
  FAQ_ITEMS,
} from '../data/faq';
import './BangaloreServicesFaq.css';

const BangaloreServicesFaq = () => {
  return (
    <section
      className="services-faq-section"
      id="services"
      aria-label="Bangalore Custom Sofas, Sofa Repair & Frequently Asked Questions"
    >
      <div className="services-faq-container">
        {/* 1. Core Bangalore Offerings */}
        <header className="services-faq-header">
          <span className="services-faq-eyebrow">
            <MapPin size={14} aria-hidden="true" />
            <span>HAL 3rd Stage &bull; Serving All of Bangalore</span>
          </span>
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

        {/* 2. Local Service Areas */}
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

        {/* 3. Direct Q&A for Search & AI Citation */}
        <div className="faq-block" id="faq">
          <div className="faq-header">
            <span className="services-faq-eyebrow">Workshop Guide &amp; FAQ</span>
            <h3>Common Questions</h3>
          </div>

          <div className="faq-grid">
            {FAQ_ITEMS.map((item) => (
              <article key={item.id} className="faq-card">
                <h4>{item.question}</h4>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BangaloreServicesFaq;
