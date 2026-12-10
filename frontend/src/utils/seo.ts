export const SITE_URL = 'https://www.yadhuassociates.in';
export const BRAND_NAME = 'Yadhu Associates';
export const BRAND_ALTERNATE_NAME = 'Yadhu Associates & Vivid Designs (YVD)';
export const FOUNDER_NAME = 'Shashi Kumar';
export const FOUNDER_TITLE = 'Founder & Master Sofa Maker';
export const BRAND_PHONE = '+91-9341133441';
export const BRAND_PHONE_DISPLAY = '+91 9341133441';
export const BRAND_EMAIL = 'shashi.pavatheril@gmail.com';
export const BRAND_GSTIN = '29AWIPC1094N1Z5';
export const GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/mnNTbzo2WU719QyQ7';
export const INSTAGRAM_URL = 'https://www.instagram.com/yadhu_associates/';
export const GOOGLE_RATING_VALUE = '4.7';
export const GOOGLE_REVIEW_COUNT = '53';
export const CONTENT_DATE_PUBLISHED = '2026-05-01';
export const CONTENT_DATE_MODIFIED = '2026-12-10';

export interface RouteSeoConfig {
  path: string;
  canonicalUrl: string;
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
  ogImageAlt: string;
  ogType: 'website' | 'product.group';
}

export const HOME_SEO: RouteSeoConfig = {
  path: '/',
  canonicalUrl: `${SITE_URL}/`,
  title: 'Yadhu Associates | Custom Sofas, Sectionals & Sofa Repair in Bangalore',
  description:
    'Custom sofa maker & sofa reupholstery shop in HAL 3rd Stage & Murugeshpalya, Bangalore. Order custom L-shaped sectionals, sofa-cum-beds, recliners & sofa repair (4.7★ across 53 Google reviews).',
  keywords:
    'custom sofa Bangalore, bespoke sofa maker Bangalore, sofa repair Bangalore, sofa reupholstery HAL Bangalore, sofa repair Murugeshpalya, L shaped sofa Bangalore, custom sectional sofa Bengaluru, sofa cushion replacement Bangalore, Yadhu Associates',
  ogImage: `${SITE_URL}/portfolio/sofa-1.jpg`,
  ogImageAlt: 'Custom taupe five-seat L-shaped sectional sofa by Yadhu Associates Bangalore',
  ogType: 'website',
};

export const LIBRARY_SEO: RouteSeoConfig = {
  path: '/library',
  canonicalUrl: `${SITE_URL}/library`,
  title: 'Custom Sofa Catalog & Gallery | Yadhu Associates Bangalore',
  description:
    'Browse Yadhu Associates’ sofa gallery in Bangalore: L-shaped sectionals, grand sofas, pull-out sofa beds, loveseats, wingback chairs & cinema recliners made in 500+ fabrics.',
  keywords:
    'sofa catalog Bangalore, L shaped sectional designs, custom sofa gallery, cinema recliner Bangalore, loveseat sofa designs, Yadhu Associates gallery',
  ogImage: `${SITE_URL}/portfolio/sofa-28.jpg`,
  ogImageAlt: 'Ivory curved-arm sectional suite in the Yadhu Associates Bangalore sofa gallery',
  ogType: 'website',
};

export const CUSTOM_SOFAS_SEO: RouteSeoConfig = {
  path: '/custom-sofas-bangalore',
  canonicalUrl: `${SITE_URL}/custom-sofas-bangalore`,
  title: 'Custom Sofas & L-Shaped Sectionals in Bangalore | Yadhu Associates',
  description:
    'Made-to-measure custom sofas, L-shaped sectionals, sofa-cum-beds, and home theater recliners built in HAL 3rd Stage, Bangalore. Pick your size, foam firmness, and 500+ fabrics (4.7★ across 53 reviews).',
  keywords:
    'custom sofa bangalore, custom made sofas bangalore, customised sofa shop in bangalore, L shaped sofa bangalore, custom sectional sofa bengaluru, sofa maker HAL 3rd stage, bespoke sofa Indiranagar, cinema recliner bangalore',
  ogImage: `${SITE_URL}/portfolio/sofa-1.jpg`,
  ogImageAlt: 'Custom L-shaped sectional sofa built in HAL 3rd Stage Bangalore by Yadhu Associates',
  ogType: 'website',
};

export const SOFA_REPAIR_SEO: RouteSeoConfig = {
  path: '/sofa-repair-bangalore',
  canonicalUrl: `${SITE_URL}/sofa-repair-bangalore`,
  title: 'Sofa Repair, Cushion Refilling & Reupholstery in Bangalore | Yadhu Associates',
  description:
    'Sofa repair and full reupholstery in HAL 3rd Stage, Murugeshpalya, Indiranagar & across Bangalore. Sagging foam replacement, leatherette/fabric recovering, frame repair & branded sofa restoration.',
  keywords:
    'sofa repair bangalore, sofa reupholstery bangalore, sofa repair HAL 3rd stage, sofa repair Murugeshpalya, sofa repair Indiranagar, sofa cushion foam replacement bangalore, recliner repair bangalore, Godrej sofa repair bangalore',
  ogImage: `${SITE_URL}/portfolio/sofa-28.jpg`,
  ogImageAlt: 'Reupholstered and custom-finished sofa suite by Yadhu Associates Bangalore',
  ogType: 'website',
};

export const GUIDES_INDEX_SEO: RouteSeoConfig = {
  path: '/guides',
  canonicalUrl: `${SITE_URL}/guides`,
  title: 'Bangalore Sofa Buying, Foam & Reupholstery Guides | Yadhu Associates',
  description:
    'Practical guides from our HAL 3rd Stage, Bangalore workshop: foam density, pet-friendly upholstery fabrics, L-shaped apartment measurements, and reupholster vs. replace checklists.',
  keywords:
    'sofa buying guide bangalore, sofa foam density guide, L shaped sofa sizing bangalore, reupholster vs replace sofa bangalore, Yadhu Associates guides',
  ogImage: `${SITE_URL}/portfolio/sofa-1.jpg`,
  ogImageAlt: 'Yadhu Associates Bangalore sofa sizing and fabric workshop guides',
  ogType: 'website',
};
