export type ProjectStyle =
  | "Modern Luxury"
  | "Minimalist"
  | "Contemporary Indian"
  | "Warm Contemporary";

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  image: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  style: ProjectStyle;
  location: string;
  areaSqFt: string;
  duration: string;
  year: string;
  image: string;
  description: string;
  architecturalNote: string;
  materialsUsed: string[];
  isDemo: true;
}

export type MaterialCategoryId =
  | "wood"
  | "marble"
  | "tiles"
  | "fabric"
  | "wall";

export interface MaterialSwatch {
  id: string;
  name: string;
  code: string;
  origin: string;
  finish: string;
  application: string;
  description: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  textureKind: "wood" | "marble" | "tile" | "fabric" | "paint";
}

export interface MaterialCategory {
  id: MaterialCategoryId;
  label: string;
  eyebrow: string;
  summary: string;
  swatches: MaterialSwatch[];
}

export interface ProcessStep {
  step: string;
  phase: string;
  title: string;
  duration: string;
  description: string;
  deliverables: string[];
}

export interface TestimonialItem {
  id: string;
  quote: string;
  clientName: string;
  projectTitle: string;
  location: string;
  style: string;
  isDemo: true;
}

export interface StudioPillar {
  metric: string;
  label: string;
  note: string;
}

export const BRAND = {
  name: "FRESHBEES INTERIOR",
  tagline: "Crafting Spaces. Creating Experiences.",
  email: "studio@freshbeesinterior.com",
  phone: "+91 98450 24819",
  whatsappNumber:
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919845024819",
  address: "Level 4, Atelier Building, Indiranagar 100 Feet Road, Bengaluru 560038",
  hours: "Mon – Sat · 10:00 AM to 7:00 PM (By Appointment)",
  isSampleContact: true,
};

export const STUDIO_PILLARS: StudioPillar[] = [
  {
    metric: "140+",
    label: "Bespoke Residences Conceptualized",
    note: "Sample Studio Benchmark",
  },
  {
    metric: "12 Yrs",
    label: "Architectural & Turnkey Craft",
    note: "Sample Practice Metric",
  },
  {
    metric: "100%",
    label: "Tailored Material Curation",
    note: "Zero Catalogue Templates",
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: "living-room-design",
    number: "01",
    title: "Living Room Design",
    subtitle: "Architectural Social Volumes",
    description:
      "Proportioned conversation lounges balancing daylight, acoustic warmth, bespoke joinery, and sculptural seating silhouettes.",
    highlights: ["Spatial Zoning", "Bespoke Feature Walls", "Layered Lighting"],
    image: "/images/service-living.jpg",
  },
  {
    id: "bedroom-interiors",
    number: "02",
    title: "Bedroom Interiors",
    subtitle: "Restorative Private Suites",
    description:
      "Quiet tactile sanctuaries crafted with upholstered headboards, fluted timber panelling, soft indirect illumination, and serene textiles.",
    highlights: ["Acoustic Panelling", "Dimmer Scenes", "Integrated Storage"],
    image: "/images/service-bedroom.jpg",
  },
  {
    id: "modular-kitchens",
    number: "03",
    title: "Modular Kitchens",
    subtitle: "Precision Culinary Architecture",
    description:
      "Ergonomic island and galley kitchens engineered with European hardware, honed stone islands, and concealed appliance garages.",
    highlights: ["Anti-Fingerprint Mattes", "Quartz & Marble Tops", "Soft-Close Mechanics"],
    image: "/images/service-kitchen.jpg",
  },
  {
    id: "custom-wardrobes",
    number: "04",
    title: "Custom Wardrobes",
    subtitle: "Tailored Dressing Rooms",
    description:
      "Walk-in and floor-to-ceiling wardrobes featuring fluted smoked glass, warm sensor-lit interiors, and velvet-lined organizers.",
    highlights: ["Fluted Glass Shutters", "Sensor LED Channels", "Bespoke Inserts"],
    image: "/images/service-wardrobe.jpg",
  },
  {
    id: "tv-units",
    number: "05",
    title: "TV Units",
    subtitle: "Sculptural Media Walls",
    description:
      "Floating timber credenzas paired with bookmatched travertine or stone slabs and completely concealed cable management.",
    highlights: ["Concealed Wiring", "Backlit Stone", "Floating Credenzas"],
    image: "/images/service-tv-unit.jpg",
  },
  {
    id: "false-ceilings",
    number: "06",
    title: "False Ceilings",
    subtitle: "Illuminated Overhead Geometry",
    description:
      "Seamless recessed gypsum coves, shadow-gap perimeter profiles, and architectural magnetic tracks that shape mood after dusk.",
    highlights: ["Shadow-Gap Profiles", "Cove Illumination", "Acoustic Integration"],
    image: "/images/service-ceiling.jpg",
  },
  {
    id: "painting",
    number: "07",
    title: "Painting",
    subtitle: "Mineral & Artisanal Finishes",
    description:
      "Breathable limewash plasters, velvety low-VOC matte emulsions, and hand-troweled textures that catch natural daylight softly.",
    highlights: ["Limewash Textures", "Low-VOC Mattes", "Wainscoting Detail"],
    image: "/images/service-painting.jpg",
  },
  {
    id: "custom-furniture",
    number: "08",
    title: "Custom Furniture",
    subtitle: "Heirloom Studio Pieces",
    description:
      "One-of-one solid walnut dining tables, travertine plinths, and bouclé armchairs fabricated specifically for your room proportions.",
    highlights: ["Kiln-Dried Walnut", "Natural Stone Tops", "Hand-Tailored Upholstery"],
    image: "/images/service-furniture.jpg",
  },
];

export const FEATURED_PROJECTS: ProjectItem[] = [
  {
    id: "aurum-sky-residence",
    title: "The Aurum Sky Residence",
    category: "Penthouse Turnkey",
    style: "Modern Luxury",
    location: "Lavelle Road, Bengaluru",
    areaSqFt: "4,200 sq.ft.",
    duration: "22 Weeks",
    year: "2026",
    image: "/images/project-modern-luxury.jpg",
    description:
      "A light-filled penthouse defined by bookmatched travertine walls, smoked walnut panelling, and warm brushed brass detailing.",
    architecturalNote:
      "Sample concept portfolio project demonstrating Freshbees Interior's luxury penthouse detailing, bespoke stone cladding, and layered lighting.",
    materialsUsed: ["Noce Walnut Veneer", "Roman Travertine", "Brushed Champagne Brass", "Ivory Bouclé"],
    isDemo: true,
  },
  {
    id: "stillness-at-sadashivanagar",
    title: "House of Quiet Light",
    category: "Apartment Transformation",
    style: "Minimalist",
    location: "Sadashivanagar, Bengaluru",
    areaSqFt: "2,650 sq.ft.",
    duration: "16 Weeks",
    year: "2026",
    image: "/images/project-minimalist.jpg",
    description:
      "Restrained architectural planes in chalk limewash, pale ash timber, and low-slung linen seating celebrating open floor space.",
    architecturalNote:
      "Sample concept portfolio project showcasing minimalist spatial discipline, shadow-gap joinery, and calm negative space.",
    materialsUsed: ["Chalk Limewash", "Bleached Ash Timber", "Belgian Linen", "Honed Limestone"],
    isDemo: true,
  },
  {
    id: "verandah-pavilion",
    title: "The Verandah Pavilion",
    category: "Villa Residence",
    style: "Contemporary Indian",
    location: "Jubilee Hills, Hyderabad",
    areaSqFt: "5,100 sq.ft.",
    duration: "26 Weeks",
    year: "2025",
    image: "/images/project-contemporary-indian.jpg",
    description:
      "Hand-crafted teak fluted screens, brass inlay thresholds, woven cane lounge chairs, and artisanal terracotta ceramics bathed in tropical sun.",
    architecturalNote:
      "Sample concept portfolio project blending heritage Indian craft sensibilities with crisp contemporary architectural proportions.",
    materialsUsed: ["Burma Teak Fluting", "Hand-Burnished Brass", "Woven Cane", "Raw Terracotta"],
    isDemo: true,
  },
  {
    id: "sienna-courtyard-home",
    title: "Sienna Courtyard Lounge",
    category: "Duplex Residence",
    style: "Warm Contemporary",
    location: "Bandra West, Mumbai",
    areaSqFt: "3,400 sq.ft.",
    duration: "18 Weeks",
    year: "2026",
    image: "/images/project-warm-contemporary.jpg",
    description:
      "Curved organic seating, warm walnut media cabinetry, and indirect perimeter cove illumination designed for effortless evening entertaining.",
    architecturalNote:
      "Sample concept portfolio project illustrating warm contemporary materiality, curved upholstery, and residential warmth.",
    materialsUsed: ["Roasted Walnut", "Vein-Cut Travertine", "Oatmeal Bouclé", "Warm Mineral Plaster"],
    isDemo: true,
  },
];

export const MATERIAL_CATEGORIES: MaterialCategory[] = [
  {
    id: "wood",
    label: "Wood Finishes",
    eyebrow: "01 / Timber & Veneers",
    summary:
      "Quarter-sawn architectural veneers and solid hardwoods finished in open-pore dead-matte oils to preserve natural grain.",
    swatches: [
      {
        id: "walnut-noce",
        name: "European Smoked Walnut",
        code: "FB-WD-01",
        origin: "Northern Italy",
        finish: "Open-Pore Matte Oil (5% Sheen)",
        application: "Feature panelling, TV consoles & wardrobe shutters",
        description:
          "Deep espresso-chocolate heartwood with linear cathedral grain that anchors bright ivory walls.",
        primaryHex: "#5A3B28",
        secondaryHex: "#3E2618",
        accentHex: "#876048",
        textureKind: "wood",
      },
      {
        id: "teak-warm",
        name: "Fluted Burma Teak",
        code: "FB-WD-02",
        origin: "Seasoned Architectural Grade",
        finish: "Hand-Rubbed Beeswax Satin",
        application: "Partition screens, ceiling battens & foyer portals",
        description:
          "Golden honey undertones with rich natural silica oils, sculpted into fine 18mm vertical flutes.",
        primaryHex: "#8B5E3C",
        secondaryHex: "#654025",
        accentHex: "#B5855A",
        textureKind: "wood",
      },
      {
        id: "white-oak",
        name: "Rift-Cut Pale White Oak",
        code: "FB-WD-03",
        origin: "Central Europe",
        finish: "Raw Timber Zero-Gloss Lacquer",
        application: "Herringbone flooring, study desks & dining tables",
        description:
          "Clean, tight parallel grain in warm sand tones that brings calm Nordic lightness to compact rooms.",
        primaryHex: "#BFA688",
        secondaryHex: "#9C8263",
        accentHex: "#D8C5AC",
        textureKind: "wood",
      },
    ],
  },
  {
    id: "marble",
    label: "Marble & Stone",
    eyebrow: "02 / Natural Stones",
    summary:
      "Hand-selected quarry slabs honed for velvety tactile reflection rather than harsh mirror glare.",
    swatches: [
      {
        id: "roman-travertine",
        name: "Vein-Cut Roman Travertine",
        code: "FB-ST-01",
        origin: "Tivoli, Italy",
        finish: "Resin-Filled Matte Honed",
        application: "Coffee tables, fireplace plinths & feature walls",
        description:
          "Sedimentary linear strata in warm alabaster, oatmeal, and biscuit tones with quiet organic porosity.",
        primaryHex: "#DDD2C0",
        secondaryHex: "#BCAE96",
        accentHex: "#EFE9DE",
        textureKind: "marble",
      },
      {
        id: "statuario-warm",
        name: "Calacatta Viola Cream",
        code: "FB-ST-02",
        origin: "Carrara Quarries",
        finish: "Leathered Silk Honed",
        application: "Kitchen waterfall islands & powder room vanities",
        description:
          "Warm milky ground traversed by expressive bronze-burgundy and taupe mineral veining.",
        primaryHex: "#EFECE6",
        secondaryHex: "#8B6F66",
        accentHex: "#CBB8A9",
        textureKind: "marble",
      },
      {
        id: "pietra-grey",
        name: "Honed Pietra Charcoal",
        code: "FB-ST-03",
        origin: "Iran / Imported Slab",
        finish: "Micro-Bushhammered Matte",
        application: "Bath suites, thresholds & monolithic hearths",
        description:
          "Architectural charcoal-slate stone punctuated by razor-thin ivory calcite veins.",
        primaryHex: "#3A3834",
        secondaryHex: "#24231F",
        accentHex: "#D6CFC3",
        textureKind: "marble",
      },
    ],
  },
  {
    id: "tiles",
    label: "Tiles & Surfaces",
    eyebrow: "03 / Porcelain & Terrazzo",
    summary:
      "Large-format rectified porcelain and artisanal mineral terrazzo engineered for seamless joints.",
    swatches: [
      {
        id: "micro-terrazzo",
        name: "Venetian Bone Terrazzo",
        code: "FB-TL-01",
        origin: "Artisanal Aggregate",
        finish: "Silky Honed R10 Slip-Rated",
        application: "Foyers, balconies & high-traffic kitchen floors",
        description:
          "Warm bone cement matrix inlaid with fine Botticino, sienna, and smoked marble chips.",
        primaryHex: "#E6DFD3",
        secondaryHex: "#9C7B63",
        accentHex: "#B69A69",
        textureKind: "tile",
      },
      {
        id: "limestone-slab",
        name: "Sandstone Rectified Slab",
        code: "FB-TL-02",
        origin: "Spanish Porcelain",
        finish: "Soft Structured Matte (1200×2400mm)",
        application: "Continuous open-plan living & dining floors",
        description:
          "Minimalist desert-sand porcelain offering stone warmth with effortless stain resistance.",
        primaryHex: "#D2C8B8",
        secondaryHex: "#B8AC99",
        accentHex: "#EAE4D8",
        textureKind: "tile",
      },
      {
        id: "fluted-ceramic",
        name: "Kiln-Glazed Olive Ceramic",
        code: "FB-TL-03",
        origin: "Handcrafted Kiln Series",
        finish: "Satin Craquelure Glaze",
        application: "Kitchen backsplashes & vanity feature niches",
        description:
          "Subtle tonal variation in muted mineral bronze-olive that pairs beautifully with walnut.",
        primaryHex: "#6A6856",
        secondaryHex: "#4E4D3E",
        accentHex: "#9A9782",
        textureKind: "tile",
      },
    ],
  },
  {
    id: "fabric",
    label: "Fabrics & Textiles",
    eyebrow: "04 / Tactile Upholstery",
    summary:
      "Natural-fiber bouclés, Belgian linens, and performance velvets selected for drape, rub-count durability, and touch.",
    swatches: [
      {
        id: "ivory-boucle",
        name: "Alpine Wool Bouclé",
        code: "FB-FB-01",
        origin: "Belgium Loom",
        finish: "50,000 Martindale Rubs · Stain Guard",
        application: "Curved modular sofas & sculptural accent chairs",
        description:
          "Looped tactile yarn in warm unbleached ivory that diffuses room light softly.",
        primaryHex: "#EFEAE0",
        secondaryHex: "#D7CFC0",
        accentHex: "#FAF8F4",
        textureKind: "fabric",
      },
      {
        id: "sheer-linen",
        name: "Oatmeal Belgian Sheer Linen",
        code: "FB-FB-02",
        origin: "Flanders Flax",
        finish: "Wide-Width Drapery Weave",
        application: "Floor-to-ceiling ripple-fold curtains",
        description:
          "Airy slubbed weave that transforms harsh midday glare into soft gallery daylight.",
        primaryHex: "#DFD7C8",
        secondaryHex: "#C2B7A4",
        accentHex: "#F4F0E8",
        textureKind: "fabric",
      },
      {
        id: "cognac-velvet",
        name: "Saddle Mohair Velvet",
        code: "FB-FB-03",
        origin: "Italian Mill",
        finish: "Short Dense Pile · Matte Lustre",
        application: "Master headboards, dining benches & cushions",
        description:
          "Rich roasted chestnut-gold pile that deepens in tone depending on viewing angle.",
        primaryHex: "#7C563E",
        secondaryHex: "#5B3D2B",
        accentHex: "#A67E5D",
        textureKind: "fabric",
      },
    ],
  },
  {
    id: "wall",
    label: "Wall Colours",
    eyebrow: "05 / Architectural Pigments",
    summary:
      "Curated mineral limewashes and matte architectural emulsions formulated to shift gracefully from morning sun to warm evening LEDs.",
    swatches: [
      {
        id: "warm-ivory-lime",
        name: "Freshbees Warm Ivory",
        code: "FB-WL-01",
        origin: "Mineral Limewash",
        finish: "Dead-Flat Chalky Cloud Movement",
        application: "Living spaces, galleries & double-height foyers",
        description:
          "Our signature warm ivory ground (#F4F0E8) with soft limestone depth and zero cold blue cast.",
        primaryHex: "#F4F0E8",
        secondaryHex: "#E5DDD0",
        accentHex: "#FFFFFF",
        textureKind: "paint",
      },
      {
        id: "travertine-putty",
        name: "Warm Putty Plaster",
        code: "FB-WL-02",
        origin: "Tadelakt Micro-Plaster",
        finish: "Hand-Troweled Suede Matte",
        application: "Master suites, dining rooms & hallway niches",
        description:
          "A cocooning almond-taupe tone that harmonizes with smoked oak and brushed brass hardware.",
        primaryHex: "#D8CFC0",
        secondaryHex: "#C1B6A4",
        accentHex: "#EAE3D7",
        textureKind: "paint",
      },
      {
        id: "espresso-charcoal",
        name: "Architectural Charcoal",
        code: "FB-WL-03",
        origin: "Ultra-Matte Velvet Emulsion",
        finish: "2% Light Reflectance Value",
        application: "Media dens, study libraries & powder rooms",
        description:
          "Deep warm charcoal (#24231F) free of harsh black flatness, making art and brass glow.",
        primaryHex: "#24231F",
        secondaryHex: "#181714",
        accentHex: "#4A473F",
        textureKind: "paint",
      },
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    phase: "Weeks 01–02",
    title: "Discovery & Architectural Audit",
    duration: "2 Weeks",
    description:
      "We study how you live, host, and unwind alongside precise laser measurements, natural light paths, and structural constraints.",
    deliverables: ["Site Laser Survey", "Lifestyle Brief", "Preliminary Space Plan"],
  },
  {
    step: "02",
    phase: "Weeks 03–05",
    title: "Concept, Mood & 3D Visualization",
    duration: "3 Weeks",
    description:
      "Spatial massing, custom joinery elevations, and photorealistic 3D views allow you to experience every sightline before fabrication begins.",
    deliverables: ["3D Interior Walkthrough", "Lighting Layout", "Elevation Drawings"],
  },
  {
    step: "03",
    phase: "Weeks 06–07",
    title: "Material Curation & BOQ Sign-Off",
    duration: "2 Weeks",
    description:
      "Hands-on material board sessions in our studio comparing veneers, stone slabs, hardware, and textiles against transparent itemised budgets.",
    deliverables: ["Physical Material Box", "Itemised BOQ", "Execution Schedule"],
  },
  {
    step: "04",
    phase: "Weeks 08–18",
    title: "Precision Execution & Site Craft",
    duration: "10–14 Weeks",
    description:
      "Factory-finished modular joinery meets disciplined on-site civil, MEP, ceiling, and artisanal stone craft under weekly architect supervision.",
    deliverables: ["Factory Joinery", "Quality Checkpoints", "Weekly Visual Logs"],
  },
  {
    step: "05",
    phase: "Final Week",
    title: "Art Styling & Key Handover",
    duration: "1 Week",
    description:
      "Soft furnishings, drapery steaming, lighting scene calibration, and final white-glove snag clearance before you step home.",
    deliverables: ["Scene Lighting Tuning", "Styling & Drapery", "Care & Warranty Dossier"],
  },
];

export const DEMO_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t1",
    quote:
      "Walking into our finished living room felt surreal—every veneer joint, ceiling cove, and curtain fold matched the 3D vision down to the millimetre.",
    clientName: "Ananya & Rohan Mehta",
    projectTitle: "Sample 4BHK Sky Residence",
    location: "Indiranagar, Bengaluru",
    style: "Modern Luxury",
    isDemo: true,
  },
  {
    id: "t2",
    quote:
      "What impressed us most was the restraint. Freshbees didn't overcrowd our home with unnecessary decor; they let natural light, oak, and travertine breathe.",
    clientName: "Vikramaditya Rao",
    projectTitle: "Sample Minimalist Duplex",
    location: "Sadashivanagar, Bengaluru",
    style: "Minimalist",
    isDemo: true,
  },
  {
    id: "t3",
    quote:
      "From the modular kitchen ergonomics to the custom fluted wardrobes, the studio guided every material choice with clarity and calm professionalism.",
    clientName: "Meera Krishnan",
    projectTitle: "Sample Villa Renovation",
    location: "Jubilee Hills, Hyderabad",
    style: "Contemporary Indian",
    isDemo: true,
  },
];

export const ESTIMATOR_CONFIG = {
  propertyTypes: [
    { id: "apartment", label: "Apartment", multiplier: 1.0 },
    { id: "penthouse", label: "Penthouse", multiplier: 1.22 },
    { id: "villa", label: "Independent Villa", multiplier: 1.18 },
    { id: "duplex", label: "Duplex Home", multiplier: 1.12 },
  ],
  styles: [
    { id: "minimalist", label: "Minimalist", ratePerSqFt: 1950 },
    { id: "warm-contemporary", label: "Warm Contemporary", ratePerSqFt: 2250 },
    { id: "contemporary-indian", label: "Contemporary Indian", ratePerSqFt: 2550 },
    { id: "modern-luxury", label: "Modern Luxury", ratePerSqFt: 2950 },
  ],
  services: [
    { id: "living", label: "Living Room Design", baseCost: 240000, perSqFt: 140 },
    { id: "bedrooms", label: "Bedroom Interiors", baseCost: 190000, perBedroom: 165000 },
    { id: "kitchen", label: "Modular Kitchen", baseCost: 340000, perSqFt: 85 },
    { id: "wardrobes", label: "Custom Wardrobes", baseCost: 150000, perBedroom: 135000 },
    { id: "tv-units", label: "TV Units & Panelling", baseCost: 120000, perSqFt: 45 },
    { id: "ceilings", label: "False Ceilings & Lighting", baseCost: 110000, perSqFt: 125 },
    { id: "painting", label: "Limewash & Painting", baseCost: 90000, perSqFt: 95 },
    { id: "furniture", label: "Custom Furniture", baseCost: 260000, perSqFt: 150 },
  ],
};
