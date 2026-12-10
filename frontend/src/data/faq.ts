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
    description: 'Five-seat L-shapes, curved corner units, and left or right chaise layouts.',
  },
  {
    label: 'Grand Sofas & Sofa-Cum-Beds',
    href: '/library?category=sofa#archive-catalog',
    description: 'Three-seat and four-seat sofas, plus pull-out sleeper beds.',
  },
  {
    label: 'Compact Two-Seat Loveseats',
    href: '/library?category=loveseat#archive-catalog',
    description: 'Smaller two-seaters built for apartments, studies, and bedrooms.',
  },
  {
    label: 'Cinema Recliners & Accent Chairs',
    href: '/library?category=chair#archive-catalog',
    description: 'Home theater recliners, wingback chairs, and solid-wood tub chairs.',
  },
];

export const REUPHOLSTERY_VS_NEW_SNIPPET = {
  question: 'Should you reupholster an old sofa or buy a new one in Bangalore?',
  answer:
    'If your sofa still has a solid wood frame, reupholstering and refilling the cushions in Bangalore usually saves 40 to 60% compared to buying a new sofa of the same build. You keep the strong frame and replace only the sagging foam, webbing, and worn fabric at our HAL 3rd Stage shop.',
};

export const SOFA_COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: 'Dimensions & Fit',
    yadhu: 'Built to your exact wall length, seat depth, and chaise side',
    showroom: 'Fixed factory sizes only',
  },
  {
    feature: 'Frame & Cushioning',
    yadhu: 'Solid wood frame with your choice of foam firmness',
    showroom: 'Standard foam and mixed wood',
  },
  {
    feature: 'Upholstery Selection',
    yadhu: 'Over 500 fabric, velvet, suede, and leather swatch books',
    showroom: 'Usually 3 to 5 ready colors',
  },
  {
    feature: 'Repair & Reupholstery',
    yadhu: 'We repair custom and branded sofas (including Godrej Interio)',
    showroom: 'No repair workshop; replacement only',
  },
  {
    feature: 'Build Transparency',
    yadhu: 'Drop by our HAL 3rd Stage shop to check the frame and foam mid-build',
    showroom: 'Delivered sealed from a warehouse',
  },
];

export const BESPOKE_PROCESS_STEPS: ProcessStep[] = [
  {
    step: 1,
    title: 'Share Measurements or Sofa Photos',
    detail: 'Send your room dimensions, a reference photo, or pictures of your old sofa to +91 9341133441 on WhatsApp.',
  },
  {
    step: 2,
    title: 'Pick Frame, Foam & Fabric',
    detail: 'Choose the foam density and pick from over 500 fabric, suede, and leather swatches at our HAL 3rd Stage shop.',
  },
  {
    step: 3,
    title: 'Workshop Build or Repair',
    detail: 'Our team builds or reupholsters your sofa in Bangalore. You are welcome to visit and check the work in progress.',
  },
  {
    step: 4,
    title: 'Bangalore Delivery & Setup',
    detail: 'We deliver and set up the finished sofa across HAL, Indiranagar, Koramangala, Whitefield, HSR Layout, and nearby areas.',
  },
];

export const BANGALORE_SERVICES: ServiceOffering[] = [
  {
    id: 'custom-sofas-bangalore',
    eyebrow: '01 · New Commissions',
    title: 'Custom Sofas & L-Shaped Sectionals',
    summary:
      'Made-to-measure L-shaped sectionals, corner sofas, pull-out sofa-cum-beds, loveseats, and cinema recliners built at our HAL 3rd Stage & Murugeshpalya workshop in Bangalore.',
    highlights: [
      'Exact length, seat depth, back height, and left or right chaise',
      'Solid hardwood frames with high-density or memory foam',
      'Over 500 fabric, velvet, suede, and Italian leather options',
      'Built for apartments, villas, home theaters, and commercial lounges',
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
      'Full sofa repair and reupholstery across Bangalore. If the frame is still good, we replace worn fabric, sagging cushions, and loose joints so it feels like a new sofa again.',
    highlights: [
      'Complete fabric, velvet, suede, or leatherette reupholstery',
      'Sagging cushion refilling and high-density foam replacement',
      'Wood frame reinforcement, leg repair, and recliner servicing',
      'Repairs for custom and branded sofas (including Godrej Interio)',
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
      'We build to your room measurements instead of forcing you into standard showroom sizes. Pick any design from our Library or bring your own reference photo, then adjust the length, seat depth, back height, armrest style, chaise side, foam firmness, and upholstery from over 500 fabric and leather books.',
  },
  {
    id: 'sofa-repair-services',
    category: 'sofa-repair',
    question: 'Do you handle sofa repair, cushion refilling, and reupholstery in Bangalore?',
    answer:
      'Yes. Alongside building new sofas, we repair and reupholster existing sofas across Bangalore. That includes full fabric or leatherette changes, replacing flat foam cushions, fixing broken wood frames, restitching, sofa-cum-bed work, and repairing branded sofas like Godrej Interio.',
  },
  {
    id: 'quote-process',
    category: 'sofa-repair',
    question: 'How can I get a price estimate for a new custom sofa or sofa reupholstery?',
    answer:
      'Send your room measurements or photos of your current sofa on WhatsApp (+91 9341133441), or call us Monday to Saturday between 9:00 AM and 7:00 PM. Tell us the seating layout and fabric type you have in mind, and we will give you a clear estimate.',
  },
  {
    id: 'pet-friendly-fabrics',
    category: 'custom-sofas',
    question: 'Which upholstery fabrics work best for pets, kids, and Bangalore humidity?',
    answer:
      'Tight-weave performance fabrics, stain-resistant micro-suedes, and heavy velvet blends hold up well against pet claws and daily spills. When you visit our HAL 3rd Stage shop, you can feel the weave thickness and compare swatches in person before deciding.',
  },
  {
    id: 'ergonomic-tall-builds',
    category: 'custom-sofas',
    question: 'Can you customize sofa seat depth and frame strength for taller or heavier builds?',
    answer:
      'Yes. Standard showroom sofas often feel too shallow or soft. We adjust the seat depth, back angle, and high-resilience foam density to match your height and weight, and reinforce the hardwood frame so it does not sag early.',
  },
  {
    id: 'recliner-branded-repair',
    category: 'sofa-repair',
    question: 'Can you repair branded sofas or sagging recliner mechanisms in HAL Bangalore?',
    answer:
      'Yes. We regularly repair branded sofas (such as Godrej Interio) as well as single and multi-seat cinema recliners, tightening loose wood joints, replacing flattened seat foam, and reupholstering worn leatherette or fabric panels.',
  },
  {
    id: 'workshop-visit',
    category: 'workshop',
    question: 'Can I visit the Yadhu Associates workshop in HAL 3rd Stage during the build or repair?',
    answer:
      'Yes. Our shop is at 5th Cross, HAL 3rd Stage, Muniswamappa Layout, B.D.A. Main Road, HAL Bangalore - 560017. You are welcome to drop in to check fabric swatches, test cushion firmness, and see your sofa frame while it is being built or repaired.',
  },
  {
    id: 'sofa-types',
    category: 'custom-sofas',
    question: 'What types of sofas and seating do you manufacture?',
    answer:
      'We build five-seat and corner L-shaped sectionals, three-seat and four-seat straight sofas, pull-out sofa-cum-beds, two-seat loveseats, wingback and tub accent chairs, home theater cinema recliners, and commercial lounge seating.',
  },
  {
    id: 'bangalore-areas',
    category: 'workshop',
    question: 'Which areas in Bangalore do you serve and deliver to?',
    answer:
      'From our HAL 3rd Stage and Murugeshpalya workshop, we serve homes, interior designers, and commercial spaces across Bengaluru, including HAL, Murugeshpalya, Indiranagar, Domlur, Koramangala, Whitefield, HSR Layout, Marathahalli, Bellandur, Ulsoor, Jayanagar, Sarjapur Road, Hebbal, and Yelahanka.',
  },
];
