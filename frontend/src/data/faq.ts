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

export interface ComparisonRow {
  feature: string;
  yadhu: string;
  showroom: string;
}

export interface ProcessStep {
  step: number;
  title: string;
  detail: string;
}

export interface CategoryQuickLink {
  label: string;
  href: string;
  description: string;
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

export const CATEGORY_QUICK_LINKS: CategoryQuickLink[] = [
  {
    label: 'L-Shaped & Corner Sectionals',
    href: '/library?category=sectional#archive-catalog',
    description: 'Five-seat L-shapes, curved brass sectionals, and left/right chaise builds.',
  },
  {
    label: 'Grand Sofas & Sofa-Cum-Beds',
    href: '/library?category=sofa#archive-catalog',
    description: 'Three-seat and four-seat straight sofas, fluted suites, and pull-out sleeper decks.',
  },
  {
    label: 'Compact Two-Seat Loveseats',
    href: '/library?category=loveseat#archive-catalog',
    description: 'Timber-arm and velvet loveseats tailored for apartments and study corners.',
  },
  {
    label: 'Cinema Recliners & Accent Chairs',
    href: '/library?category=chair#archive-catalog',
    description: 'Home theater motion recliners, wingbacks, and carved-leg tub chairs.',
  },
];

export const REUPHOLSTERY_VS_NEW_SNIPPET = {
  question: 'Should you reupholster an old sofa or buy a new one in Bangalore?',
  answer:
    'If your sofa has a solid hardwood frame, reupholstering and refilling cushions in Bangalore typically saves 40–60% compared to buying a comparable new sofa. You keep the proven frame while upgrading to fresh high-density foam, new stitching, and stain-resistant upholstery at our HAL 3rd Stage workshop.',
};

export const SOFA_COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: 'Dimensions & Fit',
    yadhu: 'Built to your exact wall length, seat depth & chaise side',
    showroom: 'Fixed factory sizes only',
  },
  {
    feature: 'Frame & Cushioning',
    yadhu: 'Seasoned hardwood frame + custom foam firmness',
    showroom: 'Standardized foam & concealed mixed timber',
  },
  {
    feature: 'Upholstery Selection',
    yadhu: '500+ fabrics, velvets, suedes & Italian leathers',
    showroom: 'Limited 3–5 showroom colorways',
  },
  {
    feature: 'Repair & Reupholstery',
    yadhu: 'Full restoration for custom & branded sofas (e.g. Godrej Interio)',
    showroom: 'Replacement-only; no repair workshop',
  },
  {
    feature: 'Build Transparency',
    yadhu: 'Inspect frame, foam & stitching mid-build in HAL 3rd Stage',
    showroom: 'Delivered sealed with no workshop visibility',
  },
];

export const BESPOKE_PROCESS_STEPS: ProcessStep[] = [
  {
    step: 1,
    title: 'Share Measurements or Sofa Photos',
    detail: 'Send your room dimensions, reference silhouette, or photos of an existing sofa to +91 9341133441 on WhatsApp.',
  },
  {
    step: 2,
    title: 'Select Frame, Foam & Upholstery',
    detail: 'Choose hardwood support, ergonomic foam density, and from 500+ fabrics, suedes, or Italian leathers at our HAL 3rd Stage workshop.',
  },
  {
    step: 3,
    title: 'Workshop Build or Restoration',
    detail: 'Our craftsmen hand-stitch, reinforce, and upholster your piece in Bangalore, with optional mid-build inspection.',
  },
  {
    step: 4,
    title: 'Bangalore Delivery & Placement',
    detail: 'Finished sofas are delivered and set up across HAL, Indiranagar, Koramangala, Whitefield, HSR Layout, and greater Bengaluru.',
  },
];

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
      'Full sofa restoration across Bangalore: renewing worn upholstery, sagging cushions, weakened hardwood frames, and stitching so solid sofas return looking and feeling brand new.',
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
      'Yes. Alongside new bespoke sofas, Yadhu Associates repairs and reupholsters existing sofas across Bangalore, covering full fabric or leatherette changes, sagging foam and cushion replacement, hardwood frame repair, stitching renewal, sofa-cum-beds, and branded sofas such as Godrej Interio.',
  },
  {
    id: 'quote-process',
    category: 'sofa-repair',
    question: 'How can I get a price estimate for a new custom sofa or sofa reupholstery?',
    answer:
      'Send your room measurements or photos of your existing sofa on WhatsApp (+91 9341133441) or call during workshop hours (Monday–Saturday, 9:00 AM – 7:00 PM). Share your preferred seating layout and upholstery type, and we will guide you on frame, foam, and material options with a transparent quote.',
  },
  {
    id: 'pet-friendly-fabrics',
    category: 'custom-sofas',
    question: 'Which upholstery fabrics work best for pets, kids, and Bangalore humidity?',
    answer:
      'Tight-weave performance fabrics, stain-resistant micro-suedes, and heavy-GSM velvet blends hold up best against pet claws and everyday spills in Bangalore homes. At our HAL 3rd Stage workshop, you can compare weave tightness and rub-resistance across 500+ swatches before finalizing.',
  },
  {
    id: 'ergonomic-tall-builds',
    category: 'custom-sofas',
    question: 'Can you customize sofa seat depth and frame strength for taller or heavier builds?',
    answer:
      'Yes. Unlike off-the-rack sofas with fixed shallow seats, we tailor seat depth, backrest angle, lumbar support, and high-resilience foam density to your height and weight, reinforcing the hardwood frame so the sofa stays supportive without premature sagging.',
  },
  {
    id: 'recliner-branded-repair',
    category: 'sofa-repair',
    question: 'Can you repair branded sofas or sagging recliner mechanisms in HAL Bangalore?',
    answer:
      'Yes. We restore branded residential sofas (such as Godrej Interio) as well as single and multi-seat cinema recliners, rebuilding weakened wood joints, replacing flattened seat foam, and reupholstering worn leatherette or fabric panels.',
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
      'From our HAL 3rd Stage manufacturing unit, we serve homeowners, interior designers, and commercial spaces across Bengaluru, including HAL, Indiranagar, Domlur, Koramangala, Whitefield, HSR Layout, Marathahalli, Bellandur, Ulsoor, and Jayanagar.',
  },
];
