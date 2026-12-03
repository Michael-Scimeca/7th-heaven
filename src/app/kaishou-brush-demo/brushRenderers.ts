import { drawCassetteSprite } from "@/app/cassette-preloader-demo/renderers";
import {
  DEFAULT_LED20_SETTINGS,
  readLed20Settings,
  renderLed20Style,
} from "@/app/preloader-led-20/led20Renderers";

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
export type GlideEaseMode = "expo" | "quart" | "cubic" | "back" | "linear";

export interface PreloaderGrainSettings {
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

export const PRELOADER_GRAIN_STORAGE_KEY = "7h_preloader_grain_v7";
export const PRELOADER_GRAIN_EVENT = "7h-preloader-grain-change";
export const PRELOADER_PREVIEW_EVENT = "7h-preloader-preview";

export const DEFAULT_PRELOADER_GRAIN: PreloaderGrainSettings = {
  glideFromX: -0.28,
  glideFromY: 0.52,
  glideAngleDeg: -14,
  glideStartScale: 1,
  glideDelay: 0.22,
  glideDuration: 0.5,
  glideEase: "quart",
  grainOpacity: 0.52,
  grainFps: 17,
  flickerAmount: 0.68,
  crossfade: 0.5,
  bg2Mix: 0.2,
  mirrorFlip: false,
  bgColor: "#16121f",
  bgMode: "both",
  bgOverlayTop: "#220674",
  bgOverlayBottom: "#000000",
  bgOverlayOpacity: 1,
  bgOverlayBlend: "overlay",
  bgOverlayAngle: 160,
  textOpacity: 0.31,
  textBlurPx: 5,
  textGradTop: "#b28e0a",
  textGradBottom: "#0c0515",
  textGradTopAlpha: 1,
  textGradBottomAlpha: 1,
  textGradStop: 0.05,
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
  blurPx?: number;
  gradTop?: string;
  gradBottom?: string;
  gradTopAlpha?: number;
  gradBottomAlpha?: number;
  gradStop?: number;
}

/**
 * Renders the full Kaishou "7th Heaven" typography onto an offscreen canvas.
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

  const rootStyle = getComputedStyle(document.documentElement);
  const kaishouFamily =
    rootStyle.getPropertyValue("--font-kaishou").trim() || '"Kaishou", cursive, sans-serif';

  const label = "7th Heaven";
  const refSize = 200;
  tctx.font = `400 ${refSize}px ${kaishouFamily}`;
  const refMetrics = tctx.measureText(label);
  const measured =
    Math.max(
      refMetrics.width,
      (refMetrics.actualBoundingBoxLeft ?? 0) + (refMetrics.actualBoundingBoxRight ?? 0),
    ) || refSize * 5.2;
  const fontSize = Math.min(h * 0.74, ((w * 0.9) / measured) * refSize);

  tctx.font = `400 ${fontSize}px ${kaishouFamily}`;
  tctx.textAlign = "center";
  tctx.textBaseline = "middle";

  // Visually center using true inked bounding box so Kaishou's italic slant never clips the right edge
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
}: BrushFrameParams) {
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

  // 1. Ground backdrop color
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

  // Full-bleed blurred 80s recessed dark-socket LED soundbars behind the cassette
  if (showSoundbars) {
    const ledSettings =
      typeof window !== "undefined" ? readLed20Settings() : DEFAULT_LED20_SETTINGS;
    renderLed20Style("recessed-dark-sockets", ctx, w, h, p, t, ledSettings);
  }

  // Cut-out 80s cassette glides in using user-controllable glide parameters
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

    const tapeRaw = Math.max(0, Math.min(1, (p - glideDelay) / glideDuration));
    if (tapeRaw > 0) {
      const tapeEnter = applyGlideEase(glideEase, tapeRaw);
      const inv = 1 - tapeEnter;
      const scale = 1 + inv * (glideStartScale - 1);
      const baseW = Math.min(640, w * 0.82, h * 0.66 * (962 / 636));
      const baseH = baseW * (636 / 962);
      const cx = w * 0.5 + inv * (w * glideFromX);
      const cy = h * 0.48 + inv * (h * glideFromY);
      const rot = inv * ((glideAngleDeg * Math.PI) / 180);
      const alpha = Math.min(1, tapeRaw * 2.4);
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
        t * 2.6,
      );
    }
  }

  // Full-width edge-to-edge preloader progress bar across the entire bottom of the viewport
  const barW = w;
  const barH = 6;
  const bx = 0;
  const by = h - barH;
  const labelPadX = Math.max(20, Math.min(40, w * 0.03));
  const clampedP = Math.max(0, Math.min(1, p));
  const fillW = barW * clampedP;

  // Era timeline ticker below the cassette: 80s -> 90s -> 2000 -> 2010 -> 2015 -> 2020 -> 2026
  const eras = ["80s", "90s", "2000", "2010", "2015", "2020", "2026"];
  const activeEraIdx = Math.min(eras.length - 1, Math.floor(clampedP * eras.length));
  const refCassetteW = Math.min(640, w * 0.82, h * 0.66 * (962 / 636));
  const refCassetteH = refCassetteW * (636 / 962);
  const cassetteBottom = h * 0.48 + refCassetteH * 0.5;
  const eraY = Math.min(by - 56, Math.max(cassetteBottom + 24, (cassetteBottom + (by - 40)) * 0.5));
  const eraFontSize = Math.max(13, Math.min(22, Math.round(w * 0.018)));
  const headingFamily =
    typeof document !== "undefined"
      ? getComputedStyle(document.documentElement).getPropertyValue("--font-heading").trim() ||
        '"Godthem", "Anton", sans-serif'
      : '"Godthem", "Anton", sans-serif';

  ctx.save();
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  const eraSlotW = Math.min(560, w * 0.88) / eras.length;
  const eraStartX = w * 0.5 - (eraSlotW * eras.length) * 0.5 + eraSlotW * 0.5;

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

    // Crisp gold underline indicator beneath the active era
    if (isCurrent) {
      const tw = ctx.measureText(eras[i]).width;
      ctx.fillStyle = "#ffe11a";
      ctx.fillRect(ex - tw * 0.5, eraY + eraFontSize * 0.68, tw, 2);
    }

    // Subtle separator dot between eras
    if (i < eras.length - 1) {
      ctx.fillStyle = isPassed ? "rgba(255, 225, 26, 0.55)" : "rgba(246, 243, 252, 0.22)";
      ctx.fillRect(ex + eraSlotW * 0.5 - 1.5, eraY - 1.5, 3, 3);
    }
  }
  ctx.restore();

  // Full-width bottom 80s cassette-deck loading bar (sharp 0px corners, violet -> light-violet -> gold)
  ctx.save();
  ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textBaseline = "bottom";
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(246, 243, 252, 0.72)";
  ctx.fillText("SIDE A // LOADING", labelPadX, by - 12);

  ctx.textAlign = "right";
  ctx.fillStyle = "#ffe11a";
  ctx.fillText(`${String(Math.round(clampedP * 100)).padStart(3, "0")}%`, w - labelPadX, by - 12);

  // Full-width track (#16121F + subtle #9B7DFF top hairline)
  ctx.fillStyle = "#16121f";
  ctx.fillRect(bx, by, barW, barH);
  ctx.fillStyle = "rgba(155, 125, 255, 0.25)";
  ctx.fillRect(bx, by, barW, 1);

  // Active gradient fill (#5B2EE6 -> #9B7DFF -> #FFE11A) across the entire viewport width
  if (fillW > 0.5) {
    const barGrad = ctx.createLinearGradient(0, by, barW, by);
    barGrad.addColorStop(0, "#5b2ee6");
    barGrad.addColorStop(0.72, "#9b7dff");
    barGrad.addColorStop(1, "#ffe11a");
    ctx.fillStyle = barGrad;
    ctx.fillRect(bx, by, fillW, barH);

    // Crisp gold leading-edge tick
    ctx.fillStyle = "#ffe11a";
    ctx.fillRect(Math.max(0, fillW - 4), by - 3, 4, barH + 3);
  }

  // Subtle full-width calibration ticks right above the track
  ctx.fillStyle = "rgba(246, 243, 252, 0.14)";
  const tickCount = 40;
  for (let i = 1; i < tickCount; i++) {
    const tx = (barW * i) / tickCount;
    const isMajor = i % 5 === 0;
    ctx.fillRect(tx, by - (isMajor ? 7 : 4), 1, isMajor ? 6 : 3);
  }
  ctx.restore();
}

