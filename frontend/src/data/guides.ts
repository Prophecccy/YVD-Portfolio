export interface GuideSection {
  id: string;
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
    shortTitle: 'Foam Density & Fabric Guide',
    metaDescription:
      'How to pick high-density foam, pet-friendly weaves, and humid-weather upholstery for custom sofas and sofa reupholstery in Bangalore.',
    keywords:
      'sofa foam density bangalore, best sofa fabric bangalore, pet friendly sofa upholstery bangalore, 40 density sofa foam, custom sofa fabric hal bangalore',
    categoryLabel: 'Materials & Cushioning',
    readTime: '4 min read',
    datePublished: '2026-12-10',
    dateModified: '2026-12-10',
    heroImage: '/portfolio/sofa-2.jpg',
    heroAlt: 'Ochre and royal blue velvet sofa set upholstered in Bangalore by Yadhu Associates',
    tldr: 'For daily living room seating in Bangalore, 40-density high-resilience base foam with a softer top layer holds its shape for years without feeling like a bench. Pair it with tight-weave performance fabric or heavy velvet if you have pets or kids.',
    primaryTarget: {
      label: 'Custom Sofas Bangalore',
      to: '/custom-sofas-bangalore',
      description: 'Commission a sofa with your exact foam firmness and fabric from 500+ swatch books.',
    },
    secondaryTarget: {
      label: 'Sofa Repair & Foam Refilling',
      to: '/sofa-repair-bangalore',
    },
    sections: [
      {
        id: 'foam-density',
        heading: 'Choosing the Right Sofa Foam Density (32 vs. 40 vs. 50)',
        paragraphs: [
          'Most sofa sag happens because cheap ready-made sofas pack low-density sponge that flattens within 12 to 18 months. Density (measured in kg per cubic meter) tells you how much foam material is inside, not just how hard it feels on day one.',
          'At our HAL 3rd Stage shop, we usually layer high-density base foam with a slightly softer comfort layer or memory foam top so you get both posture support and sink-in comfort.',
        ],
        table: {
          headers: ['Foam Grade', 'Feel & Support', 'Best Used For'],
          rows: [
            ['32 Density', 'Soft to medium, lighter support', 'Backrest cushions, guest room loveseats'],
            ['40 Density HR', 'Balanced medium-firm bounce', 'Daily living room sofas & L-shaped sectionals'],
            ['50 Density / Layered', 'Firm, heavy-duty support', 'Taller/heavier builds & high-traffic family rooms'],
          ],
        },
      },
      {
        id: 'bangalore-fabrics',
        heading: 'Best Upholstery Fabrics for Bangalore Weather, Pets & Kids',
        paragraphs: [
          'Bangalore stays mild most of the year, with sticky monsoon months and dusty summer winds near main roads. Loose-weave linen snags easily on pet claws and traps dust, while thin bonded PU leatherette peels after two or three summers.',
        ],
        bullets: [
          'Tight-weave performance polyester/chenille: Easy to wipe clean, resists pet nails, and stays cool.',
          'Heavy-GSM velvet & suede blends: Rich look without loose threads for cats or dogs to pull.',
          'Genuine Italian leather or commercial-grade leatherette: Wipe-clean surface for cinema recliners and lounges.',
        ],
      },
      {
        id: 'swatch-check',
        heading: 'How to Test Materials Before Ordering',
        paragraphs: [
          'Photos never show weave tightness or cushion rebound. When you visit our HAL 3rd Stage workshop, sit on actual foam blocks and pull a corner of the swatch against light to check weave density before locking your order.',
        ],
      },
    ],
  },
  {
    slug: 'l-shaped-sofa-measurements-bangalore-apartments',
    title: 'How to Measure Your Living Room for an L-Shaped Sofa in Bangalore',
    shortTitle: 'L-Shaped Sofa Sizing Guide',
    metaDescription:
      'Step-by-step measurement guide for custom L-shaped sectional sofas in Bangalore apartments: wall clearances, chaise side, and elevator checks.',
    keywords:
      'L shaped sofa size bangalore, custom L shape sofa measurements, sectional sofa bangalore apartment, left vs right chaise sofa bangalore',
    categoryLabel: 'Room Sizing & Layouts',
    readTime: '4 min read',
    datePublished: '2026-12-10',
    dateModified: '2026-12-10',
    heroImage: '/portfolio/sofa-1.jpg',
    heroAlt: 'Taupe five-seat L-shaped sectional sofa and ottoman built for a Bangalore living room',
    tldr: 'Leave at least 30 inches of walking clearance around an L-shaped sectional and verify your apartment lift height before building a single-piece frame. Custom sizing lets you lock exact wall lengths and left/right chaise orientation down to the inch.',
    primaryTarget: {
      label: 'Browse L-Shaped Sectionals',
      to: '/library?category=sectional#archive-catalog',
      description: 'View our L-shaped and corner sectional builds ready to size to your floor plan.',
    },
    secondaryTarget: {
      label: 'Custom Sofas Bangalore',
      to: '/custom-sofas-bangalore',
    },
    sections: [
      {
        id: 'wall-and-walkway',
        heading: 'Measure Wall Lengths & Walking Clearances First',
        paragraphs: [
          'In Bangalore apartments around Indiranagar, Whitefield, HSR, and Bellandur, living-dining rooms often share one open wall or sit beside a balcony sliding door. Buying a fixed 9ft x 6ft showroom L-shape often blocks the balcony track or leaves an awkward gap.',
        ],
        bullets: [
          'Measure the main back wall and return wall from skirting board to doorway trim.',
          'Keep 16 to 18 inches between the sofa front and your coffee table.',
          'Leave at least 30 inches of clear walkway path toward the balcony or dining table.',
          'Standard seat depth is 22–24 inches (total sofa depth 34–38 inches); go deeper (26+ inches) if someone in the home is over 6 feet tall.',
        ],
      },
      {
        id: 'chaise-orientation',
        heading: 'Left-Hand vs. Right-Hand Chaise: Avoid the Classic Mistake',
        paragraphs: [
          'Always stand directly facing the front of where the sofa will sit (looking at the backrest). If the extended lounge chaise is on your left hand, that is a Left-Arm Facing (LAF) chaise; if it extends on your right hand, it is Right-Arm Facing (RAF).',
        ],
        table: {
          headers: ['Room Layout', 'Recommended Setup', 'Why It Works'],
          rows: [
            ['Balcony door on the right', 'Left-side chaise or open end', 'Keeps sliding door track unobstructed'],
            ['Corner wall on both sides', 'Symmetrical corner suite + ottoman', 'Maximizes seating for 5–6 people'],
            ['Narrow apartment living room', '3-seat sofa + movable bench ottoman', 'Acts as a chaise without locking one side'],
          ],
        },
      },
      {
        id: 'lift-clearance',
        heading: 'Check Your Lift, Stairwell & Front Door',
        paragraphs: [
          'Before building a long 8-foot or 9-foot sectional, measure your apartment service lift diagonal and main door width. When lifts are tight, we split the L-shape into two interlocking solid-wood sections with hidden brackets so it moves in easily and locks rock-solid inside your flat.',
        ],
      },
    ],
  },
  {
    slug: 'when-to-reupholster-vs-replace-sofa-bangalore',
    title: 'When to Reupholster vs. Replace an Old Sofa in Bangalore',
    shortTitle: 'Reupholster vs. Replace Guide',
    metaDescription:
      '4-point frame and cushion checklist to decide whether sofa reupholstery or buying a new custom sofa makes more sense in Bangalore.',
    keywords:
      'sofa reupholstery vs new sofa bangalore, sofa repair cost bangalore, should I reupholster my sofa bangalore, godrej sofa repair hal bangalore',
    categoryLabel: 'Repair & Restoration',
    readTime: '3 min read',
    datePublished: '2026-12-10',
    dateModified: '2026-12-10',
    heroImage: '/portfolio/sofa-28.jpg',
    heroAlt: 'Reupholstered ivory corner sofa suite finished at Yadhu Associates HAL Bangalore',
    tldr: 'Reupholster if the sofa has a heavy solid wood frame, comfortable proportions, and only suffers from peeling leatherette or flat cushions. Replace if the inner frame is swollen particleboard, termite-damaged, or does not fit your room.',
    primaryTarget: {
      label: 'Sofa Repair & Reupholstery Bangalore',
      to: '/sofa-repair-bangalore',
      description: 'Send photos on WhatsApp (+91 9341133441) for an honest repair vs. replace check.',
    },
    secondaryTarget: {
      label: 'Custom Sofas Bangalore',
      to: '/custom-sofas-bangalore',
    },
    sections: [
      {
        id: 'four-point-check',
        heading: 'The 4-Point Sofa Frame & Cushion Check',
        paragraphs: [
          'Older Bangalore sofas and branded units (like Godrej Interio or solid teak frames) were often built with heavier timber than budget online sofas sold today. A quick check tells you whether restoring it will save you 40 to 60%.',
        ],
        table: {
          headers: ['Check', 'Worth Reupholstering', 'Better to Replace'],
          rows: [
            ['Frame Weight & Timber', 'Heavy, rigid solid wood with minor joint wobble', 'Water-swollen MDF/particleboard or termite dust'],
            ['Seat Cushion Feel', 'Sagging foam or stretched webbing only', 'Broken proprietary metal recliner chassis beyond repair'],
            ['Outer Cover', 'Peeling PU leatherette, pet scratches, faded cloth', 'Layout/size no longer fits your new living room'],
            ['Proportions', 'Seat height and back angle still feel comfortable', 'Seat is too shallow, low, or cramped for your family'],
          ],
        },
      },
      {
        id: 'what-happens-during-repair',
        heading: 'What Actually Gets Replaced During Reupholstery',
        paragraphs: [
          'Real reupholstery is not stitching a loose slipcover over old foam. At our HAL 3rd Stage shop, we strip the old cover down to the bare wood, tighten corner blocks, swap worn elastic webbing, fit new high-density foam, and tailor fresh upholstery with neat piping and double-stitching.',
        ],
        bullets: [
          'Upgrade cushion firmness (firmer seat or softer back pillows) during the same job.',
          'Switch peeling faux leather to pet-friendly fabric or higher-grade upholstery.',
          'Drop by HAL 3rd Stage mid-repair to see the bare frame and new foam before closing.',
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string | undefined): GuideArticle | undefined {
  if (!slug) return undefined;
  return BANGALORE_GUIDES.find((g) => g.slug === slug);
}
