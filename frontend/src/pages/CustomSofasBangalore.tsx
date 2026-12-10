import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import IntentPageShell from '../components/IntentPageShell';
import { CATEGORY_QUICK_LINKS, FAQ_ITEMS } from '../data/faq';
import { SOFA_CATALOG } from '../data/sofas';
import { VERIFIED_GOOGLE_REVIEWS } from '../data/reviews';
import { toGridThumbSrc } from '../utils/deviceTier';
import { CUSTOM_SOFAS_SEO } from '../utils/seo';
import { buildCustomSofasJsonLd } from '../utils/schema';

const CUSTOM_BUILD_SPECS = [
  {
    title: 'Exact Room Sizing & Layout',
    summary: 'Built to your floor plan instead of fixed showroom dimensions.',
    bullets: [
      'Custom wall length, seat depth & back height',
      'Left or right chaise for L-shape sectionals',
      'Tailored support for taller or heavier builds',
    ],
  },
  {
    title: 'Hardwood Frame & 500+ Swatches',
    summary: 'Compare timber, foam firmness, and fabrics at our HAL 3rd Stage shop.',
    bullets: [
      'Solid hardwood inner frame',
      'High-density and memory foam layers',
      'Pet-friendly weaves, velvets & Italian leather',
    ],
  },
];

const FEATURED_CUSTOM_IDS = [1, 28, 30, 42];

const CustomSofasBangalore = () => {
  const jsonLd = useMemo(() => buildCustomSofasJsonLd(), []);

  const featuredSofas = useMemo(
    () =>
      FEATURED_CUSTOM_IDS.map((id) => SOFA_CATALOG.find((s) => s.id === id)).filter(
        (s): s is NonNullable<typeof s> => Boolean(s)
      ),
    []
  );

  const customReviews = useMemo(
    () =>
      VERIFIED_GOOGLE_REVIEWS.filter((r) =>
        /custom|l shaped|l-shaped|sofa with bed|made for me|share.*design/i.test(r.text)
      ).slice(0, 3),
    []
  );

  const customFaqs = useMemo(
    () => FAQ_ITEMS.filter((item) => item.category !== 'sofa-repair'),
    []
  );

  return (
    <IntentPageShell
      seoConfig={CUSTOM_SOFAS_SEO}
      jsonLd={jsonLd}
      eyebrow="Yadhu Associates · HAL 3rd Stage, Bangalore"
      headlineLead="Custom Sofas & Sectionals"
      headlineAccent="in Bangalore."
      leadText="Made-to-measure L-shaped sectionals, three-seat and four-seat grand sofas, pull-out sofa-cum-beds, loveseats, and home theater recliners built directly in our HAL 3rd Stage workshop for Bangalore homes and commercial lounges."
      tldr="Custom-sized sofas built from scratch in HAL 3rd Stage, Bangalore on solid hardwood frames with 500+ fabric and leather swatches. WhatsApp room measurements to +91 9341133441 for a quote."
      specsAnchorLabel="Specs & Builds"
      heroImageSrc="/portfolio/sofa-1.jpg"
      heroImageAlt="Custom taupe five-seat L-shaped sectional sofa built in Bangalore by Yadhu Associates"
      whatsappHref="https://wa.me/919341133441?text=Hi%20Yadhu%20Associates%2C%20I%20want%20a%20quote%20for%20a%20custom%20sofa%20in%20Bangalore."
      whatsappLabel="WhatsApp Room Measurements"
      secondaryCtaLabel="Full Sofa Gallery"
      secondaryCtaTo="/library"
      reviewsTitle="What Bangalore Custom Sofa Clients Say"
      reviewsSubhead="Real 5-star Google reviews from homeowners who commissioned L-shaped sectionals, sofa-cum-beds, and custom living room sets."
      reviews={customReviews}
      faqTitle="Custom Sofa Questions in Bangalore"
      faqs={customFaqs}
      crosslinkTitle="Already Have a Strong Sofa Frame?"
      crosslinkDescription="We also handle complete sofa reupholstery, sagging foam replacement, and wooden frame repair across HAL, Indiranagar, Koramangala, and Whitefield."
      crosslinkLabel="Explore Sofa Repair Bangalore"
      crosslinkTo="/sofa-repair-bangalore"
    >
      {/* Engineering & Materials Specs */}
      <section id="specs" aria-label="Custom Sofa Specifications">
        <div className="intent-section-head">
          <span className="intent-eyebrow">Built From Scratch in Bangalore</span>
          <h2>Tailored Fit, Not Off-the-Rack Compromise</h2>
        </div>
        <div className="intent-cards-grid">
          {CUSTOM_BUILD_SPECS.map((spec) => (
            <article key={spec.title} className="intent-card">
              <h3>{spec.title}</h3>
              <p>{spec.summary}</p>
              <ul className="intent-checklist">
                {spec.bullets.map((b) => (
                  <li key={b}>
                    <Check size={14} aria-hidden="true" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Category Links */}
      <section aria-label="Browse Seating Categories">
        <div className="intent-section-head">
          <span className="intent-eyebrow">Pick a Starting Silhouette</span>
          <h2>Custom Categories We Build</h2>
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
      </section>

      {/* Real Catalog Builds */}
      <section aria-label="Recent Bangalore Sofa Builds">
        <div className="intent-section-head">
          <span className="intent-eyebrow">From Our Catalog ({SOFA_CATALOG.length} Designs)</span>
          <h2>Recent Custom Sofa &amp; Sectional Builds</h2>
          <p>
            Every design below can be resized to your room measurements and upholstered in your choice of fabric or leather. Read our{' '}
            <Link to="/guides/l-shaped-sofa-measurements-bangalore-apartments" className="gold-link">
              L-shaped apartment sizing guide
            </Link>{' '}
            or{' '}
            <Link to="/guides/sofa-foam-density-fabric-guide-bangalore" className="gold-link">
              foam &amp; fabric guide
            </Link>
            .
          </p>
        </div>
        <div className="intent-showcase-grid">
          {featuredSofas.map((sofa) => (
            <Link
              key={sofa.id}
              to={`/library?category=${sofa.category}#archive-catalog`}
              className="intent-sofa-card"
            >
              <div className="intent-sofa-img-wrap">
                <img
                  src={toGridThumbSrc(sofa.src)}
                  alt={`${sofa.name}, custom ${sofa.category} made in Bangalore by Yadhu Associates`}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="intent-sofa-body">
                <span className="intent-sofa-meta">
                  {sofa.category} &bull; {sofa.colorLabel}
                </span>
                <h3>{sofa.name}</h3>
                <p>{sofa.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </IntentPageShell>
  );
};

export default CustomSofasBangalore;
