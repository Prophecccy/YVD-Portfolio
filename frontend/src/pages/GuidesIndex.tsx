import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { BANGALORE_GUIDES } from '../data/guides';
import { toGridThumbSrc } from '../utils/deviceTier';
import { FOUNDER_NAME, FOUNDER_TITLE, GUIDES_INDEX_SEO } from '../utils/seo';
import { buildGuidesIndexJsonLd } from '../utils/schema';
import './IntentPage.css';

const GuidesIndex = () => {
  const jsonLd = useMemo(() => buildGuidesIndexJsonLd(), []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return (
    <div className="intent-page">
      <SeoHead config={GUIDES_INDEX_SEO} jsonLd={jsonLd} />

      <div className="intent-shell">
        <div className="intent-breadcrumb">
          <Link to="/" className="intent-back-link">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <span className="intent-rating-badge">
            <BookOpen size={13} aria-hidden="true" />
            <span>Written by {FOUNDER_NAME} ({FOUNDER_TITLE})</span>
          </span>
        </div>

        <header className="intent-section-head">
          <span className="intent-eyebrow">Yadhu Associates &bull; HAL 3rd Stage, Bangalore</span>
          <h1>Bangalore Sofa &amp; Upholstery Guides</h1>
          <p>
            Practical notes from our shop on foam density, fabrics that handle pets and monsoon weather, apartment L-shape measurements, and when to reupholster vs. buy new.
          </p>
        </header>

        <div className="guides-grid">
          {BANGALORE_GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              to={`/guides/${guide.slug}`}
              className="guide-article-card"
            >
              <div className="intent-sofa-img-wrap">
                <img
                  src={toGridThumbSrc(guide.heroImage)}
                  alt={guide.heroAlt}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="guide-article-body">
                <span className="intent-sofa-meta">
                  {guide.categoryLabel} &bull; {guide.readTime}
                </span>
                <h2>{guide.title}</h2>
                <p>{guide.metaDescription}</p>
              </div>
            </Link>
          ))}
        </div>

        <aside className="intent-crosslink-banner">
          <div className="intent-crosslink-copy">
            <h2>Ready for a Custom Sofa or Repair Quote?</h2>
            <p>
              See our dedicated Bangalore service pages for room sizing, material options, and WhatsApp estimates.
            </p>
          </div>
          <div className="intent-cta-row">
            <Link to="/custom-sofas-bangalore" className="intent-primary-btn">
              <span>Custom Sofas Bangalore</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link to="/sofa-repair-bangalore" className="intent-secondary-btn">
              <span>Sofa Repair Bangalore</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default GuidesIndex;
