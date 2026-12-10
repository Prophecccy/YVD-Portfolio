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
  'Murugeshpalya',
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
  'Sarjapur Road',
  'Hebbal',
  'Yelahanka',
  'Bengaluru',
] as const;

export const CATEGORY_QUICK_LINKS: CategoryQuickLink[] = [
  {
    label: 'L-Shaped & Corner Sectionals',
    href: '/library?category=sectional#archive-catalog',
    description: 'Five-seat L-shapes, curved corners, and left/right chaise layouts.',
  },
  {
    label: 'Grand Sofas & Sofa-Cum-Beds',
    href: '/library?category=sofa#archive-catalog',
    description: 'Three-seat and four-seat sofas plus pull-out sleeper beds.',
  },
  {
    label: 'Compact Two-Seat Loveseats',
    href: '/library?category=loveseat#archive-catalog',
    description: 'Smaller two-seaters built for apartments and studies.',
  },
  {
    label: 'Cinema Recliners & Accent Chairs',
    href: '/library?category=chair#archive-catalog',
    description: 'Home theater recliners, wingbacks, and solid-wood tub chairs.',
  },
];

export const REUPHOLSTERY_VS_NEW_SNIPPET = {
  question: 'Should you reupholster an old sofa or buy a new one in Bangalore?',
  answer:
    'If the wood frame is still solid, reupholstering and refilling cushions in Bangalore typically saves 40 to 60% over buying a comparable new sofa. You keep the strong frame and replace only the sagging foam, webbing, and worn fabric.',
};

export const SOFA_COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: 'Dimensions & Fit',
    yadhu: 'Built to your wall length, seat depth & chaise side',
    showroom: 'Fixed factory sizes only',
  },
  {
    feature: 'Frame & Foam',
    yadhu: 'Solid wood frame + custom foam firmness',
    showroom: 'Standard foam and mixed wood',
  },
  {
    feature: 'Upholstery',
    yadhu: '500+ fabric, velvet, suede & leather books',
    showroom: '3 to 5 ready colors',
  },
  {
    feature: 'Repair Support',
    yadhu: 'Custom & branded repairs (including Godrej Interio)',
    showroom: 'Replacement only',
  },
  {
    feature: 'Workshop Check',
    yadhu: 'Inspect frame & foam mid-build in HAL 3rd Stage',
    showroom: 'Delivered sealed',
  },
];

export const BESPOKE_PROCESS_STEPS: ProcessStep[] = [
  {
    step: 1,
    title: 'Send Measurements or Photos',
    detail: 'WhatsApp room dimensions or old sofa photos to +91 9341133441.',
  },
  {
    step: 2,
    title: 'Pick Foam & Swatches',
    detail: 'Choose foam density and 500+ fabrics or leathers at our HAL 3rd Stage shop.',
  },
  {
    step: 3,
    title: 'Build or Reupholster',
    detail: 'Hand-built or restored in Bangalore, with optional mid-build shop check.',
  },
  {
    step: 4,
    title: 'Bangalore Delivery',
    detail: 'Delivered and set up across HAL, Indiranagar, Koramangala, Whitefield & HSR.',
  },
];

export const BANGALORE_SERVICES: ServiceOffering[] = [
  {
    id: 'custom-sofas-bangalore',
    eyebrow: '01 · New Commissions',
    title: 'Custom Sofas & L-Shaped Sectionals',
    summary:
      'Made-to-measure L-shaped sectionals, sofa-cum-beds, loveseats, and cinema recliners built at our HAL 3rd Stage & Murugeshpalya shop.',
    highlights: [
      'Exact length, seat depth & left/right chaise',
      'Solid hardwood frames + custom foam density',
      '500+ fabric, velvet & Italian leather books',
    ],
    ctaLabel: 'Custom Sofas Bangalore',
    ctaHref: '/custom-sofas-bangalore',
    ctaType: 'internal',
  },
  {
    id: 'sofa-repair-bangalore',
    eyebrow: '02 · Restoration & Upholstery',
    title: 'Sofa Repair, Foam & Reupholstery',
    summary:
      'Full sofa repair across Bangalore: fresh fabric or leatherette, new high-density foam, frame reinforcement, and branded sofa restoration.',
    highlights: [
      'Fabric, velvet, suede & leatherette reupholstery',
      'Sagging cushion & high-density foam replacement',
      'Wood frame repair & Godrej Interio restoration',
    ],
    ctaLabel: 'Sofa Repair Bangalore',
    ctaHref: '/sofa-repair-bangalore',
    ctaType: 'internal',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'custom-dimensions',
    category: 'custom-sofas',
    question: 'How does custom sofa manufacturing work at Yadhu Associates in Bangalore?',
    answer:
      'We build to your room measurements instead of fixed showroom sizes. Pick any design from our Gallery or bring a reference photo, then adjust length, seat depth, back height, chaise side, foam firmness, and fabric from over 500 swatch books.',
  },
  {
    id: 'sofa-repair-services',
    category: 'sofa-repair',
    question: 'Do you handle sofa repair, cushion refilling, and reupholstery in Bangalore?',
    answer:
      'Yes. We repair and reupholster existing sofas across Bangalore, including full fabric or leatherette changes, foam cushion replacement, broken wood frames, restitching, sofa-cum-beds, and branded sofas like Godrej Interio.',
  },
  {
    id: 'quote-process',
    category: 'sofa-repair',
    question: 'How can I get a price estimate for a new custom sofa or sofa reupholstery?',
    answer:
      'WhatsApp your room dimensions or photos of your current sofa to +91 9341133441, or call Mon–Sat (9:00 AM – 7:00 PM) for a clear estimate.',
  },
  {
    id: 'pet-friendly-fabrics',
    category: 'custom-sofas',
    question: 'Which upholstery fabrics work best for pets, kids, and Bangalore humidity?',
    answer:
      'Tight-weave performance fabrics, stain-resistant micro-suedes, and heavy velvet blends hold up best against claws and spills. Visit our HAL 3rd Stage shop to compare swatches in person.',
  },
  {
    id: 'ergonomic-tall-builds',
    category: 'custom-sofas',
    question: 'Can you customize sofa seat depth and frame strength for taller or heavier builds?',
    answer:
      'Yes. We tailor seat depth, back angle, high-resilience foam density, and hardwood frame reinforcement to your height and weight so the sofa does not sag early.',
  },
  {
    id: 'recliner-branded-repair',
    category: 'sofa-repair',
    question: 'Can you repair branded sofas or sagging recliner mechanisms in HAL Bangalore?',
    answer:
      'Yes. We restore branded sofas (such as Godrej Interio) and cinema recliners, tightening wood joints, replacing flat foam, and recovering worn panels.',
  },
  {
    id: 'workshop-visit',
    category: 'workshop',
    question: 'Can I visit the workshop in HAL 3rd Stage during the build or repair?',
    answer:
      'Yes. Drop by 5th Cross, HAL 3rd Stage, Muniswamappa Layout, B.D.A. Main Road, HAL Bangalore - 560017 to inspect fabric swatches, foam firmness, and your frame in progress.',
  },
  {
    id: 'sofa-types',
    category: 'custom-sofas',
    question: 'What types of sofas and seating do you manufacture?',
    answer:
      'Five-seat and corner L-shaped sectionals, 3/4-seat straight sofas, pull-out sofa-cum-beds, loveseats, wingback and tub accent chairs, home theater recliners, and commercial lounge seating.',
  },
  {
    id: 'bangalore-areas',
    category: 'workshop',
    question: 'Which areas in Bangalore do you serve and deliver to?',
    answer:
      'From HAL 3rd Stage & Murugeshpalya, we serve homes and commercial spaces across Bengaluru, including Indiranagar, Domlur, Koramangala, Whitefield, HSR Layout, Marathahalli, Bellandur, Ulsoor, Jayanagar, Sarjapur Road, Hebbal, and Yelahanka.',
  },
];
