export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'custom-sofas' | 'sofa-repair' | 'workshop';
}

export interface ServiceOffering {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  highlights: string[];
  ctaLabel: string;
  ctaHref: string;
  ctaType: 'internal' | 'external';
}

export const BANGALORE_SERVICE_AREAS = [
  'HAL 3rd Stage',
  'Indiranagar',
  'Domlur',
  'Koramangala',
  'Whitefield',
  'HSR Layout',
  'Marathahalli',
  'Bellandur',
  'Jayanagar',
  'JP Nagar',
  'Ulsoor',
  'Bengaluru',
] as const;

export const BANGALORE_SERVICES: ServiceOffering[] = [
  {
    id: 'custom-sofas-bangalore',
    eyebrow: '01 · New Commissions',
    title: 'Custom Sofas & L-Shaped Sectionals',
    summary:
      'Made-to-measure L-shaped sectionals, corner suites, pull-out sofa-cum-beds, loveseats, wingback chairs, and cinema recliners built at our HAL 3rd Stage workshop in Bangalore.',
    highlights: [
      'Exact width, seat depth, back height & left/right chaise orientation',
      'Seasoned hardwood framework with ergonomic high-density & memory foam',
      '500+ curated upholstery fabrics, velvets, suedes & Italian leathers',
      'Residential living rooms, home theaters & commercial hospitality seating',
    ],
    ctaLabel: 'Browse Sofa Archive',
    ctaHref: '/library',
    ctaType: 'internal',
  },
  {
    id: 'sofa-repair-bangalore',
    eyebrow: '02 · Restoration & Upholstery',
    title: 'Sofa Repair, Foam & Reupholstery',
    summary:
      'Full sofa restoration across Bangalore—renewing worn upholstery, sagging cushions, weakened hardwood frames, and stitching so solid sofas return looking and feeling brand new.',
    highlights: [
      'Complete fabric, velvet, suede, or leatherette reupholstery & piping',
      'Sagging seat cushion & high-density foam / webbing replacement',
      'Hardwood frame reinforcement, leg refurbishment & recliner servicing',
      'Residential, custom, and branded sofa repairs (including Godrej Interio)',
    ],
    ctaLabel: 'Send Sofa Photos on WhatsApp',
    ctaHref: 'https://wa.me/919341133441?text=Hi%20Yadhu%20Associates%2C%20I%20would%20like%20a%20quote%20for%20sofa%20repair%20%2F%20custom%20sofa%20in%20Bangalore.',
    ctaType: 'external',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'custom-dimensions',
    category: 'custom-sofas',
    question: 'How does custom sofa manufacturing work at Yadhu Associates in Bangalore?',
    answer:
      'Every piece is built to your exact room floor plan rather than fixed showroom sizes. You can start from any silhouette in our Library or share a reference design, then customize the overall length, seat depth, back height, armrest profile, chaise side, foam firmness, and upholstery from over 500 fabrics and Italian leathers.',
  },
  {
    id: 'sofa-repair-services',
    category: 'sofa-repair',
    question: 'Do you handle sofa repair, cushion refilling, and reupholstery in Bangalore?',
    answer:
      'Yes. Alongside new bespoke sofas, Yadhu Associates repairs and reupholsters existing sofas across Bangalore—covering full fabric or leatherette changes, sagging foam and cushion replacement, hardwood frame repair, stitching renewal, sofa-cum-beds, and branded sofas such as Godrej Interio.',
  },
  {
    id: 'quote-process',
    category: 'sofa-repair',
    question: 'How can I get a price estimate for a new custom sofa or sofa reupholstery?',
    answer:
      'Send your room measurements or photos of your existing sofa on WhatsApp (+91 9341133441) or call during workshop hours (Monday–Saturday, 9:00 AM – 7:00 PM). Share your preferred seating layout and upholstery type, and we will guide you on frame, foam, and material options with a transparent quote.',
  },
  {
    id: 'workshop-visit',
    category: 'workshop',
    question: 'Can I visit the Yadhu Associates workshop in HAL 3rd Stage during the build or repair?',
    answer:
      'Yes. Our workshop is located at 5th Cross, HAL 3rd Stage, Muniswamappa Layout, B.D.A. Main Road, HAL Bangalore - 560017. Clients regularly visit to inspect fabric swatches, check cushion comfort, and view their sofa frame and upholstery in progress.',
  },
  {
    id: 'sofa-types',
    category: 'custom-sofas',
    question: 'What types of sofas and seating do you manufacture?',
    answer:
      'We craft five-seat and corner L-shaped sectionals, straight three-seat and four-seat grand sofas, pull-out sofa-cum-beds, two-seat loveseats, diamond-tufted and fluted lounge suites, wingback and tub accent chairs, home theater cinema recliners, and custom hospitality U-lounge seating.',
  },
  {
    id: 'bangalore-areas',
    category: 'workshop',
    question: 'Which areas in Bangalore do you serve and deliver to?',
    answer:
      'From our HAL 3rd Stage manufacturing unit, we serve homeowners, interior designers, and commercial spaces across Bengaluru—including HAL, Indiranagar, Domlur, Koramangala, Whitefield, HSR Layout, Marathahalli, Bellandur, Ulsoor, and Jayanagar.',
  },
];
