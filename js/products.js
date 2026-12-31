/* ==========================================================================
   MyCase Exclusive iPhone Flagship Lineup, Studio Views & Verified Reviews
   ========================================================================== */

window.MYCASE_DATA = (function () {
  const MODELS = [
    { id: 'iphone-16-pro-max', label: 'iPhone 16 Pro Max', shortLabel: '16 Pro Max', family: 'iphone-16' },
    { id: 'iphone-16-pro', label: 'iPhone 16 Pro', shortLabel: '16 Pro', family: 'iphone-16' },
    { id: 'iphone-16', label: 'iPhone 16', shortLabel: 'iPhone 16', family: 'iphone-16' }
  ];

  const FINISH_ANGLES = {
    'aramid-obsidian': [
      { id: 'back', label: 'Back 3/4 View', image: 'assets/images/case-aramid-obsidian.jpg', origin: '50% 50%', scale: 1 },
      { id: 'side', label: 'Side Profile & Buttons', image: 'assets/images/case-aramid-obsidian-side.jpg', origin: '50% 50%', scale: 1 },
      { id: 'bezel', label: 'Camera Bezel Macro', image: 'assets/images/case-aramid-obsidian.jpg', origin: '40% 24%', scale: 2.15 },
      { id: 'studio', label: 'Studio Plinth Angle', image: 'assets/images/hero-flagship.jpg', origin: '39% 52%', scale: 1.55 },
      { id: 'materials', label: 'Aramid & Magnet Core', image: 'assets/images/craft-workshop.jpg', origin: '26% 42%', scale: 1.6 }
    ],
    'leather-saddle': [
      { id: 'back', label: 'Back 3/4 View', image: 'assets/images/case-leather-saddle.jpg', origin: '50% 50%', scale: 1 },
      { id: 'buttons', label: 'Side Rail & Buttons', image: 'assets/images/case-leather-saddle.jpg', origin: '30% 48%', scale: 2.2 },
      { id: 'bezel', label: 'Camera Bezel Macro', image: 'assets/images/case-leather-saddle.jpg', origin: '45% 24%', scale: 2.15 },
      { id: 'studio', label: 'Studio Plinth Angle', image: 'assets/images/hero-flagship.jpg', origin: '61% 52%', scale: 1.55 },
      { id: 'materials', label: 'Hide & Magnet Core', image: 'assets/images/craft-workshop.jpg', origin: '74% 48%', scale: 1.55 }
    ],
    'leather-obsidian': [
      { id: 'back', label: 'Back 3/4 View', image: 'assets/images/case-leather-obsidian.jpg', origin: '50% 50%', scale: 1 },
      { id: 'buttons', label: 'Side Rail & Buttons', image: 'assets/images/case-leather-obsidian.jpg', origin: '31% 48%', scale: 2.2 },
      { id: 'bezel', label: 'Camera Bezel Macro', image: 'assets/images/case-leather-obsidian.jpg', origin: '45% 24%', scale: 2.15 },
      { id: 'grain', label: 'Pebbled Grain & Corner', image: 'assets/images/case-leather-obsidian.jpg', origin: '46% 80%', scale: 2.05 }
    ],
    'clear-crystal': [
      { id: 'back', label: 'Back 3/4 View', image: 'assets/images/case-clear-crystal.jpg', origin: '50% 50%', scale: 1 },
      { id: 'buttons', label: 'Side Rail & Buttons', image: 'assets/images/case-clear-crystal.jpg', origin: '68% 36%', scale: 2.15 },
      { id: 'magsafe', label: 'N52 MagSafe Ring', image: 'assets/images/case-clear-crystal.jpg', origin: '52% 55%', scale: 2.0 },
      { id: 'corner', label: 'Air-Pocket Corner', image: 'assets/images/case-clear-crystal.jpg', origin: '40% 82%', scale: 2.1 }
    ],
    'clear-frosted': [
      { id: 'back', label: 'Back 3/4 View', image: 'assets/images/case-clear-frosted.jpg', origin: '50% 50%', scale: 1 },
      { id: 'buttons', label: 'Side Rail & Buttons', image: 'assets/images/case-clear-frosted.jpg', origin: '32% 50%', scale: 2.2 },
      { id: 'bezel', label: 'Camera Ring Detail', image: 'assets/images/case-clear-frosted.jpg', origin: '45% 26%', scale: 2.15 },
      { id: 'magsafe', label: 'Frosted MagSafe Array', image: 'assets/images/case-clear-frosted.jpg', origin: '52% 58%', scale: 2.0 }
    ],
    'rugged-graphite': [
      { id: 'back', label: 'Back 3/4 View', image: 'assets/images/case-rugged-graphite.jpg', origin: '50% 50%', scale: 1 },
      { id: 'buttons', label: 'Knurled Rail & Action Key', image: 'assets/images/case-rugged-graphite.jpg', origin: '71% 36%', scale: 2.3 },
      { id: 'bezel', label: 'Raised Bezel Profile', image: 'assets/images/case-rugged-graphite.jpg', origin: '39% 25%', scale: 2.15 },
      { id: 'corner', label: '3.6 m Impact Corner', image: 'assets/images/case-rugged-graphite.jpg', origin: '48% 83%', scale: 2.1 }
    ],
    'rugged-sage': [
      { id: 'back', label: 'Back 3/4 View', image: 'assets/images/case-rugged-sage.jpg', origin: '50% 50%', scale: 1 },
      { id: 'buttons', label: 'Knurled Grip & Button', image: 'assets/images/case-rugged-sage.jpg', origin: '31% 42%', scale: 2.25 },
      { id: 'bezel', label: 'Anodized Camera Bezel', image: 'assets/images/case-rugged-sage.jpg', origin: '46% 25%', scale: 2.15 },
      { id: 'corner', label: 'Reinforced Bumper Edge', image: 'assets/images/case-rugged-sage.jpg', origin: '50% 82%', scale: 2.1 }
    ]
  };

  const PRODUCTS = [
    {
      id: 'minimal-aramid',
      sku: 'MC-AR-600',
      name: 'Minimal Ø Aramid',
      material: 'minimal',
      materialLabel: '600D Woven Aramid',
      editionTag: 'Ultra-Thin Carbon Weave',
      price: 68,
      rating: 4.9,
      reviewCount: 418,
      badge: '1.35 mm Thin',
      shortDesc: 'Featherweight 600D woven aramid fiber with a raised anodized aluminum camera rim.',
      longDesc: 'Molded from genuine 600D aramid fiber at just 1.35 mm thin and 22 grams. A micro-matte finish resists fingerprints while giving your iPhone subtle dry grip without adding pocket bulk.',
      highlights: [
        '1.35 mm ultra-thin 600D woven aramid shell',
        'Anodized aluminum raised camera bezel',
        '22 g weight with flush N52 MagSafe array'
      ],
      specs: {
        thickness: '1.35 mm',
        thicknessMm: 1.35,
        dropRating: '2.0 m',
        dropM: 2.0,
        weight: '22 g',
        magsafe: 'N52 Array (1,280 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16'],
      defaultDisplayModel: 'iphone-16-pro',
      finishes: [
        { name: 'Obsidian Weave', hex: '#1E1E1D', image: 'assets/images/case-aramid-obsidian.jpg', angles: FINISH_ANGLES['aramid-obsidian'] }
      ]
    },
    {
      id: 'atelier-leather',
      sku: 'MC-LT-SDL',
      name: 'Atelier Leather',
      material: 'leather',
      materialLabel: 'Full-Grain European Leather',
      editionTag: 'Vegetable-Tanned Hide',
      price: 74,
      rating: 4.9,
      reviewCount: 362,
      badge: 'Ages with Patina',
      shortDesc: 'Vegetable-tanned full-grain European leather lined in Japanese microfiber with CNC aluminum buttons.',
      longDesc: 'Wrapped edge-to-edge in aniline-dyed European calfskin that deepens into a rich, burnished patina with daily handling. Lined inside with soft Japanese microfiber to keep your iPhone’s titanium or aluminum rails scratch-free.',
      highlights: [
        'Full-grain European leather that develops natural patina',
        'CNC-machined aluminum buttons with crisp tactile click',
        'Japanese microfiber lining and 1.1 mm front screen lip'
      ],
      specs: {
        thickness: '2.10 mm',
        thicknessMm: 2.1,
        dropRating: '2.4 m',
        dropM: 2.4,
        weight: '34 g',
        magsafe: 'N52 Array (1,220 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16'],
      defaultDisplayModel: 'iphone-16-pro-max',
      finishes: [
        { name: 'Saddle Terracotta', hex: '#9E4B28', image: 'assets/images/case-leather-saddle.jpg', angles: FINISH_ANGLES['leather-saddle'] },
        { name: 'Obsidian Grain', hex: '#201F1E', image: 'assets/images/case-leather-obsidian.jpg', angles: FINISH_ANGLES['leather-obsidian'] }
      ]
    },
    {
      id: 'optic-clear',
      sku: 'MC-CL-001',
      name: 'Optic Clear',
      material: 'clear',
      materialLabel: 'UV-Stabilized Polycarbonate',
      editionTag: '2-Year Anti-Yellow',
      price: 54,
      rating: 4.8,
      reviewCount: 289,
      badge: 'Anti-Yellow',
      shortDesc: 'Crystal-clear Bayer polycarbonate formulated to resist yellowing, paired with cushioned shock corners.',
      longDesc: 'Shows off your iPhone’s original finish without clouding or turning amber. Combines a 3H scratch-resistant hard exterior with impact-absorbing corner channels and a flush N52 MagSafe ring.',
      highlights: [
        'UV-stabilized Bayer polycarbonate backed for 2 years',
        '3H scratch-resistant hard coat and air-pocket corners',
        'Flush N52 MagSafe ring in crystal or frosted smoke'
      ],
      specs: {
        thickness: '1.80 mm',
        thicknessMm: 1.8,
        dropRating: '2.5 m',
        dropM: 2.5,
        weight: '29 g',
        magsafe: 'N52 Array (1,310 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16'],
      defaultDisplayModel: 'iphone-16',
      finishes: [
        { name: 'Crystal Clear', hex: '#E8EAEB', image: 'assets/images/case-clear-crystal.jpg', angles: FINISH_ANGLES['clear-crystal'] },
        { name: 'Frosted Smoke', hex: '#696C70', image: 'assets/images/case-clear-frosted.jpg', angles: FINISH_ANGLES['clear-frosted'] }
      ]
    },
    {
      id: 'terra-rugged',
      sku: 'MC-RG-GRP',
      name: 'Terra Rugged',
      material: 'rugged',
      materialLabel: 'Dual-Layer Impact Frame',
      editionTag: '3.6 m Drop Protection',
      price: 64,
      rating: 4.9,
      reviewCount: 314,
      badge: '3.6 m Drop',
      shortDesc: 'Dual-layer concrete drop protection with diamond-knurled grip rails and a high-contrast action button.',
      longDesc: 'Built for hard concrete drops without bulky rubber corners. A rigid matte polycarbonate shell bonds directly to a shock-absorbing bumper with diamond-knurled side grips and a raised camera guard.',
      highlights: [
        'Tested to 3.6 m across 26 concrete drop orientations',
        'Micro-knurled grip rails for steady one-handed hold',
        'Strongest 1,340 g N52 MagSafe hold in the lineup'
      ],
      specs: {
        thickness: '2.75 mm',
        thicknessMm: 2.75,
        dropRating: '3.6 m',
        dropM: 3.6,
        weight: '41 g',
        magsafe: 'N52 Array (1,340 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16'],
      defaultDisplayModel: 'iphone-16-pro',
      finishes: [
        { name: 'Graphite / Sienna', hex: '#2D2E30', image: 'assets/images/case-rugged-graphite.jpg', angles: FINISH_ANGLES['rugged-graphite'] },
        { name: 'Mineral Sage', hex: '#5D6A59', image: 'assets/images/case-rugged-sage.jpg', angles: FINISH_ANGLES['rugged-sage'] }
      ]
    }
  ];

  const REVIEWS = [
    {
      id: 'rev-1',
      author: 'Hannah Lindqvist',
      location: 'Seattle, WA',
      rating: 5,
      date: 'Nov 2026',
      product: 'Atelier Leather',
      device: 'iPhone 16 Pro',
      title: 'The aluminum buttons feel tighter than Apple’s own cases',
      body: 'Five months in and the terracotta hide has darkened along the edges into a warm chestnut patina. Zero rattle on the volume rocker, and my MagSafe car mount holds steady over cobblestone streets.'
    },
    {
      id: 'rev-2',
      author: 'Kenji Takahashi',
      location: 'San Francisco, CA',
      rating: 5,
      date: 'Dec 2026',
      product: 'Minimal Ø Aramid',
      device: 'iPhone 16 Pro Max',
      title: 'Finally a thin case that still protects the camera plateau',
      body: 'Most aramid shells leave the lenses exposed or feel slippery. The anodized bezel sits 0.9 mm above the sapphire glass and the 600D weave has just enough dry friction for one-handed use.'
    },
    {
      id: 'rev-3',
      author: 'Claire Beauregard',
      location: 'Chicago, IL',
      rating: 5,
      date: 'Sep 2026',
      product: 'Optic Clear',
      device: 'iPhone 16 Pro',
      title: 'Still crystal clear after a summer of direct sun',
      body: 'Usually clear cases turn murky amber by month three. Four months later the sides match the backplate cleanly, and the magnet pull is noticeably stronger than my previous clear shell.'
    }
  ];

  return {
    MODELS: MODELS,
    PRODUCTS: PRODUCTS,
    REVIEWS: REVIEWS,
    FREE_SHIPPING_THRESHOLD: 65,
    PROMO_CODES: {
      MYCASE10: { percent: 10, label: '10% welcome discount' }
    }
  };
})();
