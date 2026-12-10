import { SOFA_CATALOG } from '../data/sofas';
import { VERIFIED_GOOGLE_REVIEWS } from '../data/reviews';
import { FAQ_ITEMS, BANGALORE_SERVICE_AREAS } from '../data/faq';
import { BANGALORE_GUIDES, type GuideArticle } from '../data/guides';
import {
  SITE_URL,
  BRAND_NAME,
  BRAND_ALTERNATE_NAME,
  FOUNDER_NAME,
  FOUNDER_TITLE,
  BRAND_PHONE,
  BRAND_EMAIL,
  GOOGLE_MAPS_URL,
  INSTAGRAM_URL,
  GOOGLE_RATING_VALUE,
  GOOGLE_REVIEW_COUNT,
  CONTENT_DATE_PUBLISHED,
  CONTENT_DATE_MODIFIED,
} from './seo';

const BUSINESS_ID = `${SITE_URL}/#business`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const FOUNDER_ID = `${SITE_URL}/#founder`;

const CATEGORY_NAME_MAP: Record<string, string> = {
  sectional: 'Custom L-Shaped & Corner Sectional',
  sofa: 'Custom Grand Sofa & Lounge Suite',
  loveseat: 'Custom Two-Seat Loveseat',
  chair: 'Custom Accent Chair & Cinema Recliner',
};

export function buildFounderSchema() {
  return {
    '@type': 'Person',
    '@id': FOUNDER_ID,
    name: FOUNDER_NAME,
    jobTitle: FOUNDER_TITLE,
    worksFor: { '@id': BUSINESS_ID },
  };
}

export function buildLocalBusinessSchema() {
  const featuredReviews = VERIFIED_GOOGLE_REVIEWS.slice(0, 8).map((review) => ({
    '@type': 'Review',
    author: {
      '@type': 'Person',
      name: review.authorName,
    },
    reviewRating: {
      '@type': 'Rating',
      ratingValue: String(review.rating),
      bestRating: '5',
      worstRating: '1',
    },
    reviewBody: review.text,
  }));

  return {
    '@type': ['FurnitureStore', 'LocalBusiness'],
    '@id': BUSINESS_ID,
    name: BRAND_NAME,
    alternateName: BRAND_ALTERNATE_NAME,
    founder: { '@id': FOUNDER_ID },
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/logo.png`,
    image: [
      `${SITE_URL}/portfolio/sofa-1.jpg`,
      `${SITE_URL}/portfolio/sofa-2.jpg`,
      `${SITE_URL}/portfolio/sofa-28.jpg`,
    ],
    description:
      'Bespoke sofa manufacturer and sofa repair & reupholstery workshop in HAL 3rd Stage, Bangalore, building custom L-shaped sectionals, grand sofas, sofa-cum-beds, loveseats, accent chairs, and cinema recliners.',
    telephone: BRAND_PHONE,
    email: BRAND_EMAIL,
    priceRange: '₹₹–₹₹₹',
    hasMap: GOOGLE_MAPS_URL,
    sameAs: [GOOGLE_MAPS_URL, INSTAGRAM_URL],
    address: {
      '@type': 'PostalAddress',
      streetAddress: '5th Cross, HAL 3rd Stage, Muniswamappa Layout, B.D.A. Main Road, HAL',
      addressLocality: 'Bangalore',
      addressRegion: 'Karnataka',
      postalCode: '560017',
      addressCountry: 'IN',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '19:00',
      },
    ],
    areaServed: BANGALORE_SERVICE_AREAS.map((area) => ({
      '@type': 'Place',
      name: `${area}, Bangalore, Karnataka, India`,
    })),
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: GOOGLE_RATING_VALUE,
      reviewCount: GOOGLE_REVIEW_COUNT,
      bestRating: '5',
      worstRating: '1',
    },
    review: featuredReviews,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Bespoke Sofa Manufacturing & Sofa Repair Services in Bangalore',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Custom Sofas & L-Shaped Sectionals in Bangalore',
            serviceType: 'Bespoke Furniture Manufacturing',
            areaServed: 'Bangalore',
            description:
              'Made-to-measure L-shaped sectionals, corner suites, sofa-cum-beds, loveseats, accent chairs, and home theater recliners with hardwood frames and 500+ fabrics.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Sofa Repair, Cushion Refilling & Reupholstery in Bangalore',
            serviceType: 'Furniture Repair and Reupholstery',
            areaServed: 'Bangalore',
            description:
              'Complete sofa reupholstery, high-density foam replacement, hardwood frame repair, stitching restoration, and branded sofa repairs across Bangalore.',
          },
        },
      ],
    },
  };
}

export function buildWebsiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: BRAND_NAME,
    alternateName: ['Yadhu Associates Bangalore', 'yadhuassociates.in'],
    publisher: { '@id': BUSINESS_ID },
    inLanguage: 'en-IN',
  };
}

export function buildHomeJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebsiteSchema(),
      buildFounderSchema(),
      buildLocalBusinessSchema(),
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: 'Yadhu Associates | Custom Sofas, Sectionals & Sofa Repair in Bangalore',
        datePublished: CONTENT_DATE_PUBLISHED,
        dateModified: CONTENT_DATE_MODIFIED,
        author: { '@id': FOUNDER_ID },
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': BUSINESS_ID },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export function buildLibraryJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebsiteSchema(),
      buildLocalBusinessSchema(),
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/library#webpage`,
        url: `${SITE_URL}/library`,
        name: 'Custom Sofa Catalog & Archive | Yadhu Associates Bangalore',
        datePublished: CONTENT_DATE_PUBLISHED,
        dateModified: CONTENT_DATE_MODIFIED,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': BUSINESS_ID },
        inLanguage: 'en-IN',
        mainEntity: { '@id': `${SITE_URL}/library#catalog` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${SITE_URL}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Sofa Catalog',
            item: `${SITE_URL}/library`,
          },
        ],
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/library#catalog`,
        name: 'Yadhu Associates Custom Sofa Archive',
        numberOfItems: SOFA_CATALOG.length,
        itemListElement: SOFA_CATALOG.map((sofa, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'CreativeWork',
            name: sofa.name,
            description: sofa.description,
            genre: CATEGORY_NAME_MAP[sofa.category] ?? sofa.category,
            image: `${SITE_URL}${sofa.src}`,
            url: `${SITE_URL}/library?category=${sofa.category}#archive-catalog`,
            creator: { '@id': BUSINESS_ID },
          },
        })),
      },
    ],
  };
}

export function buildCustomSofasJsonLd() {
  const customFaqs = FAQ_ITEMS.filter((item) => item.category !== 'sofa-repair');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebsiteSchema(),
      buildFounderSchema(),
      buildLocalBusinessSchema(),
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/custom-sofas-bangalore#webpage`,
        url: `${SITE_URL}/custom-sofas-bangalore`,
        name: 'Custom Sofas & L-Shaped Sectionals in Bangalore | Yadhu Associates',
        datePublished: CONTENT_DATE_PUBLISHED,
        dateModified: CONTENT_DATE_MODIFIED,
        author: { '@id': FOUNDER_ID },
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': BUSINESS_ID },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Custom Sofas Bangalore',
            item: `${SITE_URL}/custom-sofas-bangalore`,
          },
        ],
      },
      {
        '@type': 'Service',
        '@id': `${SITE_URL}/custom-sofas-bangalore#service`,
        name: 'Custom Sofas & L-Shaped Sectionals in Bangalore',
        serviceType: 'Custom Sofa Manufacturing',
        provider: { '@id': BUSINESS_ID },
        areaServed: BANGALORE_SERVICE_AREAS.map((area) => ({
          '@type': 'Place',
          name: `${area}, Bangalore, Karnataka, India`,
        })),
        description:
          'Made-to-measure L-shaped sectionals, grand sofas, pull-out sofa-cum-beds, loveseats, wingback chairs, and cinema recliners crafted in HAL 3rd Stage, Bangalore.',
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/custom-sofas-bangalore#faq`,
        mainEntity: customFaqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };
}

export function buildSofaRepairJsonLd() {
  const repairFaqs = FAQ_ITEMS.filter((item) => item.category !== 'custom-sofas');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebsiteSchema(),
      buildFounderSchema(),
      buildLocalBusinessSchema(),
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/sofa-repair-bangalore#webpage`,
        url: `${SITE_URL}/sofa-repair-bangalore`,
        name: 'Sofa Repair, Cushion Refilling & Reupholstery in Bangalore | Yadhu Associates',
        datePublished: CONTENT_DATE_PUBLISHED,
        dateModified: CONTENT_DATE_MODIFIED,
        author: { '@id': FOUNDER_ID },
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': BUSINESS_ID },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Sofa Repair Bangalore',
            item: `${SITE_URL}/sofa-repair-bangalore`,
          },
        ],
      },
      {
        '@type': 'Service',
        '@id': `${SITE_URL}/sofa-repair-bangalore#service`,
        name: 'Sofa Repair, Cushion Refilling & Reupholstery in Bangalore',
        serviceType: 'Sofa Repair and Reupholstery',
        provider: { '@id': BUSINESS_ID },
        areaServed: BANGALORE_SERVICE_AREAS.map((area) => ({
          '@type': 'Place',
          name: `${area}, Bangalore, Karnataka, India`,
        })),
        description:
          'Full sofa reupholstery, high-density cushion foam replacement, wood frame repair, recliner servicing, and branded sofa restoration across Bangalore.',
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/sofa-repair-bangalore#faq`,
        mainEntity: repairFaqs.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  };
}

export function buildGuidesIndexJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebsiteSchema(),
      buildFounderSchema(),
      buildLocalBusinessSchema(),
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/guides#webpage`,
        url: `${SITE_URL}/guides`,
        name: 'Bangalore Sofa Buying, Foam & Reupholstery Guides | Yadhu Associates',
        datePublished: CONTENT_DATE_PUBLISHED,
        dateModified: CONTENT_DATE_MODIFIED,
        author: { '@id': FOUNDER_ID },
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': BUSINESS_ID },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Sofa Guides', item: `${SITE_URL}/guides` },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Yadhu Associates Bangalore Sofa & Upholstery Guides',
        numberOfItems: BANGALORE_GUIDES.length,
        itemListElement: BANGALORE_GUIDES.map((g, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `${SITE_URL}/guides/${g.slug}`,
          name: g.title,
        })),
      },
    ],
  };
}

export function buildGuideDetailJsonLd(guide: GuideArticle) {
  const url = `${SITE_URL}/guides/${guide.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildWebsiteSchema(),
      buildFounderSchema(),
      buildLocalBusinessSchema(),
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        headline: guide.title,
        description: guide.metaDescription,
        image: `${SITE_URL}${guide.heroImage}`,
        datePublished: guide.datePublished,
        dateModified: guide.dateModified,
        author: { '@id': FOUNDER_ID },
        publisher: { '@id': BUSINESS_ID },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Sofa Guides', item: `${SITE_URL}/guides` },
          { '@type': 'ListItem', position: 3, name: guide.shortTitle, item: url },
        ],
      },
    ],
  };
}
