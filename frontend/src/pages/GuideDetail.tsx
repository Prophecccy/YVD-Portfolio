import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, MessageCircle } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { BANGALORE_GUIDES, getGuideBySlug } from '../data/guides';
import { buildGuideDetailJsonLd } from '../utils/schema';
import {
  FOUNDER_NAME,
  FOUNDER_TITLE,
  SITE_URL,
  type RouteSeoConfig,
} from '../utils/seo';
import './IntentPage.css';

const GuideDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const guide = getGuideBySlug(slug) ?? BANGALORE_GUIDES[0];

  const seoConfig = useMemo<RouteSeoConfig>(
    () => ({
      path: `/guides/${guide.slug}`,
      canonicalUrl: `${SITE_URL}/guides/${guide.slug}`,
      title: `${guide.title} | Yadhu Associates`,
      description: guide.metaDescription,
      keywords: guide.keywords,
      ogImage: `${SITE_URL}${guide.heroImage}`,
      ogImageAlt: guide.heroAlt,
      ogType: 'website',
    }),
    [guide]
  );

  const jsonLd = useMemo(() => buildGuideDetailJsonLd(guide), [guide]);
  const otherGuides = useMemo(
    () => BANGALORE_GUIDES.filter((item) => item.slug !== guide.slug),
    [guide.slug]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [guide.slug]);

  return (
    <div className="intent-page">
      <SeoHead config={seoConfig} jsonLd={jsonLd} />

      <div className="intent-shell">
        <div className="intent-breadcrumb">
          <Link to="/guides" className="intent-back-link">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>All Bangalore Sofa Guides</span>
          </Link>

          <span className="intent-rating-badge">
            <span>
              {guide.categoryLabel} &bull; {guide.readTime}
            </span>
          </span>
        </div>

        <section className="intent-hero" aria-label={guide.title}>
          <div className="intent-hero-copy">
            <div>
              <span className="intent-eyebrow">
                Supervised by {FOUNDER_NAME} ({FOUNDER_TITLE}) &bull; Updated Dec 2026
              </span>
              <h1>{guide.title}</h1>
            </div>
            <p className="intent-lead">{guide.metaDescription}</p>
            <div className="intent-cta-row">
              <Link to={guide.primaryTarget.to} className="intent-primary-btn">
                <span>{guide.primaryTarget.label}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <Link to={guide.secondaryTarget.to} className="intent-secondary-btn">
                <span>{guide.secondaryTarget.label}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
              <a
                href="https://wa.me/919341133441"
                target="_blank"
                rel="noopener noreferrer"
                className="intent-secondary-btn"
              >
                <MessageCircle size={14} aria-hidden="true" />
                <span>WhatsApp Workshop</span>
              </a>
            </div>
          </div>

          <figure className="intent-hero-media">
            <img src={guide.heroImage} alt={guide.heroAlt} loading="eager" decoding="sync" />
          </figure>
        </section>

        <div className="intent-tldr-bar">
          <div className="intent-tldr-copy">
            <span className="intent-tldr-meta">TL;DR Summary</span>
            <p>{guide.tldr}</p>
          </div>
          <nav className="intent-jump-links" aria-label="Guide sections">
            {guide.sections.map((sec) => (
              <a key={sec.id} href={`#${sec.id}`} className="intent-jump-pill">
                {sec.heading.split(':')[0].slice(0, 26)}
              </a>
            ))}
          </nav>
        </div>

        <div className="guide-sections-stack">
          {guide.sections.map((sec) => (
            <article key={sec.id} id={sec.id} className="guide-section-card">
              <h2>{sec.heading}</h2>
              {sec.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {sec.bullets && (
                <ul className="intent-checklist">
                  {sec.bullets.map((b) => (
                    <li key={b}>
                      <Check size={14} aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {sec.table && (
                <div className="comparison-table-wrap">
                  <table className="comparison-table">
                    <thead>
                      <tr>
                        {sec.table.headers.map((head) => (
                          <th key={head} scope="col">{head}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sec.table.rows.map((row) => (
                        <tr key={row[0]}>
                          <th scope="row">{row[0]}</th>
                          <td>{row[1]}</td>
                          <td>{row[2]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          ))}
        </div>

        <aside className="intent-crosslink-banner">
          <div className="intent-crosslink-copy">
            <h2>{guide.primaryTarget.label}</h2>
            <p>{guide.primaryTarget.description}</p>
          </div>
          <Link to={guide.primaryTarget.to} className="intent-primary-btn">
            <span>{guide.primaryTarget.label}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </aside>

        <section aria-label="More Bangalore Sofa Guides">
          <div className="intent-section-head">
            <span className="intent-eyebrow">More from HAL 3rd Stage Workshop</span>
            <h2>Related Bangalore Guides</h2>
          </div>
          <div className="intent-cards-grid">
            {otherGuides.map((item) => (
              <Link
                key={item.slug}
                to={`/guides/${item.slug}`}
                className="category-sculpt-card"
              >
                <div className="category-sculpt-title-row">
                  <span className="category-sculpt-title">{item.title}</span>
                  <ArrowUpRight size={15} className="category-sculpt-arrow" aria-hidden="true" />
                </div>
                <p>{item.metaDescription}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default GuideDetail;
