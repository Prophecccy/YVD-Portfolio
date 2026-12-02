export const SITE_URL = 'https://www.yadhuassociates.in';
export const BRAND_NAME = 'Yadhu Associates';
export const BRAND_ALTERNATE_NAME = 'Yadhu Associates & Vivid Designs (YVD)';
export const BRAND_PHONE = '+91-9341133441';
export const BRAND_PHONE_DISPLAY = '+91 9341133441';
export const BRAND_EMAIL = 'shashi.pavatheril@gmail.com';
export const BRAND_GSTIN = '29AWIPC1094N1Z5';
export const GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/mnNTbzo2WU719QyQ7';
export const GOOGLE_RATING_VALUE = '4.7';
export const GOOGLE_REVIEW_COUNT = '49';
export const CONTENT_DATE_PUBLISHED = '2026-05-01';
export const CONTENT_DATE_MODIFIED = '2026-12-02';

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
    'Bespoke sofa manufacturer & sofa reupholstery workshop in HAL 3rd Stage, Bangalore. Commission custom L-shaped sectionals, sofa-cum-beds, recliners & expert sofa repair (4.7★ across 49 Google reviews).',
  keywords:
    'custom sofa Bangalore, bespoke sofa maker Bangalore, sofa repair Bangalore, sofa reupholstery HAL Bangalore, L shaped sofa Bangalore, custom sectional sofa Bengaluru, sofa cushion replacement Bangalore, Yadhu Associates',
  ogImage: `${SITE_URL}/portfolio/sofa-1.jpg`,
  ogImageAlt: 'Custom taupe five-seat L-shaped sectional sofa by Yadhu Associates Bangalore',
  ogType: 'website',
};

export const LIBRARY_SEO: RouteSeoConfig = {
  path: '/library',
  canonicalUrl: `${SITE_URL}/library`,
  title: 'Custom Sofa Catalog & Archive | Yadhu Associates Bangalore',
  description:
    'Explore Yadhu Associates’ bespoke sofa archive in Bangalore: L-shaped sectionals, grand sofas, pull-out sofa beds, loveseats, wingback chairs & cinema recliners customizable in 500+ fabrics.',
  keywords:
    'sofa catalog Bangalore, L shaped sectional designs, custom sofa archive, cinema recliner Bangalore, loveseat sofa designs, Yadhu Associates library',
  ogImage: `${SITE_URL}/portfolio/sofa-28.jpg`,
  ogImageAlt: 'Ivory curved-arm sectional suite in the Yadhu Associates Bangalore sofa archive',
  ogType: 'website',
};
