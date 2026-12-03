import { projectLatLng } from "./types";

export interface GeoHighway {
  id: string;
  label: string;
  major: boolean;
  points: { nx: number; ny: number }[];
}

export interface GeoCityLabel {
  name: string;
  nx: number;
  ny: number;
  tier: "metro" | "suburb" | "water";
}

function coordsToNorm(coords: [number, number][]): { nx: number; ny: number }[] {
  return coords.map(([lat, lng]) => projectLatLng(lat, lng));
}

// Detailed Lake Michigan western/southern shoreline polygon in real lat/lng
export const CHICAGO_LAKE_POLYGON: { nx: number; ny: number }[] = coordsToNorm([
  [42.65, -87.81], // Kenosha / WI border
  [42.50, -87.80], // Winthrop Harbor
  [42.36, -87.81], // Waukegan
  [42.25, -87.82], // Lake Forest
  [42.14, -87.76], // Highland Park
  [42.05, -87.67], // Evanston
  [41.96, -87.64], // Montrose Harbor
  [41.89, -87.61], // Navy Pier / Downtown Chicago
  [41.80, -87.58], // Hyde Park
  [41.72, -87.53], // South Chicago / Calumet
  [41.64, -87.44], // Whiting / East Chicago
  [41.62, -87.33], // Gary
  [41.66, -87.15], // Indiana Dunes / Burns Harbor
  [41.75, -87.15], // East edge
  [42.65, -87.15], // Northeast corner
]);

// Illinois / Wisconsin & Illinois / Indiana state borders
export const STATE_BORDERS: { nx: number; ny: number }[][] = [
  // IL / WI border (42.495°N)
  coordsToNorm([
    [42.495, -88.85],
    [42.495, -87.80],
  ]),
  // IL / IN border (-87.525°W)
  coordsToNorm([
    [41.71, -87.525],
    [41.25, -87.525],
  ]),
];

// Real Chicagoland interstate expressways
export const CHICAGO_HIGHWAYS: GeoHighway[] = [
  {
    id: "I-90",
    label: "I-90",
    major: true,
    points: coordsToNorm([
      [42.27, -88.82], // Near Rockford
      [42.10, -88.31], // Elgin
      [42.05, -88.08], // Schaumburg
      [41.99, -87.88], // O'Hare / Rosemont
      [41.94, -87.73], // Kennedy Expy
      [41.88, -87.64], // Downtown Loop
      [41.74, -87.56], // Chicago Skyway
      [41.61, -87.35], // Gary
      [41.58, -87.16], // Portage
    ]),
  },
  {
    id: "I-94",
    label: "I-94",
    major: true,
    points: coordsToNorm([
      [42.63, -87.95], // Kenosha
      [42.36, -87.94], // Gurnee
      [42.15, -87.84], // Deerfield
      [42.03, -87.75], // Skokie / Edens
      [41.94, -87.73], // Junction
      [41.88, -87.64], // Downtown Loop
      [41.72, -87.62], // Dan Ryan
      [41.59, -87.55], // Bishop Ford
      [41.58, -87.33], // Borman Expy
      [41.68, -87.16], // Chesterton
    ]),
  },
  {
    id: "I-88",
    label: "I-88",
    major: true,
    points: coordsToNorm([
      [41.90, -88.82], // DeKalb
      [41.81, -88.45], // Sugar Grove
      [41.80, -88.25], // Aurora
      [41.81, -88.14], // Naperville
      [41.83, -87.95], // Oak Brook
      [41.87, -87.81], // Hillside / I-290
      [41.88, -87.64], // Downtown Loop
    ]),
  },
  {
    id: "I-55",
    label: "I-55",
    major: true,
    points: coordsToNorm([
      [41.30, -88.24], // Wilmington
      [41.52, -88.18], // Joliet
      [41.69, -88.06], // Bolingbrook
      [41.77, -87.91], // Burr Ridge
      [41.82, -87.74], // Cicero
      [41.85, -87.64], // Stevenson -> Lake Shore
    ]),
  },
  {
    id: "I-294",
    label: "I-294",
    major: true,
    points: coordsToNorm([
      [42.16, -87.87], // Northbrook
      [42.01, -87.86], // O'Hare
      [41.87, -87.91], // Elmhurst
      [41.77, -87.91], // Hinsdale
      [41.66, -87.79], // Alsip
      [41.58, -87.63], // South Holland
    ]),
  },
  {
    id: "I-355",
    label: "I-355",
    major: false,
    points: coordsToNorm([
      [41.97, -88.02], // Itasca
      [41.84, -88.04], // Downers Grove
      [41.68, -88.03], // Bolingbrook
      [41.53, -87.97], // New Lenox
    ]),
  },
  {
    id: "I-80",
    label: "I-80",
    major: true,
    points: coordsToNorm([
      [41.48, -88.78], // Morris West
      [41.52, -88.18], // Joliet
      [41.54, -87.96], // New Lenox
      [41.58, -87.78], // Tinley Park
      [41.58, -87.55], // Lansing
      [41.58, -87.18], // Lake Station
    ]),
  },
  {
    id: "I-57",
    label: "I-57",
    major: false,
    points: coordsToNorm([
      [41.72, -87.63], // South Side
      [41.51, -87.73], // Matteson
      [41.28, -87.81], // Peotone
    ]),
  },
];

// Chicago Loop center
export const CHICAGO_LOOP = projectLatLng(41.8781, -87.6298);

// City & geography labels projected onto the 3D isometric map
export const CHICAGO_LABELS: GeoCityLabel[] = [
  { name: "CHICAGO", ...projectLatLng(41.88, -87.65), tier: "metro" },
  { name: "LAKE MICHIGAN", ...projectLatLng(42.18, -87.38), tier: "water" },
  { name: "WAUKEGAN", ...projectLatLng(42.36, -87.88), tier: "suburb" },
  { name: "EVANSTON", ...projectLatLng(42.06, -87.71), tier: "suburb" },
  { name: "SCHAUMBURG", ...projectLatLng(42.04, -88.08), tier: "suburb" },
  { name: "ELGIN", ...projectLatLng(42.04, -88.32), tier: "suburb" },
  { name: "ROSEMONT", ...projectLatLng(41.98, -87.88), tier: "suburb" },
  { name: "NAPERVILLE", ...projectLatLng(41.76, -88.15), tier: "suburb" },
  { name: "AURORA", ...projectLatLng(41.76, -88.36), tier: "suburb" },
  { name: "JOLIET", ...projectLatLng(41.52, -88.14), tier: "suburb" },
  { name: "ORLAND PARK", ...projectLatLng(41.63, -87.85), tier: "suburb" },
  { name: "GARY", ...projectLatLng(41.59, -87.35), tier: "suburb" },
  { name: "DEKALB", ...projectLatLng(41.93, -88.74), tier: "suburb" },
];

