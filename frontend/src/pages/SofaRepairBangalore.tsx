import { useMemo } from 'react';
import { Check } from 'lucide-react';
import IntentPageShell from '../components/IntentPageShell';
import { FAQ_ITEMS, REUPHOLSTERY_VS_NEW_SNIPPET, SOFA_COMPARISON_ROWS } from '../data/faq';
import { VERIFIED_GOOGLE_REVIEWS } from '../data/reviews';
import { SOFA_REPAIR_SEO } from '../utils/seo';
import { buildSofaRepairJsonLd } from '../utils/schema';

const REPAIR_SCOPE_CARDS = [
  {
    title: 'Full Reupholstery & Stitching Renewal',
    summary:
      'Strip worn, peeled leatherette or stained cloth right down to the frame and recover your sofa in fresh fabric, velvet, suede, or durable leatherette.',
    bullets: [
      'Over 500 swatch books including pet-friendly & stain-resistant weaves',
      'Neat double-stitching, piping, button tufting, and channel fluting',
      'Matching cushion covers, bolsters, and dining chair recovering',
    ],
  },
  {
    title: 'Foam, Frame & Branded Sofa Repair',
    summary:
      'Sagging seats and creaking joints usually do not mean the whole sofa is waste. We rebuild the support inside so your solid frame outlasts a cheap replacement.',
    bullets: [
      'High-density seat & backrest foam refilling plus elastic webbing replacement',
      'Hardwood frame joint tightening, leg replacement, and pull-out bed repair',
      'Branded sofa & recliner restoration (including Godrej Interio)',
    ],
  },
];

const SofaRepairBangalore = () => {
  const jsonLd = useMemo(() => buildSofaRepairJsonLd(), []);

  const repairReviews = useMemo(
    () =>
      VERIFIED_GOOGLE_REVIEWS.filter((r) =>
        /repair|reupholster|upholster|restored|renew|godrej|discard/i.test(r.text)
      ).slice(0, 6),
    []
  );

  const repairFaqs = useMemo(
    () => FAQ_ITEMS.filter((item) => item.category !== 'custom-sofas'),
    []
  );

  return (
    <IntentPageShell
      seoConfig={SOFA_REPAIR_SEO}
      jsonLd={jsonLd}
      eyebrow="Yadhu Associates · HAL 3rd Stage & Murugeshpalya"
      headlineLead="Sofa Repair & Reupholstery"
      headlineAccent="in Bangalore."
      leadText="Give a solid sofa frame a second life. From sagging seat cushions and peeling leatherette to broken wood joints and branded sofa restoration (including Godrej Interio), our HAL 3rd Stage workshop handles complete repairs across Bangalore."
      heroImageSrc="/portfolio/sofa-28.jpg"
      heroImageAlt="Restored and upholstered ivory sofa suite by Yadhu Associates Bangalore"
      whatsappHref="https://wa.me/919341133441?text=Hi%20Yadhu%20Associates%2C%20I%20am%20sharing%20photos%20for%20a%20sofa%20repair%20%2F%20reupholstery%20quote%20in%20Bangalore."
      whatsappLabel="Send Sofa Photos for Quote"
      secondaryCtaLabel="View Custom Sofas"
      secondaryCtaTo="/custom-sofas-bangalore"
      reviewsTitle="What Bangalore Repair & Reupholstery Clients Say"
      reviewsSubhead="Real 5-star Google reviews from homeowners who restored old sofas, reupholstered beds and seating, or repaired branded Godrej Interio sofas."
      reviews={repairReviews}
      faqTitle="Sofa Repair & Reupholstery Questions"
      faqs={repairFaqs}
      crosslinkTitle="Planning a Brand-New Sofa Instead?"
      crosslinkDescription="Explore 36 bespoke L-shaped sectionals, grand sofas, sofa-cum-beds, and cinema recliners built to your exact room measurements."
      crosslinkLabel="Browse Custom Sofa Gallery"
      crosslinkTo="/library"
    >
      {/* What We Repair */}
      <section aria-label="Sofa Repair Services">
        <div className="intent-section-head">
          <span className="intent-eyebrow">What Our Workshop Fixes</span>
          <h2>Complete Sofa Restoration Under One Roof</h2>
        </div>
        <div className="intent-cards-grid">
          {REPAIR_SCOPE_CARDS.map((card) => (
            <article key={card.title} className="intent-card">
              <h3>{card.title}</h3>
              <p>{card.summary}</p>
              <ul className="intent-checklist">
                {card.bullets.map((b) => (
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

      {/* Repair vs Replace Comparison */}
      <section className="snippet-card" aria-label="Reupholster vs Buy New Comparison">
        <span className="intent-eyebrow">Repair vs. Buying New</span>
        <h2>{REUPHOLSTERY_VS_NEW_SNIPPET.question}</h2>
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
      </section>
    </IntentPageShell>
  );
};

export default SofaRepairBangalore;
