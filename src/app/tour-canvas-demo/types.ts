export type CanvasConceptId =
  | "neon-highway"
  | "radar-sweep"
  | "isometric-pillars"
  | "constellation"
  | "topographic"
  | "route-arcs"
  | "synthwave-grid"
  | "soundwave-field"
  | "dot-matrix"
  | "tactical-hud";

export interface CanvasShowPin {
  id: string;
  venue: string;
  city: string;
  state: string;
  dateLabel: string;
  time: string;
  type: string;
  color: string;
  initial: string;
  lat: number;
  lng: number;
  /** Normalized 0..1 coordinates within the map viewport */
  nx: number;
  ny: number;
  isNext: boolean;
}

export interface CanvasConceptMeta {
  id: CanvasConceptId;
  index: string;
  title: string;
  tagline: string;
  description: string;
}

export interface CanvasRenderContext {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  t: number;
  pins: CanvasShowPin[];
  hoveredId: string | null;
  selectedId: string | null;
  pointer: { x: number; y: number; active: boolean };
}

export const CONCEPT_LIST: CanvasConceptMeta[] = [
  {
    id: "neon-highway",
    index: "01",
    title: "Neon Highway Vector Map",
    tagline: "Procedural Midwest highways, Lake Michigan shoreline & travelling light packets",
    description:
      "Pure 2D canvas vector map with glowing violet interstate corridors, animated tour-bus light packets pulsing along the route, and color-coded venue beacons.",
  },
  {
    id: "radar-sweep",
    index: "02",
    title: "Concert Radar Sonar",
    tagline: "Rotating Chicago-centered sweep with phosphor afterglow pings",
    description:
      "Concentric mileage rings radiating from Chicago. As the violet-gold sonar beam rotates, each tour stop flashes with decaying phosphor rings.",
  },
  {
    id: "isometric-pillars",
    index: "03",
    title: "3D Isometric Light Spires",
    tagline: "Perspective-projected terrain grid with rising vertical venue pillars",
    description:
      "Tilted 3D coordinate plane with mouse-reactive parallax tilt, glowing elevation mesh, and tall luminous beacons marking every upcoming show.",
  },
  {
    id: "constellation",
    index: "04",
    title: "Tour Constellation Star-Chart",
    tagline: "Astronomical star map linking chronological tour stops with orbital arcs",
    description:
      "Each venue renders as a glowing star inside a deep-violet nebula field, connected by delicate dashed constellation lines and drifting stardust.",
  },
  {
    id: "topographic",
    index: "05",
    title: "Topographic Contour Heatmap",
    tagline: "Animated elevation rings clustering around dense Chicagoland show hubs",
    description:
      "Multi-ring topographic contour lines breathe around every venue, merging into bright violet and gold peaks where multiple dates cluster.",
  },
  {
    id: "route-arcs",
    index: "06",
    title: "Kinetic Tour Route Arcs",
    tagline: "Sequential parabolic flight paths with glowing comet trails",
    description:
      "Minimalist obsidian atlas showing chronological tour hops via animated parabolic arcs, comet heads, and expanding landing ripples.",
  },
  {
    id: "synthwave-grid",
    index: "07",
    title: "Arena Synthwave CRT",
    tagline: "80s rock-arena horizon grid, CRT scanlines & live venue EQ bars",
    description:
      "Retro-futuristic perspective grid with subtle scanline texture, a deep-purple horizon glow, and animated equalizer columns at each tour stop.",
  },
  {
    id: "soundwave-field",
    index: "08",
    title: "Acoustic Ripple Field",
    tagline: "Overlapping concert soundwaves radiating from every live venue",
    description:
      "Every tour stop emits synchronized concentric audio waves that interfere across the dark-purple canvas like a live stadium acoustic field.",
  },
  {
    id: "dot-matrix",
    index: "09",
    title: "Halftone Dot-Matrix Atlas",
    tagline: "Editorial Swiss dot grid that swells near venues & cursor proximity",
    description:
      "Hundreds of reactive halftone dots form the Midwest & Lake Michigan silhouette, swelling and shifting from deep violet to gold around shows.",
  },
  {
    id: "tactical-hud",
    index: "10",
    title: "Tactical Telemetry HUD",
    tagline: "Neuroform-inspired aerospace reticles, lat/lng readouts & distance vectors",
    description:
      "Precision technical blueprint with crosshair target locks on the hovered or next show, dashed coordinate vectors, and live mileage telemetry.",
  },
];

// Geographic bounds covering Chicagoland & surrounding Midwest tour corridor
export const MAP_BOUNDS = {
  minLat: 41.25,
  maxLat: 42.65,
  minLng: -88.85,
  maxLng: -87.15,
};

export function projectLatLng(lat: number, lng: number): { nx: number; ny: number } {
  const rawX = (lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng);
  const rawY = 1 - (lat - MAP_BOUNDS.minLat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat);
  return {
    nx: Math.min(0.92, Math.max(0.08, 0.08 + rawX * 0.84)),
    ny: Math.min(0.88, Math.max(0.14, 0.14 + rawY * 0.74)),
  };
}

// Simplified Lake Michigan shoreline polyline in normalized 0..1 map space
export const LAKE_MICHIGAN_SHORE: [number, number][] = [
  [0.64, 0.0],
  [0.65, 0.14],
  [0.66, 0.27],
  [0.68, 0.39],
  [0.71, 0.51],
  [0.74, 0.62],
  [0.79, 0.72],
  [0.86, 0.77],
  [0.95, 0.74],
  [1.0, 0.68],
  [1.0, 0.0],
];

// Major Chicagoland highway arteries in normalized 0..1 map space
export const HIGHWAY_PATHS: [number, number][][] = [
  // I-90 / I-94 Northwest -> Chicago -> Indiana
  [
    [0.04, 0.12],
    [0.24, 0.24],
    [0.44, 0.36],
    [0.61, 0.48],
    [0.72, 0.66],
    [0.94, 0.82],
  ],
  // I-88 West -> Chicago
  [
    [0.03, 0.54],
    [0.25, 0.53],
    [0.46, 0.51],
    [0.67, 0.51],
  ],
  // I-55 Southwest -> Chicago
  [
    [0.14, 0.96],
    [0.34, 0.79],
    [0.51, 0.64],
    [0.68, 0.52],
  ],
  // I-294 Tri-State Loop
  [
    [0.54, 0.04],
    [0.57, 0.25],
    [0.54, 0.48],
    [0.58, 0.69],
    [0.75, 0.78],
  ],
  // I-355 / I-80 Corridor
  [
    [0.05, 0.84],
    [0.32, 0.82],
    [0.55, 0.80],
    [0.81, 0.82],
    [0.98, 0.85],
  ],
  // I-57 South
  [
    [0.68, 0.55],
    [0.64, 0.74],
    [0.60, 0.96],
  ],
];

export const FALLBACK_SHOWS: CanvasShowPin[] = [
  {
    id: "fallback-1",
    venue: "Hollywood Casino Joliet",
    city: "Joliet",
    state: "IL",
    dateLabel: "Dec 5",
    time: "8:30 PM",
    type: "casino",
    color: "#e5a828",
    initial: "C",
    lat: 41.503,
    lng: -88.149,
    ...projectLatLng(41.503, -88.149),
    isNext: true,
  },
  {
    id: "fallback-2",
    venue: "Bally's Quad Cities",
    city: "Aurora",
    state: "IL",
    dateLabel: "Dec 12",
    time: "9:00 PM",
    type: "full",
    color: "#bc7efc",
    initial: "F",
    lat: 41.76,
    lng: -88.32,
    ...projectLatLng(41.76, -88.32),
    isNext: false,
  },
  {
    id: "fallback-3",
    venue: "Durty Nellie's",
    city: "Palatine",
    state: "IL",
    dateLabel: "Dec 19",
    time: "9:30 PM",
    type: "full",
    color: "#bc7efc",
    initial: "F",
    lat: 42.11,
    lng: -88.034,
    ...projectLatLng(42.11, -88.034),
    isNext: false,
  },
  {
    id: "fallback-4",
    venue: "Joe's Live Rosemont",
    city: "Rosemont",
    state: "IL",
    dateLabel: "Dec 27",
    time: "8:00 PM",
    type: "special",
    color: "#f26cb2",
    initial: "S",
    lat: 41.978,
    lng: -87.868,
    ...projectLatLng(41.978, -87.868),
    isNext: false,
  },
  {
    id: "fallback-5",
    venue: "BaseCamp Pub",
    city: "Lisle",
    state: "IL",
    dateLabel: "Jan 3",
    time: "8:30 PM",
    type: "unplugged",
    color: "#d2a6fd",
    initial: "U",
    lat: 41.792,
    lng: -88.075,
    ...projectLatLng(41.792, -88.075),
    isNext: false,
  },
  {
    id: "fallback-6",
    venue: "Sideouts Sports Tavern",
    city: "Island Lake",
    state: "IL",
    dateLabel: "Jan 10",
    time: "8:00 PM",
    type: "outdoor",
    color: "#34d375",
    initial: "O",
    lat: 42.276,
    lng: -88.204,
    ...projectLatLng(42.276, -88.204),
    isNext: false,
  },
  {
    id: "fallback-7",
    venue: "WGN Morning News Live",
    city: "Chicago",
    state: "IL",
    dateLabel: "Jan 16",
    time: "8:15 AM",
    type: "tv",
    color: "#2dd4ea",
    initial: "T",
    lat: 41.939,
    lng: -87.688,
    ...projectLatLng(41.939, -87.688),
    isNext: false,
  },
  {
    id: "fallback-8",
    venue: "EvenFlow Music & Spirits",
    city: "Geneva",
    state: "IL",
    dateLabel: "Jan 24",
    time: "9:00 PM",
    type: "fundraiser",
    color: "#fa6b82",
    initial: "G",
    lat: 41.887,
    lng: -88.305,
    ...projectLatLng(41.887, -88.305),
    isNext: false,
  },
  {
    id: "fallback-9",
    venue: "Blue Chip Casino",
    city: "Michigan City",
    state: "IN",
    dateLabel: "Jan 31",
    time: "9:00 PM",
    type: "casino",
    color: "#e5a828",
    initial: "C",
    lat: 41.724,
    lng: -87.35,
    ...projectLatLng(41.724, -87.35),
    isNext: false,
  },
];

