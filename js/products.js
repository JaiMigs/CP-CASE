/* ==========================================================================
   MyCase Catalog, Multi-Angle Studio Views, Collections, and Reviews Data
   ========================================================================== */

window.MYCASE_DATA = (function () {
  const MODELS = [
    { id: 'iphone-16-pro-max', label: 'iPhone 16 Pro Max', family: 'iphone-16' },
    { id: 'iphone-16-pro', label: 'iPhone 16 Pro', family: 'iphone-16' },
    { id: 'iphone-16', label: 'iPhone 16', family: 'iphone-16' },
    { id: 'galaxy-s25-ultra', label: 'Galaxy S25 Ultra', family: 'galaxy-s25' },
    { id: 'pixel-9-pro', label: 'Pixel 9 Pro', family: 'pixel-9' }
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
    ],
    'silicone-sand': [
      { id: 'back', label: 'Back 3/4 View', image: 'assets/images/case-silicone-sand.jpg', origin: '50% 50%', scale: 1 },
      { id: 'buttons', label: 'Side Rail & Buttons', image: 'assets/images/case-silicone-sand.jpg', origin: '68% 39%', scale: 2.2 },
      { id: 'bezel', label: 'Tonal Camera Lip', image: 'assets/images/case-silicone-sand.jpg', origin: '41% 25%', scale: 2.15 },
      { id: 'contour', label: 'Lower Chamfer & Finish', image: 'assets/images/case-silicone-sand.jpg', origin: '48% 81%', scale: 2.05 }
    ]
  };

  const COLLECTIONS = [
    {
      id: 'minimal',
      name: 'Minimal & Aramid',
      tagline: 'Featherweight 600D fiber and soft-touch liquid silicone engineered to disappear in a front pocket.',
      spec: '1.35 mm - 1.7 mm',
      image: 'assets/images/case-aramid-obsidian.jpg',
      alt: 'Matte black woven aramid fiber phone case angled on pale stone'
    },
    {
      id: 'leather',
      name: 'Full-Grain Leather',
      tagline: 'Vegetable-tanned European hide wrapped over a polycarbonate core with machined aluminum buttons.',
      spec: 'Ages with patina',
      image: 'assets/images/case-leather-saddle.jpg',
      alt: 'Warm terracotta saddle leather phone case with dark metal camera bezel'
    },
    {
      id: 'clear',
      name: 'Optic Clear',
      tagline: 'UV-stabilized optical polycarbonate formulated to resist yellowing, paired with flush N52 magnets.',
      spec: '2-yr anti-yellow',
      image: 'assets/images/case-clear-crystal.jpg',
      alt: 'Crystal clear polycarbonate phone case with white magnetic ring'
    },
    {
      id: 'rugged',
      name: 'Terra Rugged',
      tagline: 'Dual-durometer shock absorption and micro-knurled grip rails tested to 3.6 m onto brushed concrete.',
      spec: '3.6 m drop rated',
      image: 'assets/images/case-rugged-graphite.jpg',
      alt: 'Matte graphite rugged phone case with knurled side rails and sienna action button'
    }
  ];

  const PRODUCTS = [
    {
      id: 'meridian-aramid',
      sku: 'MC-AR-600',
      name: 'Meridian Aramid 600D',
      collection: 'minimal',
      collectionLabel: 'Minimal & Aramid',
      price: 68,
      rating: 4.9,
      reviewCount: 418,
      bestSeller: true,
      badge: 'Best Seller',
      shortDesc: 'Aerospace-grade 600D woven aramid fiber with an anodized aluminum camera bezel.',
      longDesc: 'Molded from genuine 600D aramid fiber at just 1.35 mm thick and 22 grams. A micro-matte coating resists fingerprints while preserving the crisp woven grip of raw composite.',
      specs: {
        thickness: '1.35 mm',
        dropRating: '2.0 m',
        weight: '22 g',
        magsafe: 'N52 Array (1,280 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16', 'galaxy-s25-ultra', 'pixel-9-pro'],
      defaultDisplayModel: 'iphone-16-pro',
      finishes: [
        { name: 'Obsidian Weave', hex: '#1E1E1D', image: 'assets/images/case-aramid-obsidian.jpg', angles: FINISH_ANGLES['aramid-obsidian'] },
        { name: 'Sandstone Matte', hex: '#D3C9BC', image: 'assets/images/case-silicone-sand.jpg', angles: FINISH_ANGLES['silicone-sand'] }
      ]
    },
    {
      id: 'atelier-saddle',
      sku: 'MC-LT-SDL',
      name: 'Atelier Leather Saddle',
      collection: 'leather',
      collectionLabel: 'Full-Grain Leather',
      price: 74,
      rating: 4.9,
      reviewCount: 362,
      bestSeller: true,
      badge: 'Best Seller',
      shortDesc: 'Vegetable-tanned full-grain terracotta leather with CNC-milled black aluminum buttons.',
      longDesc: 'Wrapped edge-to-edge in aniline-dyed European calfskin that deepens into a warm burnished amber over months of handling. Lined inside with Japanese microfiber to protect brushed titanium frames.',
      specs: {
        thickness: '2.10 mm',
        dropRating: '2.4 m',
        weight: '34 g',
        magsafe: 'N52 Array (1,220 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16', 'galaxy-s25-ultra'],
      defaultDisplayModel: 'iphone-16-pro-max',
      finishes: [
        { name: 'Saddle Terracotta', hex: '#9E4B28', image: 'assets/images/case-leather-saddle.jpg', angles: FINISH_ANGLES['leather-saddle'] },
        { name: 'Obsidian Grain', hex: '#201F1E', image: 'assets/images/case-leather-obsidian.jpg', angles: FINISH_ANGLES['leather-obsidian'] }
      ]
    },
    {
      id: 'optic-clear',
      sku: 'MC-CL-001',
      name: 'Optic Clear MagSafe',
      collection: 'clear',
      collectionLabel: 'Optic Clear',
      price: 54,
      rating: 4.8,
      reviewCount: 289,
      bestSeller: true,
      badge: 'Anti-Yellow',
      shortDesc: 'Optical-grade Bayer polycarbonate engineered with UV blockers and air-pocket corners.',
      longDesc: 'Built to show the original finish of your device without turning amber. Hard-coated 3H scratch-resistant exterior paired with impact-damping corner channels and a flush white magnetic ring.',
      specs: {
        thickness: '1.80 mm',
        dropRating: '2.5 m',
        weight: '29 g',
        magsafe: 'N52 Array (1,310 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16', 'galaxy-s25-ultra', 'pixel-9-pro'],
      defaultDisplayModel: 'pixel-9-pro',
      finishes: [
        { name: 'Crystal Clear', hex: '#E8EAEB', image: 'assets/images/case-clear-crystal.jpg', angles: FINISH_ANGLES['clear-crystal'] },
        { name: 'Frosted Smoke', hex: '#696C70', image: 'assets/images/case-clear-frosted.jpg', angles: FINISH_ANGLES['clear-frosted'] }
      ]
    },
    {
      id: 'terra-knurled',
      sku: 'MC-RG-GRP',
      name: 'Terra Rugged Knurled',
      collection: 'rugged',
      collectionLabel: 'Terra Rugged',
      price: 64,
      rating: 4.9,
      reviewCount: 314,
      bestSeller: true,
      badge: '3.6 m Drop',
      shortDesc: 'Dual-layer impact frame with micro-knurled grip rails and a contrasting sienna action button.',
      longDesc: 'Engineered for concrete drops without bulky rubber corners. A rigid matte polycarbonate shell bonds directly to a shock-absorbing TPU perimeter with tactile diamond-knurled side grips.',
      specs: {
        thickness: '2.75 mm',
        dropRating: '3.6 m',
        weight: '41 g',
        magsafe: 'N52 Array (1,340 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16', 'galaxy-s25-ultra', 'pixel-9-pro'],
      defaultDisplayModel: 'galaxy-s25-ultra',
      finishes: [
        { name: 'Graphite / Sienna', hex: '#2D2E30', image: 'assets/images/case-rugged-graphite.jpg', angles: FINISH_ANGLES['rugged-graphite'] },
        { name: 'Mineral Sage', hex: '#5D6A59', image: 'assets/images/case-rugged-sage.jpg', angles: FINISH_ANGLES['rugged-sage'] }
      ]
    },
    {
      id: 'atelier-obsidian',
      sku: 'MC-LT-OBS',
      name: 'Atelier Leather Obsidian',
      collection: 'leather',
      collectionLabel: 'Full-Grain Leather',
      price: 74,
      rating: 4.8,
      reviewCount: 196,
      bestSeller: false,
      badge: null,
      shortDesc: 'Deep drum-dyed black full-grain leather paired with brushed gunmetal hardware.',
      longDesc: 'Tactile, understated, and built for daily carry. Features chamfered aluminum button covers with zero mush, a 1.1 mm raised screen lip, and precision bottom speaker cutouts.',
      specs: {
        thickness: '2.10 mm',
        dropRating: '2.4 m',
        weight: '34 g',
        magsafe: 'N52 Array (1,220 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16', 'galaxy-s25-ultra'],
      defaultDisplayModel: 'galaxy-s25-ultra',
      finishes: [
        { name: 'Obsidian Grain', hex: '#201F1E', image: 'assets/images/case-leather-obsidian.jpg', angles: FINISH_ANGLES['leather-obsidian'] },
        { name: 'Saddle Terracotta', hex: '#9E4B28', image: 'assets/images/case-leather-saddle.jpg', angles: FINISH_ANGLES['leather-saddle'] }
      ]
    },
    {
      id: 'softform-sandstone',
      sku: 'MC-MN-SND',
      name: 'Softform Silicone Minimal',
      collection: 'minimal',
      collectionLabel: 'Minimal & Aramid',
      price: 48,
      rating: 4.7,
      reviewCount: 245,
      bestSeller: false,
      badge: null,
      shortDesc: 'Dust-repellent liquid silicone finished in warm matte sandstone with microfiber lining.',
      longDesc: 'Cured with a dry-touch anti-static treatment so pocket lint wipes away effortlessly. Full-wrap bottom edge, quiet tonal camera lip, and responsive molded buttons.',
      specs: {
        thickness: '1.70 mm',
        dropRating: '2.0 m',
        weight: '28 g',
        magsafe: 'N52 Array (1,190 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16', 'pixel-9-pro'],
      defaultDisplayModel: 'iphone-16',
      finishes: [
        { name: 'Warm Sandstone', hex: '#D3C9BC', image: 'assets/images/case-silicone-sand.jpg', angles: FINISH_ANGLES['silicone-sand'] },
        { name: 'Obsidian Weave', hex: '#1E1E1D', image: 'assets/images/case-aramid-obsidian.jpg', angles: FINISH_ANGLES['aramid-obsidian'] }
      ]
    },
    {
      id: 'optic-smoke',
      sku: 'MC-CL-SMK',
      name: 'Optic Frosted Smoke',
      collection: 'clear',
      collectionLabel: 'Optic Clear',
      price: 56,
      rating: 4.8,
      reviewCount: 173,
      bestSeller: false,
      badge: null,
      shortDesc: 'Etched matte translucent smoke backplate that diffuses glare and hides smudges.',
      longDesc: 'A subtle architectural veil over your device. Acid-etched matte polycarbonate gives a dry ceramic feel in hand while exposing a tonal dark graphite magnetic array underneath.',
      specs: {
        thickness: '1.85 mm',
        dropRating: '2.5 m',
        weight: '30 g',
        magsafe: 'N52 Array (1,290 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'iphone-16', 'galaxy-s25-ultra', 'pixel-9-pro'],
      defaultDisplayModel: 'pixel-9-pro',
      finishes: [
        { name: 'Frosted Smoke', hex: '#696C70', image: 'assets/images/case-clear-frosted.jpg', angles: FINISH_ANGLES['clear-frosted'] },
        { name: 'Crystal Clear', hex: '#E8EAEB', image: 'assets/images/case-clear-crystal.jpg', angles: FINISH_ANGLES['clear-crystal'] }
      ]
    },
    {
      id: 'terra-field-sage',
      sku: 'MC-RG-SAG',
      name: 'Terra Rugged Field',
      collection: 'rugged',
      collectionLabel: 'Terra Rugged',
      price: 64,
      rating: 4.9,
      reviewCount: 158,
      bestSeller: false,
      badge: null,
      shortDesc: 'Muted mineral sage rugged chassis with reinforced corner chambers and lanyard anchor.',
      longDesc: 'Same 3.6 m concrete drop architecture as our Graphite edition, finished in low-gloss mineral sage with recessed back geometry that keeps your camera lenses clear of flat surfaces.',
      specs: {
        thickness: '2.75 mm',
        dropRating: '3.6 m',
        weight: '41 g',
        magsafe: 'N52 Array (1,340 g)'
      },
      models: ['iphone-16-pro-max', 'iphone-16-pro', 'galaxy-s25-ultra', 'pixel-9-pro'],
      defaultDisplayModel: 'iphone-16-pro',
      finishes: [
        { name: 'Mineral Sage', hex: '#5D6A59', image: 'assets/images/case-rugged-sage.jpg', angles: FINISH_ANGLES['rugged-sage'] },
        { name: 'Graphite / Sienna', hex: '#2D2E30', image: 'assets/images/case-rugged-graphite.jpg', angles: FINISH_ANGLES['rugged-graphite'] }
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
      product: 'Atelier Leather Saddle',
      device: 'iPhone 16 Pro',
      title: 'The aluminum buttons feel tighter than Apple’s own cases',
      body: 'Five months in and the terracotta hide has darkened along the edges into a warm chestnut patina. Zero rattle on the volume rocker, and my MagSafe car mount holds steady over cobblestone streets.'
    },
    {
      id: 'rev-2',
      author: 'Marcus Delgado',
      location: 'Austin, TX',
      rating: 5,
      date: 'Oct 2026',
      product: 'Terra Rugged Knurled',
      device: 'Galaxy S25 Ultra',
      title: 'Survived a chest-height drop onto warehouse concrete',
      body: 'Dropped my phone getting out of a van last week. The lower-right chamfer took a small scuff, the screen and titanium rails came out untouched. Slim enough that it never catches on my jeans pocket.'
    },
    {
      id: 'rev-3',
      author: 'Kenji Takahashi',
      location: 'San Francisco, CA',
      rating: 5,
      date: 'Dec 2026',
      product: 'Meridian Aramid 600D',
      device: 'iPhone 16 Pro Max',
      title: 'Finally a thin case that still protects the camera plateau',
      body: 'Most aramid shells leave the lenses exposed or feel slippery. The anodized bezel sits 0.9 mm above the sapphire glass and the 600D weave has just enough dry friction for one-handed use.'
    },
    {
      id: 'rev-4',
      author: 'Claire Beauregard',
      location: 'Chicago, IL',
      rating: 5,
      date: 'Sep 2026',
      product: 'Optic Clear MagSafe',
      device: 'iPhone 16 Pro',
      title: 'Still crystal clear after a summer of direct sun',
      body: 'Usually clear cases turn murky amber by month three. Four months later the sides match the backplate cleanly, and the magnet pull is noticeably stronger than my previous clear shell.'
    }
  ];

  return {
    MODELS: MODELS,
    COLLECTIONS: COLLECTIONS,
    PRODUCTS: PRODUCTS,
    REVIEWS: REVIEWS,
    FREE_SHIPPING_THRESHOLD: 65,
    PROMO_CODES: {
      MYCASE10: { percent: 10, label: '10% welcome discount' }
    }
  };
})();
