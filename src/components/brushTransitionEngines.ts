export type BrushTransitionStyleId =
  | "zigzag-sweep"
  | "vertical-rollers"
  | "katana-cross"
  | "center-split-brush"
  | "ink-flood-bloom"
  | "spray-graffiti"
  | "corner-fan-arc"
  | "liquid-drip-curtain"
  | "tape-ribbon-blinds"
  | "dry-brush-streaks"
  | "spiral-turntable";

export interface BrushTransitionMeta {
  id: BrushTransitionStyleId;
  index: string;
  name: string;
  tagline: string;
}

export const BRUSH_TRANSITION_STYLES: BrushTransitionMeta[] = [
  {
    id: "zigzag-sweep",
    index: "01",
    name: "Two-Tone Zig-Zag Sweep",
    tagline: "Original Untitled.mp4 4-pass angled horizontal bristle zig-zag",
  },
  {
    id: "vertical-rollers",
    index: "02",
    name: "Vertical Painter Rollers",
    tagline: "5 wide vertical bristle passes rolling alternating down & up",
  },
  {
    id: "katana-cross",
    index: "03",
    name: "Diagonal Katana X-Cross",
    tagline: "Crisp +22° and -22° diagonal calligraphy brush slashes crossing the frame",
  },
  {
    id: "center-split-brush",
    index: "04",
    name: "Center-Out Split Brush",
    tagline: "Twin wide bristle brushes sweeping outward from center to both edges",
  },
  {
    id: "ink-flood-bloom",
    index: "05",
    name: "Wet Ink Flood Bloom",
    tagline: "Organic multi-lobe ink blossoms expanding across the viewport",
  },
  {
    id: "spray-graffiti",
    index: "06",
    name: "80s Spray-Can Graffiti",
    tagline: "Atomized spray-paint particles misting back-and-forth into solid halftone",
  },
  {
    id: "corner-fan-arc",
    index: "07",
    name: "Corner Fan-Brush Arc",
    tagline: "Giant wide calligraphy fan pivoting 90° from bottom-left across the screen",
  },
  {
    id: "liquid-drip-curtain",
    index: "08",
    name: "Liquid Paint Drip Curtain",
    tagline: "Uneven gravity-driven paint streams & beads pouring from the top edge",
  },
  {
    id: "tape-ribbon-blinds",
    index: "09",
    name: "Cassette Ribbon Blinds",
    tagline: "10 alternating 80s magnetic-tape bristle strips shooting left & right",
  },
  {
    id: "dry-brush-streaks",
    index: "10",
    name: "Dry-Brush Speed Streaks",
    tagline: "High-velocity staggered rock-poster bristle filaments across the canvas",
  },
  {
    id: "spiral-turntable",
    index: "11",
    name: "Spiral Turntable Brush",
    tagline: "Expanding vinyl-record brush spiral sweeping from center to all corners",
  },
];

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function easeInOutQuad(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

export function createHalftonePattern(
  ctx: CanvasRenderingContext2D,
  baseHex: string,
  dotRgba: string,
): CanvasPattern | null {
  const tile = document.createElement("canvas");
  tile.width = 8;
  tile.height = 8;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;

  tctx.fillStyle = baseHex;
  tctx.fillRect(0, 0, 8, 8);

  tctx.fillStyle = dotRgba;
  tctx.beginPath();
  tctx.arc(2, 2, 1.35, 0, Math.PI * 2);
  tctx.arc(6, 6, 1.35, 0, Math.PI * 2);
  tctx.fill();

  return ctx.createPattern(tile, "repeat");
}

interface ZigZagPass {
  yFrac: number;
  dir: 1 | -1;
  tilt: number;
  heightFrac: number;
}

const ZIGZAG_PASSES: ZigZagPass[] = [
  { yFrac: 0.13, dir: 1, tilt: -0.045, heightFrac: 0.34 },
  { yFrac: 0.38, dir: -1, tilt: -0.035, heightFrac: 0.36 },
  { yFrac: 0.63, dir: 1, tilt: -0.045, heightFrac: 0.36 },
  { yFrac: 0.89, dir: -1, tilt: -0.035, heightFrac: 0.38 },
];

function drawHorizontalBristleBand(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pass: ZigZagPass,
  progress: number,
  fillStyle: string | CanvasPattern,
  seedOffset: number,
) {
  if (progress <= 0) return;
  const p = Math.min(1, progress);
  const bandH = h * pass.heightFrac;
  const centerY = h * pass.yFrac;
  const bristles = 30;
  const bristleH = bandH / bristles;
  const overscan = w * 0.14;
  const totalSpan = w + overscan * 2;

  ctx.save();
  ctx.translate(w * 0.5, centerY);
  ctx.rotate(pass.tilt);
  ctx.translate(-w * 0.5, -centerY);
  ctx.fillStyle = fillStyle;

  for (let b = 0; b < bristles; b++) {
    const jitter = (hash(seedOffset + b * 17.3) - 0.5) * 0.16;
    const tipStretch = 0.05 + hash(seedOffset + b * 9.1) * 0.12;
    const bp = Math.max(0, Math.min(1.06, p * (1 + tipStretch) + jitter * (1 - p)));
    if (bp <= 0) continue;
    const span = totalSpan * Math.min(1, bp);
    const y = centerY - bandH * 0.5 + b * bristleH;
    const thickness = bristleH * (1.28 + hash(seedOffset + b * 5.7) * 0.7);
    const xStart = pass.dir === 1 ? -overscan : w + overscan - span;
    ctx.fillRect(xStart, y, span, thickness);
  }
  ctx.restore();
}

/**
 * Draws a single painted layer (either leading gold, main violet halftone, or
 * destination-out eraser) for any of the 11 Canvas 2D brush transition styles.
 */
export function drawBrushLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  styleId: BrushTransitionStyleId,
  fillStyle: string | CanvasPattern,
  seed: number,
) {
  if (t <= 0) return;
  const p = Math.min(1, t);
  ctx.fillStyle = fillStyle;
  ctx.strokeStyle = fillStyle;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  switch (styleId) {
    case "zigzag-sweep": {
      ZIGZAG_PASSES.forEach((pass, idx) => {
        const bp = easeInOutQuad((p - idx * 0.16) / 0.52);
        if (bp > 0) drawHorizontalBristleBand(ctx, w, h, pass, bp, fillStyle, seed + idx * 70);
      });
      break;
    }

    case "vertical-rollers": {
      const cols = 5;
      const colW = (w * 1.08) / cols;
      const bristles = 18;
      for (let c = 0; c < cols; c++) {
        const cp = easeInOutQuad((p - c * 0.12) / 0.52);
        if (cp <= 0) continue;
        const dir = c % 2 === 0 ? 1 : -1;
        const baseX = -w * 0.04 + c * colW;
        const bW = colW / bristles;
        for (let b = 0; b < bristles; b++) {
          const tip = Math.min(1, cp * (1.06 + hash(seed + c * 31 + b) * 0.16));
          const span = (h + 120) * tip;
          const y = dir === 1 ? -60 : h + 60 - span;
          ctx.fillRect(baseX + b * bW, y, bW * 1.4, span);
        }
      }
      break;
    }

    case "katana-cross": {
      const diag = Math.hypot(w, h) * 1.25;
      const slashes = 6;
      for (let s = 0; s < slashes; s++) {
        const sp = easeInOutQuad((p - s * 0.1) / 0.5);
        if (sp <= 0) continue;
        const angle = s % 2 === 0 ? 0.38 : -0.38;
        const offset = ((s / (slashes - 1)) - 0.5) * Math.max(w, h) * 0.92;
        ctx.save();
        ctx.translate(w * 0.5, h * 0.5);
        ctx.rotate(angle);
        const bandH = Math.max(w, h) * 0.34;
        const len = diag * sp;
        ctx.fillRect(-diag * 0.5, offset - bandH * 0.5, len, bandH);
        ctx.restore();
      }
      break;
    }

    case "center-split-brush": {
      const bristles = 48;
      const bH = h / bristles;
      const halfW = w * 0.56;
      for (let b = 0; b < bristles; b++) {
        const jitter = hash(seed + b * 11.3) * 0.24;
        const bp = easeInOutQuad((p - jitter * 0.45) / (1 - jitter * 0.45));
        if (bp <= 0) continue;
        const span = halfW * bp;
        const y = b * bH;
        ctx.fillRect(w * 0.5 - span, y, span * 2, bH * 1.45);
      }
      break;
    }

    case "ink-flood-bloom": {
      const seeds = 14;
      const maxR = Math.hypot(w, h) * 0.38;
      for (let i = 0; i < seeds; i++) {
        const sx = w * (0.1 + hash(seed + i * 7.1) * 0.8);
        const sy = h * (0.12 + hash(seed + i * 13.7) * 0.76);
        const delay = hash(seed + i * 3.9) * 0.28;
        const lp = easeInOutQuad((p - delay) / (1 - delay));
        const r = lp * maxR;
        if (r <= 1) continue;
        for (let lobe = 0; lobe < 4; lobe++) {
          const ang = (lobe / 4) * Math.PI * 2 + i;
          ctx.beginPath();
          ctx.arc(sx + Math.cos(ang) * r * 0.25, sy + Math.sin(ang) * r * 0.25, r * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case "spray-graffiti": {
      const count = Math.floor(easeInOutQuad(p) * 950);
      for (let i = 0; i < count; i++) {
        const u = i / 950;
        const row = Math.floor(u * 5);
        const local = (u * 5) % 1;
        const x = (row % 2 === 0 ? local : 1 - local) * w + (hash(seed + i * 3.1) - 0.5) * (w * 0.22);
        const y = ((row + 0.5) / 5) * h + (hash(seed + i * 9.7) - 0.5) * (h * 0.36);
        const r = 18 + hash(seed + i * 5.3) * 58;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "corner-fan-arc": {
      const ep = easeInOutQuad(p);
      const maxR = Math.hypot(w, h) * 1.15;
      const startAng = -Math.PI * 0.52;
      const sweep = Math.PI * 0.62 * ep;
      const bristles = 18;
      for (let b = 0; b < bristles; b++) {
        const jitter = (hash(seed + b * 17) - 0.5) * 0.08 * (1 - ep);
        const r0 = (b / bristles) * maxR;
        const r1 = ((b + 1.35) / bristles) * maxR;
        ctx.beginPath();
        ctx.arc(0, h, r1, startAng, startAng + Math.max(0, sweep + jitter));
        ctx.arc(0, h, r0, startAng + Math.max(0, sweep + jitter), startAng, true);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case "liquid-drip-curtain": {
      const cols = 30;
      const colW = (w * 1.04) / cols;
      for (let c = 0; c < cols; c++) {
        const delay = hash(seed + c * 5.1) * 0.28;
        const dp = easeInOutQuad((p - delay) / (1 - delay));
        if (dp <= 0) continue;
        const x = -w * 0.02 + c * colW;
        const dripH = (h + colW * 2) * dp;
        ctx.fillRect(x, -10, colW + 2, dripH);
        ctx.beginPath();
        ctx.arc(x + colW * 0.5, dripH - 10, colW * 0.68, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "tape-ribbon-blinds": {
      const strips = 10;
      const stripH = h / strips;
      for (let s = 0; s < strips; s++) {
        const delay = (s / strips) * 0.32;
        const sp = easeInOutQuad((p - delay) / (1 - delay));
        if (sp <= 0) continue;
        const dir = s % 2 === 0 ? 1 : -1;
        const span = (w + 60) * sp;
        const x = dir === 1 ? -30 : w + 30 - span;
        ctx.fillRect(x, s * stripH - 1, span, stripH + 2.5);
      }
      break;
    }

    case "dry-brush-streaks": {
      const strands = 44;
      const strandH = h / strands;
      for (let b = 0; b < strands; b++) {
        const delay = hash(seed + b * 8.3) * 0.34;
        const bp = easeInOutQuad((p - delay) / (1 - delay));
        if (bp <= 0) continue;
        const span = (w + 80) * bp;
        ctx.fillRect(-40, b * strandH - 1, span, strandH * 1.55);
      }
      break;
    }

    case "spiral-turntable": {
      const ep = easeInOutQuad(p);
      const maxSteps = Math.floor(ep * 150);
      const maxR = Math.hypot(w, h) * 0.68;
      ctx.lineWidth = Math.max(w, h) * 0.24;
      ctx.beginPath();
      for (let i = 0; i <= maxSteps; i++) {
        const u = i / 150;
        const angle = u * Math.PI * 8.5;
        const r = u * maxR;
        const x = w * 0.5 + Math.cos(angle) * r;
        const y = h * 0.5 + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    }
  }

  // Final full-frame lock so 100% of the screen is guaranteed covered/erased
  if (p >= 0.96) {
    ctx.fillRect(0, 0, w, h);
  }
}

