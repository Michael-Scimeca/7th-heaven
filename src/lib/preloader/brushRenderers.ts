import { drawCassetteSprite } from "./cassetteRenderers";
import {
  DEFAULT_LED20_SETTINGS,
  readLed20Settings,
  renderLed20Style,
} from "./led20Renderers";

export type BrushConceptId =
  | "sumi-wet-sweep"
  | "dry-bristle-drag"
  | "letter-calligraphy"
  | "ink-bleed-bloom"
  | "spray-stencil"
  | "diagonal-slash"
  | "charcoal-rub"
  | "liquid-drip";

export interface BrushConceptMeta {
  id: BrushConceptId;
  index: string;
  title: string;
  tagline: string;
  description: string;
}

export const BRUSH_CONCEPTS: BrushConceptMeta[] = [
  {
    id: "sumi-wet-sweep",
    index: "01",
    title: "Sumi-e Wet Ink Brush Sweep",
    tagline: "Thick tapered calligraphy strokes with flying ink splatter dots",
    description:
      "Multi-bristle sumi-e brush sweeps paint '7th Heaven' left-to-right with organic pressure variation and micro ink droplets flicking off the leading tip.",
  },
  {
    id: "dry-bristle-drag",
    index: "02",
    title: "Dry-Brush Bristle Drag",
    tagline: "22 staggered bristle filaments scraping across the Kaishou letters",
    description:
      "Parallel dry-brush hairs drag across the canvas at slightly different speeds, creating an authentic 80s rock-poster paint scrape reveal.",
  },
  {
    id: "letter-calligraphy",
    index: "03",
    title: "Letter-by-Letter Pen Nib",
    tagline: "Each Kaishou character strokes in sequentially with a gold nib",
    description:
      "Paints each glyph of '7th Heaven' one by one along a tilted calligraphy angle with a glowing #FFE11A gold nib tracing the active stroke.",
  },
  {
    id: "ink-bleed-bloom",
    index: "04",
    title: "Wet Ink Bleed & Bloom",
    tagline: "Organic ink drops soak outward through the Kaishou letterforms",
    description:
      "Fourteen wet ink blossoms expand and merge inside the Kaishou mask like dark violet pigment soaking into analog paper.",
  },
  {
    id: "spray-stencil",
    index: "05",
    title: "80s Airbrush Spray Stencil",
    tagline: "Atomized spray-can mist sweeps back and forth to fill the stencil",
    description:
      "Fine spray-paint particles sweep across the stencil in two passes, building '7th Heaven' from faint lavender mist to dense matte ink.",
  },
  {
    id: "diagonal-slash",
    index: "06",
    title: "Diagonal Katana Brush Slashes",
    tagline: "Bold angled calligraphy slashes carve the wordmark into view",
    description:
      "Rapid diagonal brush ribbons slice across the canvas with trailing violet and gold highlights to unveil the Kaishou script.",
  },
  {
    id: "charcoal-rub",
    index: "07",
    title: "Zig-Zag Charcoal Rubbing",
    tagline: "Rapid diagonal hand-rubbed strokes reveal the brush lettering",
    description:
      "Oscillating diagonal charcoal/brush strokes scrub across the canvas like rubbing graphite over an embossed cassette insert.",
  },
  {
    id: "liquid-drip",
    index: "08",
    title: "Liquid Violet Ink Drip-Down",
    tagline: "Uneven gravity-driven paint streams pour down each Kaishou glyph",
    description:
      "Paint flows from the top edge of every letter in uneven vertical drip columns until the entire Kaishou wordmark is saturated.",
  },
];

function easeOutCubic(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 3);
}

function easeOutQuart(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 4);
}

function easeOutExpo(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c >= 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function easeOutBack(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function applyGlideEase(mode: GlideEaseMode, x: number): number {
  const c = Math.max(0, Math.min(1, x));
  switch (mode) {
    case "expo":
      return easeOutExpo(c);
    case "cubic":
      return easeOutCubic(c);
    case "back":
      return easeOutBack(c);
    case "linear":
      return c;
    case "quart":
    default:
      return easeOutQuart(c);
  }
}

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export type PreloaderBgMode = "both" | "bg1" | "bg2" | "solid";
export type PreloaderOverlayBlend =
  | "soft-light"
  | "color"
  | "multiply"
  | "overlay"
  | "screen"
  | "source-over";
export type PreloaderTopGrainMode =
  | "off"
  | "canvas-16mm-dust"
  | "canvas-heavy-grunge"
  | "css-svg-dust"
  | "css-webp-grain";

export const PRELOADER_TOP_GRAIN_MODES: {
  id: PreloaderTopGrainMode;
  kind: "OFF" | "CANVAS" | "NON-CANVAS";
  label: string;
  desc: string;
  cost: string;
}[] = [
  {
    id: "off",
    kind: "OFF",
    label: "Off (Behind Tape Only)",
    desc: "Current setup — grain stays behind the cassette",
    cost: "0 KB",
  },
  {
    id: "canvas-16mm-dust",
    kind: "CANVAS",
    label: "16mm Dust & Scratches",
    desc: "Procedural white dust specks, curved hair fibers & vertical projector scratches drawn on top of cassette",
    cost: "0 KB · 2D Canvas",
  },
  {
    id: "canvas-heavy-grunge",
    kind: "CANVAS",
    label: "35mm Heavy Projector",
    desc: "Denser 16mm dust, double vertical scratches, subtle flicker & edge gate vignette over everything",
    cost: "0 KB · 2D Canvas",
  },
  {
    id: "css-svg-dust",
    kind: "NON-CANVAS",
    label: "CSS + SVG Dust Layer",
    desc: "Pure GPU CSS steps() stop-motion over a tiny inline SVG dust & scratch layer (zero JS per frame)",
    cost: "~2 KB · Pure CSS",
  },
  {
    id: "css-webp-grain",
    kind: "NON-CANVAS",
    label: "CSS WebP Screen Boil",
    desc: "Reuses grain-bg-2.webp on top of the cassette with mix-blend-mode: screen & CSS flip keyframes",
    cost: "0 KB extra · Pure CSS",
  },
];
export type GlideEaseMode = "expo" | "quart" | "cubic" | "back" | "linear";
export type ExitEaseMode = "quad" | "cubic" | "expo" | "linear";
export type PreloaderEraStyle =
  | "era-dots"
  | "odometer"
  | "radio-dial"
  | "tape-strip"
  | "split-flap"
  | "big-stamp"
  | "decade-brush"
  | "vhs-timecode"
  | "film-sprocket"
  | "arc-dial";

export const PRELOADER_ERA_STYLES: {
  id: PreloaderEraStyle;
  index: string;
  label: string;
  desc: string;
}[] = [
  { id: "era-dots", index: "01", label: "Decade Dots", desc: "80s · 90s · 2000 · 2010 · 2015 · 2020 · 2026" },
  { id: "odometer", index: "02", label: "Tape Odometer", desc: "Rolling 4-digit mechanical counter 1985 → 2026" },
  { id: "radio-dial", index: "03", label: "FM Tuner Dial", desc: "80s stereo frequency scale with sweeping gold needle" },
  { id: "tape-strip", index: "04", label: "Scrolling Ruler", desc: "Continuous year tape scrolling under center hairline" },
  { id: "split-flap", index: "05", label: "Split-Flap", desc: "Mechanical hinged flip-cards counting 1985 → 2026" },
  { id: "big-stamp", index: "06", label: "Bold Year Stamp", desc: "Clean centered bold year counting 1985 → 2026" },
  { id: "decade-brush", index: "07", label: "Brush Tag", desc: "Sliding Action Gold paint block behind active decade" },
  { id: "vhs-timecode", index: "08", label: "VHS Timecode", desc: "PLAY ▶ 1985 → 2026 // YR 01–41 broadcast counter" },
  { id: "film-sprocket", index: "09", label: "35mm Film Strip", desc: "Sprocketed film frames scrolling through the years" },
  { id: "arc-dial", index: "10", label: "Turntable Arc", desc: "Curved analog arc with sweeping gold needle" },
];

export function applyExitEase(mode: ExitEaseMode, x: number): number {
  const c = Math.max(0, Math.min(1, x));
  switch (mode) {
    case "cubic":
      return easeOutCubic(c);
    case "expo":
      return easeOutExpo(c);
    case "linear":
      return c;
    case "quad":
    default:
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
  }
}

export type PreloaderTextFont =
  | "magnificient"
  | "godthem"
  | "barlow"
  | "black-range"
  | "switzer";

export const PRELOADER_TEXT_FONTS: {
  id: PreloaderTextFont;
  label: string;
  cssVar: string;
  fallback: string;
  weight: string;
}[] = [
  { id: "magnificient", label: "Magnificient", cssVar: "--font-magnificient", fallback: '"Magnificient", serif', weight: "400" },
  { id: "godthem", label: "GC Godthem", cssVar: "--font-godthem", fallback: '"Godthem", sans-serif', weight: "900" },
  { id: "barlow", label: "Barlow", cssVar: "--font-barlow-condensed", fallback: '"Barlow Condensed", sans-serif', weight: "800" },
  { id: "black-range", label: "Black Range", cssVar: "--font-black-range", fallback: '"Black Range", cursive', weight: "400" },
  { id: "switzer", label: "Switzer", cssVar: "--font-switzer", fallback: '"Switzer", sans-serif', weight: "700" },
];

export function resolvePreloaderFontFamily(font: PreloaderTextFont): { family: string; weight: string } {
  const meta = PRELOADER_TEXT_FONTS.find((f) => f.id === font) ?? PRELOADER_TEXT_FONTS[0];
  if (typeof document === "undefined") {
    return { family: meta.fallback, weight: meta.weight };
  }
  const val = getComputedStyle(document.documentElement).getPropertyValue(meta.cssVar).trim();
  return { family: val || meta.fallback, weight: meta.weight };
}

export interface PreloaderGrainSettings {
  /** Years-passing visual style */
  eraStyle: PreloaderEraStyle;
  /** Scale multiplier for the years display behind the cassette (0.5..4.5) */
  eraScale: number;
  /** Vertical offset in px from cassette center (-260..260, 0 = centered behind cassette) */
  eraOffsetY: number;
  /** Opacity of the years display (0..1) */
  eraOpacity: number;
  /** Load / draw phase duration in milliseconds (400..5000) */
  drawMs: number;
  /** Hold duration at 100% before exit fade in milliseconds (0..2000) */
  holdMs: number;
  /** Exit fade-out duration in milliseconds (100..2000) */
  exitMs: number;
  /** Easing curve for the exit fade-out */
  exitEase: ExitEaseMode;
  /** Drop the cassette off-screen with gravity acceleration on exit */
  exitGravityDrop: boolean;
  /** Sweep away the preloader backdrop using the site brush-wipe page transition */
  exitBrushWipe: boolean;
  /** Tumbling rotation angle in degrees as the cassette falls (-65..65) */
  exitFallTiltDeg: number;
  /** Delay before the dark backdrop starts fading during gravity drop (0..0.7) */
  exitCurtainDelay: number;
  /** Max rack-focus blur in px as the cassette and years fall out (0..40) */
  exitBlurMaxPx: number;
  /** Final cassette size multiplier (0.5..1.5) */
  cassetteScale: number;
  /** Speed multiplier for cycling through the 6 era cassette images (0.25..6.0) */
  tapeSwapSpeed: number;
  /** Progress threshold (0..0.85) when the cassette images begin changing */
  tapeSwapStart: number;
  /** Blend smoothness between cassette image swaps (0 = hard film cut, 1 = smooth crossfade) */
  tapeSwapCrossfade: number;
  /** Max optical rack-focus blur in px at glide start (0..40) */
  focusBlurMaxPx: number;
  /** Cassette tape reel spin speed multiplier (0..8) */
  reelSpeed: number;
  /** Horizontal starting offset as fraction of viewport width (-1..1, negative = left) */
  glideFromX: number;
  /** Vertical starting offset as fraction of viewport height (-1..1, positive = bottom) */
  glideFromY: number;
  /** Starting tilt angle in degrees (-60..60) */
  glideAngleDeg: number;
  /** Starting scale multiplier (0.3..1.8) */
  glideStartScale: number;
  /** When the cassette glide begins (0..0.5 of load progress) */
  glideDelay: number;
  /** How long the cassette glide takes (0.15..0.85 of load progress) */
  glideDuration: number;
  /** Easing curve for the cassette glide */
  glideEase: GlideEaseMode;
  /** Overall film grain visibility over the background color (0..1) */
  grainOpacity: number;
  /** Cadence in frames-per-second for flipping bg1/bg2 (0 = static, 0.5..30 fps) */
  grainFps: number;
  /** How strongly bg2 alternates / flickers over the steady bg1 base (0..1) */
  flickerAmount: number;
  /** Smoothness of transition between bg1 and bg2 (0 = hard film cut, 1 = smooth crossfade) */
  crossfade: number;
  /** Exposure alpha for the lighter bg2 dust/scratch layer (0..0.4) */
  bg2Mix: number;
  /** Mirror-flip orientations on successive frames */
  mirrorFlip: boolean;
  /** Foreground 16mm film dust/scratch overlay mode on top of the cassette */
  topGrainMode: PreloaderTopGrainMode;
  /** Foreground overlay opacity (0..1) */
  topGrainOpacity: number;
  /** Foreground vertical scratch & hair density (0..1) */
  topGrainScratches: number;
  /** Ground background color behind the grain */
  bgColor: string;
  /** Which background grain images to use */
  bgMode: PreloaderBgMode;
  /** Background gradient overlay top color */
  bgOverlayTop: string;
  /** Background gradient overlay bottom color */
  bgOverlayBottom: string;
  /** Background gradient overlay opacity (0..1) */
  bgOverlayOpacity: number;
  /** Background gradient overlay canvas blend mode */
  bgOverlayBlend: PreloaderOverlayBlend;
  /** Background gradient overlay angle in degrees (0..360) */
  bgOverlayAngle: number;
  /** Custom text rendered behind the cassette */
  textContent: string;
  /** Font family for the background text */
  textFont: PreloaderTextFont;
  /** Size multiplier for the background text (0.3..2.0) */
  textSizeScale: number;
  /** Opacity of the "7th Heaven" backdrop text (0..0.5) */
  textOpacity: number;
  /** Blur radius in px of the "7th Heaven" backdrop text (0..18) */
  textBlurPx: number;
  /** Top color of the "7th Heaven" vertical gradient */
  textGradTop: string;
  /** Bottom color of the "7th Heaven" vertical gradient */
  textGradBottom: string;
  /** Top stop opacity (0..1) */
  textGradTopAlpha: number;
  /** Bottom stop opacity (0..1) */
  textGradBottomAlpha: number;
  /** Gradient transition midpoint (0.05..0.95) */
  textGradStop: number;
}

export const PRELOADER_GRAIN_STORAGE_KEY = "7h_preloader_grain_v15";
export const PRELOADER_GRAIN_EVENT = "7h-preloader-grain-change";
export const PRELOADER_PREVIEW_EVENT = "7h-preloader-preview";

export const DEFAULT_PRELOADER_GRAIN: PreloaderGrainSettings = {
  eraStyle: "big-stamp",
  eraScale: 1,
  eraOffsetY: 12,
  eraOpacity: 1,
  drawMs: 1950,
  holdMs: 260,
  exitMs: 920,
  exitEase: "quad",
  exitGravityDrop: true,
  exitBrushWipe: true,
  exitFallTiltDeg: 54,
  exitCurtainDelay: 0.38,
  exitBlurMaxPx: 27,
  cassetteScale: 1.1,
  tapeSwapSpeed: 1.1,
  tapeSwapStart: 0.04,
  tapeSwapCrossfade: 0,
  focusBlurMaxPx: 20,
  reelSpeed: 2.6,
  glideFromX: -0.28,
  glideFromY: 0.52,
  glideAngleDeg: -14,
  glideStartScale: 1,
  glideDelay: 0,
  glideDuration: 0.5,
  glideEase: "quart",
  grainOpacity: 0.06,
  grainFps: 8,
  flickerAmount: 0.3,
  crossfade: 0.24,
  bg2Mix: 0.19,
  mirrorFlip: false,
  topGrainMode: "css-svg-dust",
  topGrainOpacity: 0.36,
  topGrainScratches: 0.15,
  bgColor: "#16121f",
  bgMode: "both",
  bgOverlayTop: "#280d77",
  bgOverlayBottom: "#000000",
  bgOverlayOpacity: 1,
  bgOverlayBlend: "overlay",
  bgOverlayAngle: 145,
  textContent: "7TH",
  textFont: "magnificient",
  textSizeScale: 2,
  textOpacity: 0.2,
  textBlurPx: 2.5,
  textGradTop: "#5B2EE6",
  textGradBottom: "#5B2EE6",
  textGradTopAlpha: 0.7,
  textGradBottomAlpha: 0.9,
  textGradStop: 0.23,
};

export function readPreloaderGrainSettings(): PreloaderGrainSettings {
  if (typeof window === "undefined") return DEFAULT_PRELOADER_GRAIN;
  try {
    const raw = window.localStorage.getItem(PRELOADER_GRAIN_STORAGE_KEY);
    if (!raw) return DEFAULT_PRELOADER_GRAIN;
    const parsed = JSON.parse(raw) as Partial<PreloaderGrainSettings>;
    return { ...DEFAULT_PRELOADER_GRAIN, ...parsed };
  } catch {
    return DEFAULT_PRELOADER_GRAIN;
  }
}

export function savePreloaderGrainSettings(settings: PreloaderGrainSettings) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRELOADER_GRAIN_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent<PreloaderGrainSettings>(PRELOADER_GRAIN_EVENT, { detail: settings }));
}

export interface BrushFrameParams {
  ctx: CanvasRenderingContext2D;
  textCanvas: HTMLCanvasElement;
  maskCanvas: HTMLCanvasElement;
  w: number;
  h: number;
  /** 0..1 progress */
  p: number;
  /** Elapsed seconds */
  t: number;
  conceptId: BrushConceptId;
  showCassette: boolean;
  cassetteImg: HTMLImageElement | null;
  /** Optional background texture image drawn cover-fitted behind the typography */
  bgImg?: HTMLImageElement | null;
  /** Optional pair of film-grain background textures that alternate back and forth */
  bgImgs?: HTMLImageElement[];
  /** Live film-grain tuning settings */
  grainSettings?: Partial<PreloaderGrainSettings>;
  /** Whether to animate the text with a brush mask (false = clean smooth fade-in) */
  useBrushMask?: boolean;
  /** Whether to draw the full-bleed 80s segmented-LED soundbars behind the cassette (default true) */
  showSoundbars?: boolean;
  /** Uniform opacity for the "7th Heaven" backdrop text (default 0.14) */
  textOpacity?: number;
  /** Exit transition progress (0 = active, 0..1 = exiting with gravity drop & curtain fade) */
  exitP?: number;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = Number.parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export interface KaishouTextStyleOptions {
  text?: string;
  font?: PreloaderTextFont;
  sizeScale?: number;
  blurPx?: number;
  gradTop?: string;
  gradBottom?: string;
  gradTopAlpha?: number;
  gradBottomAlpha?: number;
  gradStop?: number;
}

/**
 * Renders the customizable backdrop typography onto an offscreen canvas.
 */
export function renderKaishouTextLayer(
  textCanvas: HTMLCanvasElement,
  w: number,
  h: number,
  dpr: number,
  blurOrOptions: number | KaishouTextStyleOptions = 6,
) {
  const opts: KaishouTextStyleOptions =
    typeof blurOrOptions === "number" ? { blurPx: blurOrOptions } : blurOrOptions;
  const label = (opts.text ?? DEFAULT_PRELOADER_GRAIN.textContent).trim();
  const fontId = opts.font ?? DEFAULT_PRELOADER_GRAIN.textFont;
  const sizeScale = Math.max(0.25, Math.min(2.5, opts.sizeScale ?? DEFAULT_PRELOADER_GRAIN.textSizeScale));
  const blurPx = opts.blurPx ?? DEFAULT_PRELOADER_GRAIN.textBlurPx;
  const gradTop = opts.gradTop ?? DEFAULT_PRELOADER_GRAIN.textGradTop;
  const gradBottom = opts.gradBottom ?? DEFAULT_PRELOADER_GRAIN.textGradBottom;
  const gradTopAlpha = opts.gradTopAlpha ?? DEFAULT_PRELOADER_GRAIN.textGradTopAlpha;
  const gradBottomAlpha = opts.gradBottomAlpha ?? DEFAULT_PRELOADER_GRAIN.textGradBottomAlpha;
  const gradStop = Math.max(0.05, Math.min(0.95, opts.gradStop ?? DEFAULT_PRELOADER_GRAIN.textGradStop));

  textCanvas.width = Math.round(w * dpr);
  textCanvas.height = Math.round(h * dpr);
  const tctx = textCanvas.getContext("2d");
  if (!tctx) return;

  tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  tctx.clearRect(0, 0, w, h);
  if (!label) return;

  const { family, weight } = resolvePreloaderFontFamily(fontId);

  const refSize = 200;
  tctx.font = `${weight} ${refSize}px ${family}`;
  const refMetrics = tctx.measureText(label);
  const measured =
    Math.max(
      refMetrics.width,
      (refMetrics.actualBoundingBoxLeft ?? 0) + (refMetrics.actualBoundingBoxRight ?? 0),
    ) || refSize * 5.2;
  const baseFontSize = Math.min(h * 0.74, ((w * 0.9) / measured) * refSize);
  const fontSize = baseFontSize * sizeScale;

  tctx.font = `${weight} ${fontSize}px ${family}`;
  tctx.textAlign = "center";
  tctx.textBaseline = "middle";

  // Visually center using true inked bounding box so slanted display fonts never clip
  const finalMetrics = tctx.measureText(label);
  const visualCenterOffsetX =
    ((finalMetrics.actualBoundingBoxLeft ?? 0) - (finalMetrics.actualBoundingBoxRight ?? 0)) * 0.5;

  // User-controllable top-to-bottom vertical gradient baked onto the offscreen text layer
  const textGrad = tctx.createLinearGradient(
    0,
    h * 0.5 - fontSize * 0.45,
    0,
    h * 0.5 + fontSize * 0.48,
  );
  const midAlpha = (gradTopAlpha + gradBottomAlpha) * 0.55;
  textGrad.addColorStop(0, hexToRgba(gradTop, gradTopAlpha));
  textGrad.addColorStop(gradStop, hexToRgba(gradTop, midAlpha));
  textGrad.addColorStop(1, hexToRgba(gradBottom, gradBottomAlpha));

  tctx.filter = blurPx > 0 ? `blur(${blurPx}px)` : "none";
  tctx.fillStyle = textGrad;
  tctx.fillText(label, w * 0.5 + visualCenterOffsetX, h * 0.5);
  tctx.filter = "none";
}

// Kaishou's natural forward italic brush slant (~20 deg: stems lean top-right to bottom-left)
const KAISHOU_SLANT_RAD = 0.35;

function drawBrushMask(
  mctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  conceptId: BrushConceptId,
) {
  mctx.clearRect(0, 0, w, h);
  mctx.fillStyle = "#ffffff";
  mctx.strokeStyle = "#ffffff";
  mctx.lineCap = "round";
  mctx.lineJoin = "round";

  const ep = easeOutCubic(p);

  switch (conceptId) {
    case "sumi-wet-sweep": {
      const steps = 72;
      const maxStep = Math.floor(ep * steps);
      for (let i = 0; i <= maxStep; i++) {
        const u = i / steps;
        const x = -w * 0.04 + u * w * 1.12;
        const wave = Math.sin(u * Math.PI * 3) * (h * 0.04);
        const radius = h * 0.42 * (0.85 + 0.25 * Math.sin(u * Math.PI * 4));
        mctx.beginPath();
        // Slanted forward along Kaishou's +20 deg stroke angle with full vertical coverage
        mctx.ellipse(x, h * 0.5 + wave, radius * 0.45, radius * 1.65, KAISHOU_SLANT_RAD, 0, Math.PI * 2);
        mctx.fill();

        if (i % 3 === 0) {
          for (let s = 0; s < 3; s++) {
            const sx = x + (hash(i * 11 + s) - 0.5) * radius * 0.9;
            const sy = h * 0.5 + (hash(i * 23 + s) - 0.5) * h * 0.85;
            const sr = 3 + hash(i * 31 + s) * 8;
            mctx.beginPath();
            mctx.arc(sx, sy, sr, 0, Math.PI * 2);
            mctx.fill();
          }
        }
      }
      break;
    }

    case "dry-bristle-drag": {
      const bristles = 28;
      const slantShift = Math.tan(KAISHOU_SLANT_RAD) * h * 0.5;
      for (let b = 0; b < bristles; b++) {
        const delay = hash(b * 7.3) * 0.22;
        const bp = easeOutCubic(Math.max(0, (p - delay) / (1 - delay)));
        const y = -h * 0.04 + (b / (bristles - 1)) * (h * 1.08);
        const rowSlant = ((h * 0.5 - y) / (h * 0.5)) * slantShift;
        const thickness = (h / bristles) * (1.35 + hash(b * 13) * 0.65);
        const reach = -w * 0.08 + rowSlant + bp * (w * 1.28);
        mctx.lineWidth = thickness;
        mctx.beginPath();
        mctx.moveTo(-w * 0.12 + rowSlant, y);
        mctx.lineTo(reach, y);
        mctx.stroke();
      }
      break;
    }

    case "letter-calligraphy": {
      const letters = 12;
      const startX = -w * 0.02;
      const spanW = w * 1.08;
      const cellW = spanW / letters;
      for (let i = 0; i < letters; i++) {
        const lp = easeOutCubic(Math.max(0, Math.min(1, p * letters * 0.78 - i * 0.62)));
        if (lp <= 0) continue;
        const x = startX + i * cellW + cellW * 0.5;
        // Stroke top-right -> bottom-left along Kaishou's exact +20 deg stem angle
        mctx.save();
        mctx.translate(x, h * 0.5);
        mctx.rotate(KAISHOU_SLANT_RAD);
        const fullH = h * 1.35;
        mctx.fillRect(-cellW * 0.78, -fullH * 0.5, cellW * 1.56, fullH * lp);
        mctx.restore();
      }
      break;
    }

    case "ink-bleed-bloom": {
      const seeds = 18;
      for (let i = 0; i < seeds; i++) {
        const sx = w * (0.04 + (i / (seeds - 1)) * 0.92);
        const sy = h * (0.28 + hash(i * 19) * 0.44);
        const delay = hash(i * 5.7) * 0.28;
        const lp = easeOutQuart(Math.max(0, (p - delay) / (1 - delay)));
        const maxR = Math.max(w * 0.18, h * 0.62);
        const r = lp * maxR;
        if (r <= 0.5) continue;
        for (let lobe = 0; lobe < 5; lobe++) {
          const ang = (lobe / 5) * Math.PI * 2 + hash(i * 3 + lobe);
          const ox = Math.cos(ang) * r * 0.24;
          const oy = Math.sin(ang) * r * 0.24;
          mctx.beginPath();
          mctx.ellipse(
            sx + ox,
            sy + oy,
            r * 0.82,
            r * 1.15,
            KAISHOU_SLANT_RAD,
            0,
            Math.PI * 2,
          );
          mctx.fill();
        }
      }
      break;
    }

    case "spray-stencil": {
      const totalDots = Math.floor(ep * 2200);
      for (let i = 0; i < totalDots; i++) {
        const sweepU = (i / 2200) * 1.08;
        const pass = i % 2 === 0 ? sweepU : 1 - sweepU * 0.85;
        const cx = w * (-0.02 + Math.min(1.04, Math.max(-0.02, pass)) * 1.04);
        const jitterX = (hash(i * 3.1) - 0.5) * w * 0.18;
        const jitterY = (hash(i * 7.7) - 0.5) * h * 0.96;
        const r = 8 + hash(i * 11.3) * 24;
        mctx.beginPath();
        mctx.ellipse(cx + jitterX, h * 0.5 + jitterY, r * 0.8, r * 1.2, KAISHOU_SLANT_RAD, 0, Math.PI * 2);
        mctx.fill();
      }
      break;
    }

    case "diagonal-slash": {
      // Slashes follow Kaishou's exact forward slant (top-right -> bottom-left)
      const slashes = 6;
      const dx = -Math.tan(KAISHOU_SLANT_RAD) * (h * 1.35);
      for (let s = 0; s < slashes; s++) {
        const sp = easeOutCubic(Math.max(0, Math.min(1, p * 2.2 - s * 0.22)));
        if (sp <= 0) continue;
        const x0 = w * (0.04 + s * 0.21) - dx * 0.5;
        const y0 = -h * 0.15;
        const x1 = x0 + dx * sp;
        const y1 = y0 + h * 1.35 * sp;
        mctx.lineWidth = w * 0.26;
        mctx.beginPath();
        mctx.moveTo(x0, y0);
        mctx.lineTo(x1, y1);
        mctx.stroke();
      }
      break;
    }

    case "charcoal-rub": {
      // Zig-zag strokes tilted at Kaishou's +20 deg angle with full vertical overscan
      const strokes = 20;
      const activeStrokes = ep * strokes;
      const dx = Math.tan(KAISHOU_SLANT_RAD) * (h * 1.2);
      mctx.lineWidth = Math.max(36, w / 11);
      mctx.beginPath();
      for (let i = 0; i <= Math.floor(activeStrokes); i++) {
        const frac = i === Math.floor(activeStrokes) ? activeStrokes - i : 1;
        const xMid = -w * 0.04 + (i / strokes) * w * 1.08;
        const down = i % 2 === 0;
        const xStart = down ? xMid + dx * 0.5 : xMid - dx * 0.5;
        const yStart = down ? -h * 0.1 : h * 1.1;
        const xEnd = down ? xMid - dx * 0.5 : xMid + dx * 0.5;
        const yEnd = down ? h * 1.1 : -h * 0.1;
        const cx = xStart + (xEnd - xStart) * frac;
        const cy = yStart + (yEnd - yStart) * frac;
        if (i === 0) mctx.moveTo(xStart, yStart);
        mctx.lineTo(cx, cy);
      }
      mctx.stroke();
      break;
    }

    case "liquid-drip": {
      const cols = 38;
      const colW = (w * 1.12) / cols;
      const dx = -Math.tan(KAISHOU_SLANT_RAD) * (h * 1.2);
      for (let c = 0; c < cols; c++) {
        const speed = 0.8 + hash(c * 9.1) * 0.7;
        const delay = hash(c * 4.3) * 0.2;
        const dp = easeOutCubic(Math.max(0, Math.min(1, ((p - delay) / (1 - delay)) * speed)));
        const x0 = -w * 0.06 + c * colW - dx * 0.5;
        const y0 = -h * 0.1;
        const x1 = x0 + dx * dp;
        const y1 = y0 + h * 1.25 * dp;
        mctx.lineWidth = colW * 1.35;
        mctx.beginPath();
        mctx.moveTo(x0, y0);
        mctx.lineTo(x1, y1);
        mctx.stroke();
      }
      break;
    }
  }

  // Smooth final saturation lock (p: 0.90 -> 1.0) so 100% of every glyph is guaranteed solid
  if (p > 0.9) {
    mctx.globalAlpha = Math.min(1, (p - 0.9) / 0.1);
    mctx.fillRect(0, 0, w, h);
    mctx.globalAlpha = 1;
  }
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  flipX = false,
  flipY = false,
  alpha = 1,
) {
  if (img.naturalWidth <= 0 || img.naturalHeight <= 0) return;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * 1.04;
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
  ctx.restore();
}

export function renderBrushPreloaderFrame({
  ctx,
  textCanvas,
  maskCanvas,
  w,
  h,
  p,
  t,
  conceptId,
  showCassette,
  cassetteImg,
  bgImg = null,
  bgImgs,
  grainSettings,
  useBrushMask = false,
  showSoundbars = true,
  textOpacity,
  exitP = 0,
}: BrushFrameParams) {
  const clampedExit = Math.max(0, Math.min(1, exitP));
  const exitGravityDrop = grainSettings?.exitGravityDrop ?? DEFAULT_PRELOADER_GRAIN.exitGravityDrop;
  const exitBrushWipe = grainSettings?.exitBrushWipe ?? DEFAULT_PRELOADER_GRAIN.exitBrushWipe;
  const exitFallTiltDeg = grainSettings?.exitFallTiltDeg ?? DEFAULT_PRELOADER_GRAIN.exitFallTiltDeg;
  const exitCurtainDelay = Math.max(
    0,
    Math.min(0.75, grainSettings?.exitCurtainDelay ?? DEFAULT_PRELOADER_GRAIN.exitCurtainDelay),
  );
  const exitBlurMaxPx = Math.max(
    0,
    Math.min(48, grainSettings?.exitBlurMaxPx ?? DEFAULT_PRELOADER_GRAIN.exitBlurMaxPx),
  );
  const exitEaseMode = grainSettings?.exitEase ?? DEFAULT_PRELOADER_GRAIN.exitEase;
  const curtainRaw =
    clampedExit <= 0
      ? 0
      : exitBrushWipe
        ? Math.min(1, clampedExit / 0.22)
        : exitGravityDrop
          ? Math.max(
              0,
              Math.min(1, (clampedExit - exitCurtainDelay) / Math.max(0.15, 1 - exitCurtainDelay)),
            )
          : clampedExit;
  const curtainAlpha = 1 - applyExitEase(exitEaseMode, curtainRaw);

  const grainOpacity = grainSettings?.grainOpacity ?? DEFAULT_PRELOADER_GRAIN.grainOpacity;
  const grainFps = Math.max(0, grainSettings?.grainFps ?? DEFAULT_PRELOADER_GRAIN.grainFps);
  const flickerAmount = grainSettings?.flickerAmount ?? DEFAULT_PRELOADER_GRAIN.flickerAmount;
  const crossfade = grainSettings?.crossfade ?? DEFAULT_PRELOADER_GRAIN.crossfade;
  const bg2Mix = grainSettings?.bg2Mix ?? DEFAULT_PRELOADER_GRAIN.bg2Mix;
  const mirrorFlip = grainSettings?.mirrorFlip ?? DEFAULT_PRELOADER_GRAIN.mirrorFlip;
  const bgColor = grainSettings?.bgColor ?? DEFAULT_PRELOADER_GRAIN.bgColor;
  const bgMode = grainSettings?.bgMode ?? DEFAULT_PRELOADER_GRAIN.bgMode;
  const bgOverlayTop = grainSettings?.bgOverlayTop ?? DEFAULT_PRELOADER_GRAIN.bgOverlayTop;
  const bgOverlayBottom = grainSettings?.bgOverlayBottom ?? DEFAULT_PRELOADER_GRAIN.bgOverlayBottom;
  const bgOverlayOpacity =
    grainSettings?.bgOverlayOpacity ?? DEFAULT_PRELOADER_GRAIN.bgOverlayOpacity;
  const bgOverlayBlend = grainSettings?.bgOverlayBlend ?? DEFAULT_PRELOADER_GRAIN.bgOverlayBlend;
  const bgOverlayAngle = grainSettings?.bgOverlayAngle ?? DEFAULT_PRELOADER_GRAIN.bgOverlayAngle;
  const effectiveTextOpacity =
    textOpacity ?? grainSettings?.textOpacity ?? DEFAULT_PRELOADER_GRAIN.textOpacity;

  // 1. Ground backdrop color + overlay + grain + text + years (fades cleanly via curtainAlpha)
  ctx.save();
  ctx.globalAlpha *= curtainAlpha;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  // 2. User-controllable background gradient color overlay (under the film grain so grain stays crisp)
  if (bgOverlayOpacity > 0.001) {
    const rad = ((bgOverlayAngle - 90) * Math.PI) / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    const halfLen = (Math.abs(dx) * w + Math.abs(dy) * h) * 0.5;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const ovGrad = ctx.createLinearGradient(
      cx - dx * halfLen,
      cy - dy * halfLen,
      cx + dx * halfLen,
      cy + dy * halfLen,
    );
    ovGrad.addColorStop(0, bgOverlayTop);
    ovGrad.addColorStop(1, bgOverlayBottom);

    ctx.save();
    ctx.globalCompositeOperation = bgOverlayBlend;
    ctx.globalAlpha *= bgOverlayOpacity;
    ctx.fillStyle = ovGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // 3. Animated analog film-grain frames (screen-blended on top of the gradient so grain never gets buried)
  const readyBgImgs = (bgImgs ?? []).filter(
    (img) => img && img.naturalWidth > 0 && img.naturalHeight > 0,
  );

  const rawPhase = grainFps > 0 ? t * grainFps : 0;
  const frameIdx = Math.floor(rawPhase);
  const flipX = mirrorFlip && grainFps > 0 && ((frameIdx >> 1) & 1) === 1;
  const flipY = mirrorFlip && grainFps > 0 && ((frameIdx >> 2) & 1) === 1;

  if (bgMode !== "solid" && readyBgImgs.length > 0 && grainOpacity > 0.001) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    if (bgMode === "bg1") {
      drawCoverImage(ctx, readyBgImgs[0], w, h, flipX, flipY, grainOpacity);
    } else if (bgMode === "bg2" && readyBgImgs[1]) {
      drawCoverImage(ctx, readyBgImgs[1], w, h, flipX, flipY, bg2Mix * grainOpacity);
    } else if (readyBgImgs.length >= 2) {
      // Blend between a crisp film-gate step (crossfade = 0) and a smooth sine dissolve (crossfade = 1)
      const stepWave = grainFps > 0 && frameIdx % 2 === 1 ? 1 : 0;
      const smoothWave = grainFps > 0 ? 0.5 - 0.5 * Math.cos(rawPhase * Math.PI) : 0;
      const wave = stepWave * (1 - crossfade) + smoothWave * crossfade;

      // Dark film base (bg1) shifts orientation subtly on each frame for constant analog grain
      drawCoverImage(
        ctx,
        readyBgImgs[0],
        w,
        h,
        mirrorFlip && grainFps > 0 && (frameIdx & 1) === 1,
        mirrorFlip && grainFps > 0 && ((frameIdx >> 1) & 1) === 1,
        grainOpacity,
      );

      // Layer bg2 dust & fine grain on top with controlled flickerAmount
      const bg2Alpha = bg2Mix * grainOpacity * (0.35 + 0.65 * wave * flickerAmount);
      if (bg2Alpha > 0.002) {
        drawCoverImage(ctx, readyBgImgs[1], w, h, flipX, flipY, bg2Alpha);
      }
    } else {
      drawCoverImage(ctx, readyBgImgs[0], w, h, flipX, flipY, grainOpacity);
    }
    ctx.restore();
  } else if (bgMode !== "solid" && bgImg && bgImg.naturalWidth > 0 && bgImg.naturalHeight > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    drawCoverImage(ctx, bgImg, w, h, false, false, grainOpacity);
    ctx.restore();
  }

  if (useBrushMask) {
    // Build dynamic brush mask on maskCanvas
    const mctx = maskCanvas.getContext("2d");
    if (mctx) {
      const dpr = maskCanvas.width / Math.max(1, w);
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBrushMask(mctx, w, h, p, conceptId);

      // Composite Kaishou text inside the brush mask using source-in
      mctx.globalCompositeOperation = "source-in";
      mctx.drawImage(textCanvas, 0, 0, w, h);
      mctx.globalCompositeOperation = "source-over";

      // Draw the freshly brushed Kaishou "7th Heaven" onto the main canvas at uniform low opacity
      ctx.save();
      ctx.globalAlpha *= effectiveTextOpacity;
      ctx.drawImage(maskCanvas, 0, 0, w, h);
      ctx.restore();
    }
  } else {
    // Static, unmasked Kaishou "7th Heaven" present from frame 0 at uniform low opacity
    ctx.save();
    ctx.globalAlpha *= effectiveTextOpacity;
    ctx.drawImage(textCanvas, 0, 0, w, h);
    ctx.restore();
  }

  // Full-bleed blurred 80s anodized rack faceplate LED soundbars behind the cassette
  if (showSoundbars) {
    const ledSettings =
      typeof window !== "undefined" ? readLed20Settings() : DEFAULT_LED20_SETTINGS;
    renderLed20Style("anodized-rack-faceplate", ctx, w, h, p, t, ledSettings);
  }

  // End curtain backdrop fade layer (years + cassette drop independently with gravity)
  ctx.restore();

  // Years-passing display rendered BEHIND the cassette tape (drops with gravity on exit)
  const clampedP = Math.max(0, Math.min(1, p));
  const eraOffsetY = grainSettings?.eraOffsetY ?? DEFAULT_PRELOADER_GRAIN.eraOffsetY;
  const eraScale = Math.max(0.4, Math.min(5, grainSettings?.eraScale ?? DEFAULT_PRELOADER_GRAIN.eraScale));
  const eraOpacity = Math.max(0, Math.min(1, grainSettings?.eraOpacity ?? DEFAULT_PRELOADER_GRAIN.eraOpacity));
  const eraCassetteScale = Math.max(
    0.4,
    Math.min(1.6, grainSettings?.cassetteScale ?? DEFAULT_PRELOADER_GRAIN.cassetteScale),
  );
  const refCassetteW = Math.min(640, w * 0.82, h * 0.66 * (1024 / 680)) * eraCassetteScale;
  const refCassetteH = refCassetteW * (680 / 1024);
  const cassetteBottom = h * 0.48 + refCassetteH * 0.5;
  const baseEraY = Math.min(h - 48, Math.max(cassetteBottom + 24, (cassetteBottom + (h - 32)) * 0.5));
  const eraY = baseEraY + eraOffsetY;
  const { family: eraFontFamily } = resolvePreloaderFontFamily(
    grainSettings?.textFont ?? DEFAULT_PRELOADER_GRAIN.textFont,
  );

  let eraAlpha = eraOpacity;
  let eraFallX = 0;
  let eraFallY = 0;
  let eraFallRot = 0;
  let eraExitBlurPx = 0;

  if (clampedExit > 0) {
    if (exitGravityDrop) {
      // Lighter object: releases immediately ahead of the heavier cassette with a brisker cubic fall & opposite drift
      const eraExitP = Math.min(1, clampedExit / 0.72);
      const eraG = eraExitP * eraExitP * eraExitP;
      eraFallY = h * 0.92 * eraG;
      eraFallX = -w * 0.055 * Math.sign(exitFallTiltDeg || 1) * (eraExitP * eraExitP);
      eraFallRot = ((-exitFallTiltDeg * 0.9 * Math.PI) / 180) * (eraExitP * eraExitP);
      const fallFade = Math.max(0, 1 - Math.pow(eraExitP, 1.25));
      eraAlpha *= fallFade;
      eraExitBlurPx = eraExitP * eraExitP * exitBlurMaxPx;
    } else {
      eraAlpha *= curtainAlpha;
    }
  }

  if (eraAlpha > 0.005) {
    ctx.save();
    ctx.globalAlpha *= eraAlpha;
    if (eraExitBlurPx > 0.25) {
      ctx.filter = `blur(${eraExitBlurPx.toFixed(1)}px)`;
    }
    ctx.translate(w * 0.5 + eraFallX, eraY + eraFallY);
    if (eraFallRot !== 0) {
      ctx.rotate(eraFallRot);
    }
    ctx.scale(eraScale, eraScale);
    ctx.translate(-w * 0.5, -eraY);
    renderPreloaderEra(
      ctx,
      w,
      eraY,
      clampedP,
      t,
      eraFontFamily,
      grainSettings?.eraStyle ?? DEFAULT_PRELOADER_GRAIN.eraStyle,
    );
    ctx.restore();
  }

  // Cut-out 80s cassette glides in ON TOP of the backdrop & years text, then drops with gravity on exit
  if (showCassette) {
    const glideDelay = Math.max(
      0,
      Math.min(0.6, grainSettings?.glideDelay ?? DEFAULT_PRELOADER_GRAIN.glideDelay),
    );
    const glideDuration = Math.max(
      0.1,
      Math.min(0.95, grainSettings?.glideDuration ?? DEFAULT_PRELOADER_GRAIN.glideDuration),
    );
    const glideFromX = grainSettings?.glideFromX ?? DEFAULT_PRELOADER_GRAIN.glideFromX;
    const glideFromY = grainSettings?.glideFromY ?? DEFAULT_PRELOADER_GRAIN.glideFromY;
    const glideAngleDeg = grainSettings?.glideAngleDeg ?? DEFAULT_PRELOADER_GRAIN.glideAngleDeg;
    const glideStartScale =
      grainSettings?.glideStartScale ?? DEFAULT_PRELOADER_GRAIN.glideStartScale;
    const glideEase = grainSettings?.glideEase ?? DEFAULT_PRELOADER_GRAIN.glideEase;
    const cassetteScale = Math.max(
      0.4,
      Math.min(1.6, grainSettings?.cassetteScale ?? DEFAULT_PRELOADER_GRAIN.cassetteScale),
    );
    const focusBlurMaxPx = Math.max(
      0,
      Math.min(48, grainSettings?.focusBlurMaxPx ?? DEFAULT_PRELOADER_GRAIN.focusBlurMaxPx),
    );
    const reelSpeed = Math.max(
      0,
      Math.min(10, grainSettings?.reelSpeed ?? DEFAULT_PRELOADER_GRAIN.reelSpeed),
    );
    const tapeSwapSpeed = Math.max(
      0.2,
      Math.min(8, grainSettings?.tapeSwapSpeed ?? DEFAULT_PRELOADER_GRAIN.tapeSwapSpeed),
    );
    const tapeSwapStart = Math.max(
      0,
      Math.min(0.85, grainSettings?.tapeSwapStart ?? DEFAULT_PRELOADER_GRAIN.tapeSwapStart),
    );
    const tapeSwapCrossfade = Math.max(
      0,
      Math.min(1, grainSettings?.tapeSwapCrossfade ?? DEFAULT_PRELOADER_GRAIN.tapeSwapCrossfade),
    );

    const tapeRaw = Math.max(0, Math.min(1, (p - glideDelay) / glideDuration));
    if (tapeRaw > 0) {
      const tapeEnter = applyGlideEase(glideEase, tapeRaw);
      const inv = 1 - tapeEnter;
      // Focus Glide: optical rack-focus blur (focusBlurMaxPx -> 0px) + subtle lens-pull scale as the tape glides in
      const focusPull = glideStartScale === 1 ? 1.08 : glideStartScale;
      const scale = 1 + inv * (focusPull - 1);
      const baseW = Math.min(640, w * 0.82, h * 0.66 * (1024 / 680)) * cassetteScale;
      const baseH = baseW * (680 / 1024);
      let cx = w * 0.5 + inv * (w * glideFromX);
      let cy = h * 0.48 + inv * (h * glideFromY);
      let rot = inv * ((glideAngleDeg * Math.PI) / 180);
      let alpha = Math.min(1, tapeRaw * 2.1);
      let focusBlurPx = inv * inv * focusBlurMaxPx;

      if (clampedExit > 0) {
        if (exitGravityDrop) {
          // Heavier object: slight inertia delay (~14%) after the year text drops, then unhook lift -> heavy gravity freefall
          const tapeExitP = Math.max(0, Math.min(1, (clampedExit - 0.14) / 0.86));
          if (tapeExitP > 0) {
            const g = tapeExitP * tapeExitP;
            const releaseLift =
              -h * 0.026 * Math.sin(Math.min(1, tapeExitP * 3.2) * Math.PI);
            const fallY = releaseLift + h * 1.18 * g;
            const fallX = w * 0.05 * Math.sign(exitFallTiltDeg || 1) * g;
            const fallRot = ((exitFallTiltDeg * Math.PI) / 180) * g;
            const fallAlpha = Math.max(0, 1 - Math.pow(tapeExitP, 1.45));

            cx += fallX;
            cy += fallY;
            rot += fallRot;
            alpha *= fallAlpha;
            focusBlurPx += g * exitBlurMaxPx;
          }
        } else {
          alpha *= curtainAlpha;
        }
      }

      if (alpha > 0.004) {
        ctx.save();
        if (focusBlurPx > 0.25) {
          ctx.filter = `blur(${focusBlurPx.toFixed(1)}px)`;
        }
        drawCassetteSprite(
          ctx,
          cassetteImg,
          cx,
          cy,
          baseW * scale,
          baseH * scale,
          rot,
          alpha,
          0,
          t * reelSpeed,
          clampedP,
          tapeSwapSpeed,
          tapeSwapCrossfade,
          tapeSwapStart,
        );
        ctx.restore();
      }
    }
  }

  // Foreground Canvas 16mm film dust, hair fibers & vertical projector scratches ON TOP of cassette
  const topGrainMode = grainSettings?.topGrainMode ?? DEFAULT_PRELOADER_GRAIN.topGrainMode;
  const topGrainOpacity = Math.max(
    0,
    Math.min(1, grainSettings?.topGrainOpacity ?? DEFAULT_PRELOADER_GRAIN.topGrainOpacity),
  );
  const topGrainScratches = Math.max(
    0,
    Math.min(1, grainSettings?.topGrainScratches ?? DEFAULT_PRELOADER_GRAIN.topGrainScratches),
  );
  if (
    (topGrainMode === "canvas-16mm-dust" || topGrainMode === "canvas-heavy-grunge") &&
    topGrainOpacity > 0.01 &&
    curtainAlpha > 0.02
  ) {
    renderCanvasTopFilmGrain(
      ctx,
      w,
      h,
      t,
      grainFps > 0 ? grainFps : 14,
      topGrainMode === "canvas-heavy-grunge",
      topGrainOpacity * curtainAlpha,
      topGrainScratches,
    );
  }
}

function renderCanvasTopFilmGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  fps: number,
  heavy: boolean,
  opacity: number,
  scratchDensity: number,
) {
  const frame = Math.floor(t * Math.max(4, fps));
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha *= opacity;

  // 1. Crisp white 16mm dust specks (varied sizes, seeded per frame)
  const speckCount = heavy ? 150 : 85;
  for (let i = 0; i < speckCount; i++) {
    const seed = frame * 313 + i * 17.3;
    const x = hash(seed) * w;
    const y = hash(seed + 1.7) * h;
    const r = hash(seed + 3.1) > 0.88 ? 1.4 + hash(seed + 4.9) * 1.6 : 0.55 + hash(seed + 4.9) * 0.85;
    const a = 0.25 + hash(seed + 6.3) * 0.7;
    ctx.fillStyle = `rgba(246, 243, 252, ${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Curved projector hair fibers (occasional per frame)
  const hairCount = Math.round((heavy ? 7 : 4) * scratchDensity);
  ctx.strokeStyle = "rgba(246, 243, 252, 0.55)";
  ctx.lineWidth = 0.85;
  for (let i = 0; i < hairCount; i++) {
    const seed = frame * 719 + i * 29.1;
    if (hash(seed) > 0.55) continue;
    const x0 = hash(seed + 2.1) * w;
    const y0 = hash(seed + 3.7) * h;
    const len = 10 + hash(seed + 5.3) * 28;
    const ang = hash(seed + 7.1) * Math.PI * 2;
    const cx = x0 + Math.cos(ang + 0.6) * len * 0.5;
    const cy = y0 + Math.sin(ang + 0.6) * len * 0.5;
    const x1 = x0 + Math.cos(ang) * len;
    const y1 = y0 + Math.sin(ang) * len;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
  }

  // 3. Thin vertical projector scratches (slow horizontal drift + flicker)
  const scratchCount = Math.round((heavy ? 5 : 3) * scratchDensity);
  for (let i = 0; i < scratchCount; i++) {
    const slowBucket = Math.floor(t * (2.5 + i * 1.1));
    const seed = slowBucket * 97 + i * 53.7;
    if (hash(seed) > 0.68) continue;
    const jitter = (hash(frame * 19 + i * 7) - 0.5) * 4;
    const sx = hash(seed + 4.3) * w + jitter;
    const alpha = (heavy ? 0.24 : 0.16) * (0.4 + hash(frame * 13 + i) * 0.6);
    ctx.fillStyle = `rgba(246, 243, 252, ${alpha.toFixed(2)})`;
    ctx.fillRect(sx, 0, hash(seed + 8.1) > 0.7 ? 1.5 : 1, h);
  }

  // 4. Subtle projector exposure flicker + gate vignette in heavy mode
  if (heavy) {
    const flicker = (hash(frame * 41.7) - 0.5) * 0.06;
    if (flicker > 0) {
      ctx.fillStyle = `rgba(246, 243, 252, ${flicker.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.globalCompositeOperation = "source-over";
    const vig = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.34,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.72,
    );
    vig.addColorStop(0, "rgba(11, 9, 18, 0)");
    vig.addColorStop(1, "rgba(11, 9, 18, 0.55)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}

const START_YEAR = 1985;
const END_YEAR = 2026;
const YEAR_SPAN = END_YEAR - START_YEAR;

function renderPreloaderEra(
  ctx: CanvasRenderingContext2D,
  w: number,
  eraY: number,
  p: number,
  t: number,
  headingFamily: string,
  style: PreloaderEraStyle,
) {
  const yearFloat = START_YEAR + p * YEAR_SPAN;
  const currentYear = Math.min(END_YEAR, Math.floor(yearFloat));
  const monoFont = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

  ctx.save();

  switch (style) {
    case "odometer": {
      const digitH = Math.max(30, Math.min(44, Math.round(w * 0.036)));
      const digitW = Math.round(digitH * 0.78);
      const gap = 6;
      const totalW = digitW * 4 + gap * 3;
      const startX = w * 0.5 - totalW * 0.5;
      const yearStr = String(currentYear).padStart(4, "0");
      const nextStr = String(Math.min(END_YEAR, currentYear + 1)).padStart(4, "0");
      const frac = currentYear < END_YEAR ? yearFloat - Math.floor(yearFloat) : 0;
      const roll = frac > 0.7 ? (frac - 0.7) / 0.3 : 0;
      const smoothRoll = roll * roll * (3 - 2 * roll);

      // Outer housing
      ctx.fillStyle = "#16121f";
      ctx.strokeStyle = "rgba(155, 125, 255, 0.38)";
      ctx.lineWidth = 1;
      ctx.fillRect(startX - 10, eraY - digitH * 0.5 - 8, totalW + 20, digitH + 16);
      ctx.strokeRect(startX - 10, eraY - digitH * 0.5 - 8, totalW + 20, digitH + 16);

      ctx.font = `800 ${Math.round(digitH * 0.74)}px ${headingFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 0; i < 4; i++) {
        const dx = startX + i * (digitW + gap);
        const dy = eraY - digitH * 0.5;
        const changing = yearStr[i] !== nextStr[i];
        const offset = changing ? smoothRoll * digitH : 0;

        ctx.save();
        ctx.beginPath();
        ctx.rect(dx, dy, digitW, digitH);
        ctx.clip();

        ctx.fillStyle = "#0b0912";
        ctx.fillRect(dx, dy, digitW, digitH);

        ctx.fillStyle = i >= 2 ? "#ffe11a" : "#f6f3fc";
        ctx.fillText(yearStr[i], dx + digitW * 0.5, eraY - offset);
        if (changing && offset > 0.5) {
          ctx.fillText(nextStr[i], dx + digitW * 0.5, eraY + digitH - offset);
        }

        // Top/bottom drum shading
        const drumGrad = ctx.createLinearGradient(0, dy, 0, dy + digitH);
        drumGrad.addColorStop(0, "rgba(11, 9, 18, 0.72)");
        drumGrad.addColorStop(0.25, "rgba(11, 9, 18, 0)");
        drumGrad.addColorStop(0.75, "rgba(11, 9, 18, 0)");
        drumGrad.addColorStop(1, "rgba(11, 9, 18, 0.72)");
        ctx.fillStyle = drumGrad;
        ctx.fillRect(dx, dy, digitW, digitH);
        ctx.restore();
      }

      ctx.font = `700 10px ${monoFont}`;
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(155, 125, 255, 0.85)";
      ctx.fillText("EST. 1985  //  LIVE ARCHIVE", w * 0.5, eraY + digitH * 0.5 + 20);
      break;
    }

    case "radio-dial": {
      const trackW = Math.min(540, w * 0.84);
      const leftX = w * 0.5 - trackW * 0.5;
      const needleX = leftX + p * trackW;
      const milestones = [1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2026];
      const milestoneSet = new Set(milestones);

      // Rail line
      ctx.fillStyle = "rgba(155, 125, 255, 0.28)";
      ctx.fillRect(leftX, eraY, trackW, 2);

      // Active violet trail
      ctx.fillStyle = "#5b2ee6";
      ctx.fillRect(leftX, eraY, p * trackW, 2);

      // Fine ticks for every year
      for (let yr = START_YEAR; yr <= END_YEAR; yr++) {
        const tx = leftX + ((yr - START_YEAR) / YEAR_SPAN) * trackW;
        const isMajor = milestoneSet.has(yr);
        const passed = yr <= currentYear;
        ctx.fillStyle = passed
          ? isMajor
            ? "#ffe11a"
            : "rgba(155, 125, 255, 0.65)"
          : "rgba(246, 243, 252, 0.22)";
        ctx.fillRect(tx - 0.5, eraY - (isMajor ? 10 : 5), 1.5, isMajor ? 20 : 10);
      }

      // Milestone year labels
      ctx.font = `700 11px ${monoFont}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (const yr of milestones) {
        const tx = leftX + ((yr - START_YEAR) / YEAR_SPAN) * trackW;
        const near = Math.abs(yr - yearFloat) < 2.2;
        ctx.fillStyle = near
          ? "#ffe11a"
          : yr <= currentYear
            ? "rgba(246, 243, 252, 0.82)"
            : "rgba(246, 243, 252, 0.28)";
        ctx.fillText(String(yr), tx, eraY + 14);
      }

      // Sweeping gold needle + floating current year pill above
      ctx.fillStyle = "#ffe11a";
      ctx.fillRect(needleX - 1.5, eraY - 18, 3, 30);
      ctx.font = `800 16px ${headingFamily}`;
      ctx.textBaseline = "bottom";
      ctx.fillText(String(currentYear), needleX, eraY - 22);
      break;
    }

    case "tape-strip": {
      const stripW = Math.min(560, w * 0.88);
      const spacing = 74;
      const leftX = w * 0.5 - stripW * 0.5;

      ctx.save();
      ctx.beginPath();
      ctx.rect(leftX, eraY - 30, stripW, 60);
      ctx.clip();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const minVis = Math.max(START_YEAR, Math.floor(yearFloat) - 5);
      const maxVis = Math.min(END_YEAR, Math.ceil(yearFloat) + 5);

      for (let yr = minVis; yr <= maxVis; yr++) {
        const delta = yr - yearFloat;
        const x = w * 0.5 + delta * spacing;
        const dist = Math.abs(delta);
        const edgeFade = Math.max(0, 1 - Math.abs(x - w * 0.5) / (stripW * 0.5));
        const isCenter = dist < 0.5;
        const size = Math.round(isCenter ? 28 - dist * 10 : 17);

        ctx.font = `${isCenter ? 900 : 700} ${size}px ${headingFamily}`;
        ctx.globalAlpha = Math.max(0.08, edgeFade * (isCenter ? 1 : 0.55));
        ctx.fillStyle = isCenter ? "#ffe11a" : "#f6f3fc";
        ctx.fillText(String(yr), x, eraY);
      }

      ctx.restore();

      // Fixed center gold hairline reticle
      ctx.fillStyle = "#ffe11a";
      ctx.fillRect(w * 0.5 - 1, eraY - 28, 2, 7);
      ctx.fillRect(w * 0.5 - 1, eraY + 21, 2, 7);
      break;
    }

    case "split-flap": {
      const cardH = Math.max(36, Math.min(50, Math.round(w * 0.04)));
      const cardW = Math.round(cardH * 0.78);
      const gap = 8;
      const totalW = cardW * 4 + gap * 3;
      const startX = w * 0.5 - totalW * 0.5;
      const str = String(currentYear).padStart(4, "0");
      const frac = currentYear < END_YEAR ? yearFloat - Math.floor(yearFloat) : 0;
      const flipPulse = frac < 0.25 ? Math.sin((frac / 0.25) * Math.PI) : 0;

      ctx.font = `900 ${Math.round(cardH * 0.68)}px ${headingFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 0; i < 4; i++) {
        const cx = startX + i * (cardW + gap);
        const cy = eraY - cardH * 0.5;

        // Card body
        ctx.fillStyle = "#16121f";
        ctx.fillRect(cx, cy, cardW, cardH);
        ctx.strokeStyle = i >= 2 ? "rgba(255, 225, 26, 0.45)" : "rgba(155, 125, 255, 0.35)";
        ctx.lineWidth = 1;
        ctx.strokeRect(cx, cy, cardW, cardH);

        // Digit with subtle vertical flap squash on tick
        ctx.save();
        ctx.translate(cx + cardW * 0.5, eraY);
        if (i === 3 && flipPulse > 0) {
          ctx.scale(1, 1 - flipPulse * 0.22);
        }
        ctx.fillStyle = i >= 2 ? "#ffe11a" : "#f6f3fc";
        ctx.fillText(str[i], 0, 1);
        ctx.restore();

        // Center split hinge line
        ctx.fillStyle = "#0b0912";
        ctx.fillRect(cx, eraY - 1, cardW, 2);
      }
      break;
    }

    case "big-stamp": {
      const bigSize = Math.max(32, Math.min(54, Math.round(w * 0.044)));
      ctx.font = `900 ${bigSize}px ${headingFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffe11a";
      ctx.fillText(String(currentYear), w * 0.5, eraY);
      break;
    }

    case "decade-brush": {
      const decades = ["80s", "90s", "00s", "10s", "20s", "2026"];
      const activeIdx = Math.min(decades.length - 1, Math.floor(p * decades.length));
      const slotW = Math.min(480, w * 0.86) / decades.length;
      const startX = w * 0.5 - (slotW * decades.length) * 0.5 + slotW * 0.5;
      const fontSize = Math.max(15, Math.min(24, Math.round(w * 0.02)));

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Sliding painted gold brush block behind active decade
      const activeX = startX + activeIdx * slotW;
      const bw = slotW * 0.86;
      const bh = fontSize + 14;
      ctx.save();
      ctx.translate(activeX, eraY);
      ctx.rotate(-0.04);
      ctx.fillStyle = "#ffe11a";
      ctx.beginPath();
      ctx.moveTo(-bw * 0.52, -bh * 0.46);
      ctx.lineTo(bw * 0.5, -bh * 0.52);
      ctx.lineTo(bw * 0.54, bh * 0.45);
      ctx.lineTo(-bw * 0.48, bh * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      for (let i = 0; i < decades.length; i++) {
        const ex = startX + i * slotW;
        const isCurrent = i === activeIdx;
        const isPassed = i < activeIdx;
        ctx.font = `${isCurrent ? 900 : 700} ${fontSize}px ${headingFamily}`;
        ctx.fillStyle = isCurrent
          ? "#0b0912"
          : isPassed
            ? "#f6f3fc"
            : "rgba(246, 243, 252, 0.3)";
        ctx.fillText(decades[i], ex, eraY);
      }
      break;
    }

    case "vhs-timecode": {
      const tenure = Math.max(1, currentYear - START_YEAR + 1);
      const blinkOn = Math.floor(t * 4) % 2 === 0;
      const text = `PLAY ▶   ${currentYear}   //   YR ${String(tenure).padStart(2, "0")} OF 42`;
      const fontSize = Math.max(13, Math.min(18, Math.round(w * 0.015)));

      ctx.font = `700 ${fontSize}px ${monoFont}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const tw = ctx.measureText(text).width;
      const boxW = tw + 44;
      const boxH = fontSize + 20;

      ctx.fillStyle = "rgba(22, 18, 31, 0.9)";
      ctx.strokeStyle = "rgba(155, 125, 255, 0.45)";
      ctx.lineWidth = 1;
      ctx.fillRect(w * 0.5 - boxW * 0.5, eraY - boxH * 0.5, boxW, boxH);
      ctx.strokeRect(w * 0.5 - boxW * 0.5, eraY - boxH * 0.5, boxW, boxH);

      // Blinking gold indicator dot
      if (blinkOn) {
        ctx.fillStyle = "#ffe11a";
        ctx.beginPath();
        ctx.arc(w * 0.5 - boxW * 0.5 + 14, eraY, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "#f6f3fc";
      ctx.fillText(text, w * 0.5 + 6, eraY);
      break;
    }

    case "film-sprocket": {
      const stripW = Math.min(560, w * 0.88);
      const stripH = 48;
      const leftX = w * 0.5 - stripW * 0.5;
      const topY = eraY - stripH * 0.5;
      const frames = [1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2026];
      const frameW = 86;
      const progressIdx = p * (frames.length - 1);

      ctx.save();
      ctx.beginPath();
      ctx.rect(leftX, topY, stripW, stripH);
      ctx.clip();

      ctx.fillStyle = "#16121f";
      ctx.fillRect(leftX, topY, stripW, stripH);

      // Scrolling sprocket holes top & bottom
      const holeOffset = (p * frameW * (frames.length - 1)) % 18;
      ctx.fillStyle = "#0b0912";
      for (let hx = leftX - 18; hx < leftX + stripW + 18; hx += 18) {
        ctx.fillRect(hx - holeOffset, topY + 4, 8, 5);
        ctx.fillRect(hx - holeOffset, topY + stripH - 9, 8, 5);
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 0; i < frames.length; i++) {
        const fx = w * 0.5 + (i - progressIdx) * frameW;
        const isCenter = Math.abs(i - progressIdx) < 0.5;

        // Frame divider
        ctx.strokeStyle = isCenter ? "#ffe11a" : "rgba(155, 125, 255, 0.25)";
        ctx.lineWidth = isCenter ? 1.5 : 1;
        ctx.strokeRect(fx - frameW * 0.44, topY + 12, frameW * 0.88, stripH - 24);

        ctx.font = `${isCenter ? 900 : 700} ${isCenter ? 16 : 13}px ${headingFamily}`;
        ctx.fillStyle = isCenter ? "#ffe11a" : "rgba(246, 243, 252, 0.55)";
        ctx.fillText(String(frames[i]), fx, eraY);
      }

      ctx.restore();

      // Subtle frame border
      ctx.strokeStyle = "rgba(155, 125, 255, 0.3)";
      ctx.lineWidth = 1;
      ctx.strokeRect(leftX, topY, stripW, stripH);
      break;
    }

    case "arc-dial": {
      const r = Math.min(180, w * 0.26);
      const cx = w * 0.5;
      const cy = eraY + r * 0.82;
      const startAng = Math.PI * 1.2;
      const endAng = Math.PI * 1.8;
      const curAng = startAng + p * (endAng - startAng);

      // Base arc
      ctx.strokeStyle = "rgba(155, 125, 255, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startAng, endAng);
      ctx.stroke();

      // Active violet -> gold arc
      ctx.strokeStyle = "#5b2ee6";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startAng, curAng);
      ctx.stroke();

      // Ticks along arc
      const ticks = 16;
      for (let i = 0; i <= ticks; i++) {
        const a = startAng + (i / ticks) * (endAng - startAng);
        const passed = a <= curAng + 0.001;
        const len = i % 4 === 0 ? 10 : 5;
        ctx.strokeStyle = passed ? "#ffe11a" : "rgba(246, 243, 252, 0.25)";
        ctx.lineWidth = i % 4 === 0 ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - len), cy + Math.sin(a) * (r - len));
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }

      // Gold needle tip
      const nx = cx + Math.cos(curAng) * r;
      const ny = cy + Math.sin(curAng) * r;
      ctx.fillStyle = "#ffe11a";
      ctx.beginPath();
      ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Endpoint labels + center active year
      ctx.font = `700 10px ${monoFont}`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(246, 243, 252, 0.55)";
      ctx.textAlign = "right";
      ctx.fillText("1985", cx + Math.cos(startAng) * (r + 12), cy + Math.sin(startAng) * (r + 12));
      ctx.textAlign = "left";
      ctx.fillText("2026", cx + Math.cos(endAng) * (r + 12), cy + Math.sin(endAng) * (r + 12));

      ctx.font = `900 28px ${headingFamily}`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffe11a";
      ctx.fillText(String(currentYear), cx, eraY + 12);
      break;
    }

    case "era-dots":
    default: {
      const eras = ["80s", "90s", "2000", "2010", "2015", "2020", "2026"];
      const activeEraIdx = Math.min(eras.length - 1, Math.floor(p * eras.length));
      const eraFontSize = Math.max(13, Math.min(22, Math.round(w * 0.018)));
      const eraSlotW = Math.min(560, w * 0.88) / eras.length;
      const eraStartX = w * 0.5 - (eraSlotW * eras.length) * 0.5 + eraSlotW * 0.5;

      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      for (let i = 0; i < eras.length; i++) {
        const ex = eraStartX + i * eraSlotW;
        const isCurrent = i === activeEraIdx;
        const isPassed = i < activeEraIdx;

        ctx.font = `${isCurrent ? 800 : 700} ${isCurrent ? Math.round(eraFontSize * 1.18) : eraFontSize}px ${headingFamily}`;
        if (isCurrent) {
          ctx.fillStyle = "#ffe11a";
        } else if (isPassed) {
          ctx.fillStyle = "#f6f3fc";
        } else {
          ctx.fillStyle = "rgba(246, 243, 252, 0.28)";
        }
        ctx.fillText(eras[i], ex, eraY);

        if (isCurrent) {
          const tw = ctx.measureText(eras[i]).width;
          ctx.fillStyle = "#ffe11a";
          ctx.fillRect(ex - tw * 0.5, eraY + eraFontSize * 0.68, tw, 2);
        }

        if (i < eras.length - 1) {
          ctx.fillStyle = isPassed ? "rgba(255, 225, 26, 0.55)" : "rgba(246, 243, 252, 0.22)";
          ctx.fillRect(ex + eraSlotW * 0.5 - 1.5, eraY - 1.5, 3, 3);
        }
      }
      break;
    }
  }

  ctx.restore();
}

