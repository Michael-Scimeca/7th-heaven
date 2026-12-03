import type { BrushyVariant } from "./brushOptionEngines";

export interface BrushyVariantMeta {
  id: string;
  name: string;
  look: string;
  variant: BrushyVariant;
}

const YELLOW = "#ffe11a";
const PURPLE = "#5b2ee6";
const BLACK = "#0b0912";

/**
 * The three-swipe wipe: one yellow swipe left to right, one purple swipe
 * right to left, one black swipe left to right. Together they cover the page.
 * Every version below changes a few of these values.
 */
const BASE: BrushyVariant = {
  layers: [YELLOW, PURPLE, BLACK],
  layout: "rows",
  bands: true,
  rows: 3,
  angle: 0,
  alternate: true,
  order: "forward",
  tilt: 0.1,
  bow: 0.35,
  arc: 0,
  stagger: 0.27,
  lag: 0.16,
  size: 1,
  wobble: 0.14,
  pressure: 0.3,
  head: 1.15,
  tailStart: 0.8,
  dryness: "normal",
  ease: "out",
  speed: 1.25,
};

const make = (
  id: string,
  name: string,
  look: string,
  changes: Partial<BrushyVariant>,
): BrushyVariantMeta => ({ id, name, look, variant: { ...BASE, ...changes } });

export const BRUSHY_VARIANTS: BrushyVariantMeta[] = [
  make("s01", "Three Swipes, Straight", "Level swipes straight across the screen.", {}),
  make("s02", "Three Swipes, Slight Angle", "The same swipes tipped about 10 degrees.", {
    angle: -10,
  }),
  make("s03", "Three Swipes, Angled", "A clear diagonal, rising to the right.", {
    angle: -24,
  }),
  make("s04", "Three Swipes, Angled Down", "The diagonal the other way, falling to the right.", {
    angle: 24,
  }),
  make("s05", "Three Swipes, Dry Brush", "Level swipes with a dry, streaky brush.", {
    dryness: "dry",
    tailStart: 0.55,
    pressure: 0.45,
  }),
  make("s06", "Three Swipes, Loaded Brush", "Level swipes with a wet, heavy brush.", {
    dryness: "wet",
    tailStart: 0.9,
    head: 1.3,
    wobble: 0.08,
  }),
  make("s07", "Three Swipes, Quick", "Snappier swipes that overlap each other in time.", {
    angle: -10,
    stagger: 0.16,
    ease: "snap",
    speed: 0.9,
  }),
  make("s08", "Three Swipes, One At A Time", "Each swipe finishes before the next one starts.", {
    angle: -10,
    stagger: 0.33,
    ease: "inOut",
    speed: 1.6,
  }),
];
