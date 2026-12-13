import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ChevronDown, MapPin, Phone, Star } from 'lucide-react';
import { WhatsAppLogo } from './BrandLogos';
import SeoHead from './SeoHead';
import { BANGALORE_SERVICE_AREAS, BESPOKE_PROCESS_STEPS } from '../data/faq';
import type { FaqItem } from '../data/faq';
import type { GoogleReview } from '../utils/reviewFilter';
import {
  BRAND_PHONE_DISPLAY,
  FOUNDER_NAME,
  FOUNDER_TITLE,
  GOOGLE_RATING_VALUE,
  GOOGLE_REVIEW_COUNT,
  type RouteSeoConfig,
} from '../utils/seo';
import '../pages/IntentPage.css';

interface IntentPageShellProps {
  seoConfig: RouteSeoConfig;
  jsonLd: Record<string, unknown>;
  eyebrow: string;
  headlineLead: string;
  headlineAccent: string;
  leadText: string;
  tldr: string;
  specsAnchorLabel: string;
  heroImageSrc: string;
  heroImageAlt: string;
  whatsappHref: string;
  whatsappLabel: string;
  secondaryCtaLabel: string;
  secondaryCtaTo: string;
  reviewsTitle: string;
  reviewsSubhead: string;
  reviews: GoogleReview[];
  faqTitle: string;
  faqs: FaqItem[];
  crosslinkTitle: string;
  crosslinkDescription: string;
  crosslinkLabel: string;
  crosslinkTo: string;
  children: React.ReactNode;
}

const IntentPageShell: React.FC<IntentPageShellProps> = ({
  seoConfig,
  jsonLd,
  eyebrow,
  headlineLead,
  headlineAccent,
  leadText,
  tldr,
  specsAnchorLabel,
  heroImageSrc,
  heroImageAlt,
  whatsappHref,
  whatsappLabel,
  secondaryCtaLabel,
  secondaryCtaTo,
  reviewsTitle,
  reviewsSubhead,
  reviews,
  faqTitle,
  faqs,
  crosslinkTitle,
  crosslinkDescription,
  crosslinkLabel,
  crosslinkTo,
  children,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return (
    <div className="intent-page">
      <SeoHead config={seoConfig} jsonLd={jsonLd} />

      <div className="intent-shell">
        <div className="intent-breadcrumb">
          <Link to="/" className="intent-back-link">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <span className="intent-rating-badge">
            <MapPin size={13} aria-hidden="true" />
            <span>
              HAL 3rd Stage &amp; Murugeshpalya &bull; {GOOGLE_RATING_VALUE}&#9733; ({GOOGLE_REVIEW_COUNT} Google Reviews)
            </span>
          </span>
        </div>

        {/* Hero */}
        <section className="intent-hero" aria-label={headlineLead}>
          <div className="intent-hero-copy">
            <div>
              <span className="intent-eyebrow">{eyebrow}</span>
              <h1>
                {headlineLead} <span className="text-gold">{headlineAccent}</span>
              </h1>
            </div>

            <p className="intent-lead">{leadText}</p>

            <div className="intent-cta-row">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="intent-primary-btn"
              >
                <WhatsAppLogo size={16} />
                <span>{whatsappLabel}</span>
              </a>
              <a href="tel:+919341133441" className="intent-secondary-btn">
                <Phone size={14} aria-hidden="true" />
                <span>Call {BRAND_PHONE_DISPLAY}</span>
              </a>
              <Link to={secondaryCtaTo} className="intent-secondary-btn">
                <span>{secondaryCtaLabel}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <figure className="intent-hero-media">
            <img src={heroImageSrc} alt={heroImageAlt} loading="eager" decoding="sync" />
          </figure>
        </section>

        {/* TL;DR + Jump Links + Workshop Accountability */}
        <div className="intent-tldr-bar" aria-label="Page summary and quick navigation">
          <div className="intent-tldr-copy">
            <span className="intent-tldr-meta">
              TL;DR &bull; Supervised by {FOUNDER_NAME} ({FOUNDER_TITLE}) &bull; Updated Dec 2026
            </span>
            <p>{tldr}</p>
          </div>
          <nav className="intent-jump-links" aria-label="Jump to section">
            <a href="#specs" className="intent-jump-pill">{specsAnchorLabel}</a>
            <a href="#process" className="intent-jump-pill">How It Works</a>
            <a href="#reviews" className="intent-jump-pill">Reviews</a>
            <a href="#faq" className="intent-jump-pill">FAQs</a>
          </nav>
        </div>

        {/* Page-Specific Sections */}
        {children}

        {/* Shared 4-Step Bangalore Workshop Workflow */}
        <section id="process" aria-label="Bangalore Workshop Process">
          <div className="intent-section-head">
            <span className="intent-eyebrow">HAL 3rd Stage Workshop</span>
            <h2>How It Works</h2>
          </div>
          <ol className="intent-steps-row">
            {BESPOKE_PROCESS_STEPS.map((item) => (
              <li key={item.step} className="intent-step-chip">
                <span className="intent-sofa-meta">Step 0{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Verified Bangalore Client Reviews */}
        <section id="reviews" aria-label={reviewsTitle}>
          <div className="intent-section-head">
            <span className="intent-eyebrow">Verified Google 5-Star Reviews</span>
            <h2>{reviewsTitle}</h2>
            <p>{reviewsSubhead}</p>
          </div>
          <div className="intent-reviews-grid">
            {reviews.map((review, idx) => (
              <article key={`${review.authorName}-${idx}`} className="review-card">
                <div className="review-card-top">
                  <div className="review-stars" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star key={starIdx} size={14} fill="currentColor" aria-hidden="true" />
                    ))}
                  </div>
                  {review.relativeTimeDescription && (
                    <span className="review-time">{review.relativeTimeDescription}</span>
                  )}
                </div>
                <blockquote className="review-quote">&ldquo;{review.text}&rdquo;</blockquote>
                <div className="review-author">
                  <span className="review-avatar-fallback" aria-hidden="true">
                    {review.authorName.charAt(0).toUpperCase()}
                  </span>
                  <span className="review-author-name">{review.authorName}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Bangalore Areas Served */}
        <div className="areas-strip" aria-label="Bangalore areas served">
          <span className="areas-label">Serving Across Bangalore</span>
          <ul className="areas-list">
            {BANGALORE_SERVICE_AREAS.map((area) => (
              <li key={area} className="area-chip">
                {area}
              </li>
            ))}
          </ul>
        </div>

        {/* Focused FAQs (Collapsed Accordion) */}
        <section id="faq" aria-label={faqTitle}>
          <div className="intent-section-head">
            <span className="intent-eyebrow">Quick Answers</span>
            <h2>{faqTitle}</h2>
          </div>
          <div className="faq-accordion-list">
            {faqs.map((item) => (
              <details key={item.id} className="faq-accordion-item">
                <summary className="faq-accordion-trigger">
                  <span>{item.question}</span>
                  <ChevronDown size={16} className="faq-accordion-icon" aria-hidden="true" />
                </summary>
                <p className="faq-accordion-answer">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Sibling Service Cross-Link */}
        <aside className="intent-crosslink-banner">
          <div className="intent-crosslink-copy">
            <h2>{crosslinkTitle}</h2>
            <p>{crosslinkDescription}</p>
          </div>
          <Link to={crosslinkTo} className="intent-primary-btn">
            <span>{crosslinkLabel}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  );
};

export default IntentPageShell;
