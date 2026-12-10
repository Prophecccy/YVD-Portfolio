export interface GuideSection {
  id: string;
  jumpLabel: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    headers: [string, string, string];
    rows: [string, string, string][];
  };
}

export interface GuideArticle {
  slug: string;
  title: string;
  shortTitle: string;
  metaDescription: string;
  keywords: string;
  categoryLabel: string;
  readTime: string;
  datePublished: string;
  dateModified: string;
  heroImage: string;
  heroAlt: string;
  tldr: string;
  primaryTarget: {
    label: string;
    to: string;
    description: string;
  };
  secondaryTarget: {
    label: string;
    to: string;
  };
  sections: GuideSection[];
}

export const BANGALORE_GUIDES: GuideArticle[] = [
  {
    slug: 'sofa-foam-density-fabric-guide-bangalore',
    title: 'Sofa Foam Density & Upholstery Fabric Guide for Bangalore Homes',
    shortTitle: 'Foam & Fabric Guide',
    metaDescription:
      'How to pick sofa foam density, pet-friendly fabrics, and durable upholstery for Bangalore homes.',
    keywords:
      'sofa foam density bangalore, best sofa fabric bangalore, pet friendly sofa upholstery bangalore, 40 density sofa foam, custom sofa fabric hal bangalore',
    categoryLabel: 'Materials & Cushioning',
    readTime: '3 min read',
    datePublished: '2026-12-10',
    dateModified: '2026-12-10',
    heroImage: '/portfolio/sofa-2.jpg',
    heroAlt: 'Ochre and royal blue velvet sofa set upholstered in Bangalore by Yadhu Associates',
    tldr: 'For daily living room seating in Bangalore, 40-density foam with a softer top layer holds its shape for years. If you have pets or kids, go for a tight-weave fabric or heavy velvet so claws do not pull threads.',
    primaryTarget: {
      label: 'Custom Sofas Bangalore',
      to: '/custom-sofas-bangalore',
      description: 'Order a custom sofa with the exact foam firmness and fabric you want from 500+ swatch books.',
    },
    secondaryTarget: {
      label: 'Sofa Repair & Foam Refilling',
      to: '/sofa-repair-bangalore',
    },
    sections: [
      {
        id: 'foam-density',
        jumpLabel: 'Foam Density',
        heading: '32 vs. 40 vs. 50 Foam Density',
        paragraphs: [
          'Cheap showroom sofas sag in a year or two because they use low-density sponge. Density just tells you how much foam is packed in, which decides how long the seat keeps its bounce.',
          'At our HAL 3rd Stage shop, we usually put firmer 40-density foam at the base and a softer layer on top so the sofa supports your back without feeling hard.',
        ],
        table: {
          headers: ['Foam Grade', 'How It Feels', 'Where We Use It'],
          rows: [
            ['32 Density', 'Soft to medium', 'Back cushions and guest room sofas'],
            ['40 Density HR', 'Medium-firm bounce', 'Daily living room sofas & L-shaped sectionals'],
            ['50 Density / Layered', 'Firm support', 'Taller or heavier people & busy family rooms'],
          ],
        },
      },
      {
        id: 'bangalore-fabrics',
        jumpLabel: 'Fabrics for Bangalore',
        heading: 'Which Fabrics Hold Up Best in Bangalore',
        paragraphs: [
          'Loose linen snags on pet nails and collects road dust pretty quickly. Thin PU leatherette also tends to peel after two or three summers.',
        ],
        bullets: [
          'Tight-weave polyester or chenille: Wipes clean easily and does not snag on dog or cat claws.',
          'Heavy velvet or suede: Soft feel without loose loops for pets to pull.',
          'Genuine leather or thick commercial leatherette: Best if you want wipe-clean seating for a home theater.',
        ],
      },
      {
        id: 'swatch-check',
        jumpLabel: 'Testing Swatches',
        heading: 'Check the Swatches in Person',
        paragraphs: [
          'Photos never tell you how a cushion actually feels. Drop by our HAL 3rd Stage shop to sit on the foam samples and stretch the cloth swatches in your hand before ordering.',
        ],
      },
    ],
  },
  {
    slug: 'l-shaped-sofa-measurements-bangalore-apartments',
    title: 'How to Measure Your Living Room for an L-Shaped Sofa in Bangalore',
    shortTitle: 'L-Shaped Sizing Guide',
    metaDescription:
      'Wall clearances, left vs. right chaise orientation, and lift checks for custom L-shaped sofas in Bangalore apartments.',
    keywords:
      'L shaped sofa size bangalore, custom L shape sofa measurements, sectional sofa bangalore apartment, left vs right chaise sofa bangalore',
    categoryLabel: 'Room Sizing & Layouts',
    readTime: '3 min read',
    datePublished: '2026-12-10',
    dateModified: '2026-12-10',
    heroImage: '/portfolio/sofa-1.jpg',
    heroAlt: 'Taupe five-seat L-shaped sectional sofa and ottoman built for a Bangalore living room',
    tldr: 'Keep about 30 inches of walking space around the sofa and check your apartment lift size before finalizing the length. Custom sizing lets you match the exact wall and balcony door layout.',
    primaryTarget: {
      label: 'Browse L-Shaped Sectionals',
      to: '/library?category=sectional#archive-catalog',
      description: 'See our L-shaped and corner builds that can be sized to your living room.',
    },
    secondaryTarget: {
      label: 'Custom Sofas Bangalore',
      to: '/custom-sofas-bangalore',
    },
    sections: [
      {
        id: 'wall-and-walkway',
        jumpLabel: 'Wall & Walkway',
        heading: 'Measure Your Walls and Walking Space',
        paragraphs: [
          'In most Bangalore flats around Indiranagar, Whitefield, HSR, and Bellandur, the living room opens straight to a balcony sliding door. Fixed 9ft x 6ft showroom sofas often end up blocking half that door.',
        ],
        bullets: [
          'Measure both walls from the corner out to the door frame or switchboard.',
          'Leave 16 to 18 inches between the sofa and your coffee table.',
          'Keep at least 30 inches clear for walking to the balcony or dining area.',
          'Standard seat depth is 22 to 24 inches; go 26+ inches if someone at home is over 6 feet tall.',
        ],
      },
      {
        id: 'chaise-orientation',
        jumpLabel: 'Left vs. Right Chaise',
        heading: 'Left-Hand vs. Right-Hand Chaise',
        paragraphs: [
          'Stand facing where the sofa will go (looking at the backrest). If the long lounge side is on your left hand, ask for a left-side chaise. If it is on your right hand, ask for a right-side chaise.',
        ],
        table: {
          headers: ['Room Setup', 'What Works Best', 'Why'],
          rows: [
            ['Balcony door on the right', 'Left-side chaise', 'Keeps the sliding door clear'],
            ['Corner wall on both sides', 'Corner L-shape + ottoman', 'Fits 5 to 6 people easily'],
            ['Narrow living room', '3-seat sofa + movable ottoman', 'Gives you a chaise without locking one side'],
          ],
        },
      },
      {
        id: 'lift-clearance',
        jumpLabel: 'Lift & Door Check',
        heading: 'Check Your Lift and Main Door',
        paragraphs: [
          'If you are ordering an 8-foot or 9-foot sofa, measure your service lift and main door first. When lifts are small, we build the L-shape in two separate wood sections that lock together inside your flat.',
        ],
      },
    ],
  },
  {
    slug: 'when-to-reupholster-vs-replace-sofa-bangalore',
    title: 'When to Reupholster vs. Replace an Old Sofa in Bangalore',
    shortTitle: 'Reupholster vs. Replace',
    metaDescription:
      'How to tell if your old sofa in Bangalore is worth repairing and reupholstering or if you should replace it.',
    keywords:
      'sofa reupholstery vs new sofa bangalore, sofa repair cost bangalore, should I reupholster my sofa bangalore, godrej sofa repair hal bangalore',
    categoryLabel: 'Repair & Restoration',
    readTime: '3 min read',
    datePublished: '2026-12-10',
    dateModified: '2026-12-10',
    heroImage: '/portfolio/sofa-28.jpg',
    heroAlt: 'Reupholstered ivory corner sofa suite finished at Yadhu Associates HAL Bangalore',
    tldr: 'If the wood frame is still heavy and solid, reupholstering usually saves 40 to 60% compared to buying a new sofa of the same quality. Replace it if the frame is swollen particleboard or eaten by termites.',
    primaryTarget: {
      label: 'Sofa Repair & Reupholstery Bangalore',
      to: '/sofa-repair-bangalore',
      description: 'Send photos on WhatsApp (+91 9341133441) and we will tell you honestly if it is worth repairing.',
    },
    secondaryTarget: {
      label: 'Custom Sofas Bangalore',
      to: '/custom-sofas-bangalore',
    },
    sections: [
      {
        id: 'frame-check',
        jumpLabel: 'Frame Check',
        heading: 'How to Check If Your Sofa Frame Is Worth Saving',
        paragraphs: [
          'Older Bangalore sofas and branded ones like Godrej Interio often have much thicker wood inside than budget sofas sold online today. A quick look tells you whether repair makes sense.',
        ],
        table: {
          headers: ['Part', 'Worth Repairing', 'Better to Replace'],
          rows: [
            ['Inner Frame', 'Heavy solid wood (even if a joint is loose)', 'Swollen MDF/particleboard or termite damage'],
            ['Cushions', 'Flat foam or loose webbing', 'Broken imported recliner mechanism with no parts'],
            ['Cover', 'Peeling leatherette, pet scratches, or stains', 'Sofa size does not fit your new flat'],
            ['Comfort', 'Seat height and back angle still feel good', 'Frame is too low or shallow for you'],
          ],
        },
      },
      {
        id: 'what-gets-replaced',
        jumpLabel: 'What Gets Replaced',
        heading: 'What We Actually Change During Repair',
        paragraphs: [
          'We strip the old cloth or leatherette down to the bare wood frame, tighten loose joints, swap out old webbing, put in fresh high-density foam, and stitch the new cover.',
        ],
        bullets: [
          'You can change the cushion feel (firmer or softer) while we redo it.',
          'Easy to switch from peeling faux leather to fabric or better leatherette.',
          'You can visit our HAL 3rd Stage shop mid-repair to see the bare frame and new foam.',
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string | undefined): GuideArticle | undefined {
  if (!slug) return undefined;
  return BANGALORE_GUIDES.find((g) => g.slug === slug);
}
