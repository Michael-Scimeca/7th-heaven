/**
 * Brush wipe engine (no dependencies).
 *
 * A coloured spiky "tip" sweeps across the screen in slanted columns.
 * Behind the tip is the trail: either the site background image or a flat
 * colour with paper grain. The same engine covers the page ("cover") and
 * uncovers the next one ("reveal").
 */

export type BrushWipeDirection = "down" | "up" | "right" | "left";
export type BrushWipeEasing = "linear" | "easeOut" | "easeInOut";
export type BrushWipeMode = "cover" | "reveal";

export interface BrushWipeOptions {
  /** Number of slanted columns the wipe is split into. */
  columns: number;
  /** Time for one column to cross the screen, in seconds. */
  duration: number;
  /** Delay between one column starting and the next, in seconds. */
  stagger: number;
  /** How far the columns lean. 0 = straight. */
  skew: number;
  /** Tilt of the tip inside each column. */
  tilt: number;
  /** How far each stroke sways from side to side along its length, in px (at a 900px tall screen). 0 = straight. */
  pathWave: number;
  /** Length of one sway, in px (at a 900px tall screen). */
  pathWaveLength: number;
  /** 0 = all strokes sway together, 1 = every stroke sways on its own, so strokes get fatter and thinner. */
  pathWaveVary: number;
  /** How ragged the long side edges of each stroke are, in px (at a 900px tall screen). 0 = smooth. */
  sideRough: number;
  /** Width of the bristle steps along those side edges, in px. */
  sideRoughStep: number;
  /** Fine bristle streaks dragged along the long side edges: how many (1 = a normal amount). 0 = none. */
  sideStreaks: number;
  /** Longest streak, in px (at a 900px tall screen). */
  sideStreakLength: number;
  /** Thickest streak, in px. */
  sideStreakThick: number;
  /** How far from the edge the streaks reach, in px. */
  sideStreakReach: number;
  /** Share of the streaks that are cut into the paint (the rest are paint dragged out past the edge). */
  sideStreakCut: number;
  /** Leans the streaks away from the edge direction, in degrees. */
  sideStreakAngle: number;
  /** Which end of each streak is pointed. */
  sideStreakDir: "with" | "against";
  /** Tip thickness as a percentage of the travel distance. */
  thickness: number;
  /** How much of the tip is spikes, 0 to 0.95. */
  spike: number;
  /** How pointed the spikes are. Low = needle thin, high = fat and blunt. */
  spikeSharp: number;
  /** How much spike heights differ. 0 = all the same, 1 = very uneven. */
  spikeVary: number;
  /** Size of the small in-between spikes, 0 to 1. */
  spikeFine: number;
  /** How much the spikes bunch into long and short clumps, like bristles. 0 to 1. */
  spikeClump: number;
  /** Width of one clump, in px. */
  clumpLength: number;
  /** Slow in-and-out waviness of the whole edge, in px (at a 900px tall screen). */
  edgeWave: number;
  /** Length of one wave, in px. */
  waveLength: number;
  /** How much the spikes lean sideways. 0 = straight along the stroke. */
  spikeLean: number;
  /** Spike length on the leading edge compared with the tail, 0 to 1. */
  frontSpike: number;
  /** Width of one spike in px (at a 900px tall screen). */
  spikeWidth: number;
  /** How many smeared flecks and specks sit beyond the edge. 0 = off. */
  flecks: number;
  /** Longest fleck, in px. */
  fleckLength: number;
  /** Thickest fleck, in px. */
  fleckThick: number;
  /** Turns the flecks, in degrees. 0 = they follow the smear direction. */
  fleckAngle: number;
  /** Which way the flecks are smeared. */
  fleckDir: "edge" | "travel";
  /** How many dry gaps are eaten into the stroke near its edges. 0 = off. */
  gaps: number;
  /** How deep into the stroke the gaps go, 0 to 1. */
  gapDepth: number;
  /** Longest gap, in px. */
  gapLength: number;
  /** Turns the gaps, in degrees. 0 = they follow the fleck direction. */
  gapAngle: number;
  /** How much each gap's angle differs from the others, in degrees either way. 0 = all parallel. */
  gapAngleVary: number;
  /** How far back into the paint behind the edge the gaps are scattered, in px (at a 900px tall screen). */
  gapReach: number;
  /** Share of the gaps that stay where the brush passed instead of travelling with it. 0 = all travel with the brush. */
  gapStay: number;
  /** Turns the left-behind gaps, in degrees. */
  gapStayAngle: number;
  /** How much each left-behind gap's angle differs from the others, in degrees either way. 0 = all parallel, 90 = any direction. */
  gapStayAngleVary: number;
  /** Thickest gap, in px. */
  gapThick: number;
  /** "cut" = the page shows through the gaps; "colour" = they are filled with gapColor. */
  gapFill: "cut" | "colour";
  /** Colour of the gaps when gapFill is "colour". */
  gapColor: string;
  /** How far the flecks scatter away from the edge, in px (at a 900px tall screen). */
  fleckReach: number;
  /** Number of thin dry-brush streaks along the edge between two columns. 0 = off. */
  streaks: number;
  /** How far the streaks fan out from the edge, in px (at a 900px tall screen). */
  streakSpread: number;
  /** Thickest streak, in px. */
  streakWidth: number;
  /** Opacity of the whole stroke, 0 to 1 (applied by the page). */
  paintOpacity: number;
  /** Second paint colour, mixed in as uneven bands. */
  paintColor2: string;
  /** How much of the second colour is mixed in, 0 to 1. */
  paintMix: number;
  /** Widest band of the second colour, in px. */
  paintMixWidth: number;
  /** How solid the bands of the second colour are, 0 to 1. */
  paintMixOpacity: number;
  /** Colour of the darker bristle marks. */
  bristleDarkColor: string;
  /** Colour of the lighter bristle marks. */
  bristleLightColor: string;
  /** Opacity of the darker bristle marks, 0 to 1. */
  bristleDarkOpacity: number;
  /** Opacity of the lighter bristle marks, 0 to 1. */
  bristleLightOpacity: number;
  /** Thinnest bristle mark, in px. */
  bristleMinWidth: number;
  /** 1 = marks taper to a point at both ends, 0 = even lines. */
  bristleTaper: number;
  /** How far marks drift off straight, in px. */
  bristleWander: number;
  /** Share of bristle marks that are broken up by gaps along their length, 0 to 1. 0 = off. */
  bristleGaps: number;
  /** Typical length of paint between two gaps, in px (at a 900px tall screen). */
  bristleGapEvery: number;
  /** Longest gap in a bristle mark, in px (at a 900px tall screen). */
  bristleGapLength: number;
  /** Widest bare streak, in px. */
  dryWidth: number;
  /** How fully the bare streaks cut through the paint, 0 to 1. */
  dryOpacity: number;
  /** How many bristle marks run through the paint. 0 = off. */
  bristleAmount: number;
  /** How strongly the bristle marks show, 0 to 1. */
  bristleStrength: number;
  /** Thickest bristle mark, in px. */
  bristleWidth: number;
  /** How long the bristle marks are. 1 = about a screen. */
  bristleLength: number;
  /** Share of bristle marks that are lighter than the paint instead of darker, 0 to 1. */
  bristleLight: number;
  /** Share of bristle marks that are bare streaks where the page shows through, 0 to 1. */
  dryStreaks: number;
  /** Paper grain strength, 0 to 1. */
  texture: number;
  /** Paper grain scale. */
  grainSize: number;
  /** Pause while fully covered, in seconds (used by the page, not the engine). */
  hold: number;
  /** Changes the spike pattern. */
  seed: number;
  direction: BrushWipeDirection;
  /** Which stroke goes first. "center" = the middle one, then outwards. */
  order: "ltr" | "rtl" | "center";
  /** "alternate" = every other stroke travels the opposite way. */
  alternate: "same" | "alternate";
  easing: BrushWipeEasing;
  /** Canvas-weave texture laid over the page background, 0 to 1 (used by the page, not the engine). */
  overlayOpacity: number;
  /** How the canvas texture mixes with the background. */
  overlayBlend: "overlay" | "soft-light" | "screen" | "multiply" | "normal";
  /** Size of the canvas texture as a percentage of the screen width. 100 = one copy spans the screen. */
  overlayScale: number;
  /** Second texture laid on top of the first, 0 to 1 (used by the page, not the engine). */
  overlay2Opacity: number;
  /** How the second texture mixes with what is under it. */
  overlay2Blend: "overlay" | "soft-light" | "screen" | "multiply" | "normal";
  tipColor: string;
  /** Colour of the paint the stroke leaves behind (when background is "paint"). */
  paintColor: string;
  /** "solid" = single flat colour; "gradient" = linear gradient in any direction. */
  paintFillMode: "solid" | "gradient";
  /** Second colour for the linear gradient when paintFillMode is "gradient". */
  paintGradColor: string;
  /** Gradient direction in degrees (0 = up, 90 = right, 180 = down, 270 = left). */
  paintGradAngle: number;
  trailColor: string;
  /**
   * What the stroke leaves behind it. "paint" = brush paint in the tip colour,
   * so the tip and its trail read as one long stroke; "image" = the site
   * background image; "grain" = the trail colour with grain.
   */
  background: "paint" | "image" | "grain";
}

/** The one look kept on the test page (3 Dec 2026): three wavy strokes, back and forth. */
export const BRUSH_WIPE_DEFAULTS: BrushWipeOptions = {
  columns: 3,
  duration: 0.45,
  stagger: 0.17,
  skew: -0.17,
  tilt: -0.06,
  pathWave: 60,
  pathWaveLength: 800,
  pathWaveVary: 1,
  sideRough: 5,
  sideRoughStep: 3,
  sideStreaks: 1.4,
  sideStreakLength: 300,
  sideStreakThick: 4,
  sideStreakReach: 46,
  sideStreakCut: 0.5,
  sideStreakAngle: 0,
  sideStreakDir: "with",
  thickness: 46,
  spike: 0.51,
  spikeSharp: 1.6,
  spikeVary: 0.55,
  spikeFine: 0.39,
  spikeClump: 0.49,
  clumpLength: 215,
  edgeWave: 26,
  waveLength: 180,
  spikeLean: 0.04,
  frontSpike: 0.5,
  spikeWidth: 27,
  flecks: 1.85,
  fleckReach: 62,
  fleckLength: 33,
  fleckThick: 9.3,
  fleckDir: "travel",
  fleckAngle: -14,
  gaps: 3.85,
  gapDepth: 0.79,
  gapLength: 112,
  gapAngle: -12,
  gapAngleVary: 0,
  gapReach: 0,
  gapStay: 0.5,
  gapStayAngle: 0,
  gapStayAngleVary: 60,
  gapThick: 4.2,
  gapFill: "cut",
  gapColor: "#000000",
  streaks: 0,
  streakSpread: 9,
  streakWidth: 2.2,
  paintOpacity: 1,
  paintColor2: "#a1771b",
  paintMix: 0.42,
  paintMixWidth: 10,
  paintMixOpacity: 0.17,
  bristleDarkColor: "#000000",
  bristleLightColor: "#8a1414",
  bristleDarkOpacity: 1,
  bristleLightOpacity: 1.55,
  bristleMinWidth: 14.9,
  bristleTaper: 0.91,
  bristleWander: 36,
  bristleGaps: 0.49,
  bristleGapEvery: 390,
  bristleGapLength: 145,
  dryWidth: 19.1,
  dryOpacity: 0.69,
  bristleAmount: 0.1,
  bristleStrength: 0.25,
  bristleWidth: 27,
  bristleLength: 1.9,
  bristleLight: 0.63,
  dryStreaks: 0.33,
  texture: 0.53,
  grainSize: 0.4,
  hold: 0.25,
  seed: 20,
  direction: "right",
  order: "ltr",
  alternate: "alternate",
  easing: "easeOut",
  overlayOpacity: 0.87,
  overlayBlend: "overlay",
  overlayScale: 200,
  overlay2Opacity: 1,
  overlay2Blend: "normal",
  tipColor: "#f5d020",
  paintColor: "#f5d020",
  paintFillMode: "solid",
  paintGradColor: "#5b2ee6",
  paintGradAngle: 135,
  trailColor: "#1c1b1e",
  background: "paint",
};

export type BrushWipePreset = Partial<
  Pick<
    BrushWipeOptions,
    "tipColor" | "paintColor" | "trailColor" | "paintFillMode" | "paintGradColor" | "paintGradAngle"
  >
> & {
  tipColor: string;
  trailColor: string;
};

export const BRUSH_WIPE_PRESETS: Record<string, BrushWipePreset> = {
  "Video dark": { tipColor: "#f5d020", paintColor: "#f5d020", trailColor: "#1c1b1e", paintFillMode: "solid" },
  "7th Heaven": { tipColor: "#f5d020", paintColor: "#f5d020", trailColor: "#5b2ee6", paintFillMode: "solid" },
  "Video red": { tipColor: "#e8301c", paintColor: "#e8301c", trailColor: "#1b1a1c", paintFillMode: "solid" },
  "Gold → Violet": {
    tipColor: "#ffe11a",
    paintColor: "#ffe11a",
    paintGradColor: "#5b2ee6",
    paintGradAngle: 135,
    trailColor: "#0b0912",
    paintFillMode: "gradient",
  },
  "Violet → Glow": {
    tipColor: "#5b2ee6",
    paintColor: "#5b2ee6",
    paintGradColor: "#9b7dff",
    paintGradAngle: 90,
    trailColor: "#0b0912",
    paintFillMode: "gradient",
  },
  "Ground → Violet": {
    tipColor: "#0b0912",
    paintColor: "#0b0912",
    paintGradColor: "#5b2ee6",
    paintGradAngle: 180,
    trailColor: "#0b0912",
    paintFillMode: "gradient",
  },
};

/**
 * The site background image is see-through, so this colour (the site's
 * near-black ground) goes underneath it wherever the wipe paints the image.
 */
const IMAGE_BASE_COLOR = "#0b0912";

function hash(n: number, s: number) {
  const x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function spikeAt(q: number, w: number, s: number, o: BrushWipeOptions) {
  const a = q / w;
  const k = Math.floor(a);
  const f = a - k;
  const height = 1 - o.spikeVary + o.spikeVary * Math.pow(hash(k, s), 1.15);
  const c = height * Math.pow(1 - Math.abs(2 * f - 1), o.spikeSharp);
  const a2 = q / (w * 0.4);
  const k2 = Math.floor(a2);
  const f2 = a2 - k2;
  return Math.max(c, hash(k2, s + 1) * o.spikeFine * (1 - Math.abs(2 * f2 - 1)));
}

/** Smooth noise from -1 to 1, for the slow waviness of an edge. */
function wave(x: number, s: number) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return (hash(i, s) + (hash(i + 1, s) - hash(i, s)) * u - 0.5) * 2;
}

/**
 * Sideways sway of the stroke path at (xs, y), in px, or null when the path is
 * straight. Each edge between two strokes has its own curve and the strokes
 * blend between their two edges, so neighbours always meet with no gap.
 */
function makeBend(o: BrushWipeOptions, LW: number, LH: number, NC: number) {
  const sc = LH / 900;
  const want = (o.pathWave || 0) * sc;
  if (!(want > 0)) return null;
  const CW = LW / NC;
  const v = Math.max(0, Math.min(1, o.pathWaveVary || 0));
  // edges that sway on their own must not cross their neighbours
  const amp = want * (1 - v) + Math.min(want, CW * 0.4) * v;
  const L = Math.max(40, o.pathWaveLength || 900) * sc;
  const ph0 = hash(1, o.seed + 500) * Math.PI * 2;
  const edgeAt = (j: number, y: number) => {
    const ph = ph0 + v * hash(j, o.seed + 501) * Math.PI * 2;
    const a = amp * (1 - v * 0.5 * hash(j, o.seed + 502));
    const k = (Math.PI * 2 * y) / L;
    return a * (Math.sin(k + ph) * 0.8 + Math.sin(k / 0.47 + ph * 1.7) * 0.2);
  };
  const bend = (xs: number, y: number) => {
    if (v === 0) return edgeAt(0, y);
    const u = Math.max(0, Math.min(NC, xs / CW));
    const j = Math.min(NC - 1, Math.floor(u));
    const f = u - j;
    const a = edgeAt(j, y);
    return a + (edgeAt(j + 1, y) - a) * f * f * (3 - 2 * f);
  };
  return Object.assign(bend, { amp });
}

const EASE: Record<BrushWipeEasing, (p: number) => number> = {
  linear: (p) => p,
  easeOut: (p) => 1 - Math.pow(1 - p, 2.2),
  easeInOut: (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2),
};

/** Length of one cover (or one reveal), in seconds. */
export function brushWipeTotal(o: BrushWipeOptions) {
  return o.duration + (Math.max(1, Math.round(o.columns)) - 1) * o.stagger;
}

export interface BrushWipe {
  /** Draw the wipe at time t (seconds, 0 to brushWipeTotal). */
  draw(o: BrushWipeOptions, t: number, mode: BrushWipeMode): void;
  /** Re-measure the canvas. Call on window resize. */
  resize(): void;
  /** The grain tile as a data URL, for use as a CSS background. */
  grainURL(): string;
  /** Load the image used as the trail when background is "image". */
  setImage(src: string, onLoad?: () => void): void;
}

export function createBrushWipe(canvas: HTMLCanvasElement): BrushWipe {
  const ctx = canvas.getContext("2d")!;
  let W = 0;
  let H = 0;
  let dpr = 1;
  let tile: CanvasPattern | null = null;
  let tileCanvas: HTMLCanvasElement | null = null;
  let bg: HTMLImageElement | null = null;

  const useImg = (o: BrushWipeOptions) =>
    o.background === "image" && !!bg && bg.complete && bg.naturalWidth > 0;

  // Draws the background image the same way CSS background-size: cover does,
  // so it lines up with the page behind.
  function cover() {
    if (!bg) return;
    const k = Math.max(W / bg.naturalWidth, H / bg.naturalHeight);
    const w = bg.naturalWidth * k;
    const h = bg.naturalHeight * k;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(bg, (W - w) / 2, (H - h) / 2, w, h);
  }

  /**
   * Builds either a flat colour or a screen-aligned linear gradient in any direction
   * (0° = up, 90° = right, 180° = down, 270° = left), mapped cleanly into either
   * raw canvas pixel space ("screen") or rotated stroke space ("aim").
   */
  function makePaintFill(
    o: BrushWipeOptions,
    space: "screen" | "aim",
    fallback: string,
  ): string | CanvasGradient {
    if (o.paintFillMode !== "gradient" || W <= 0 || H <= 0) return fallback;
    const rad = (((o.paintGradAngle ?? 135) % 360) * Math.PI) / 180;
    const dx = Math.sin(rad);
    const dy = -Math.cos(rad);
    const half = (Math.abs(W * dx) + Math.abs(H * dy)) / 2;
    const sx0 = W / 2 - dx * half;
    const sy0 = H / 2 - dy * half;
    const sx1 = W / 2 + dx * half;
    const sy1 = H / 2 + dy * half;

    const toLocal = (sx: number, sy: number): [number, number] => {
      if (space === "screen") return [sx * dpr, sy * dpr];
      if (o.direction === "down") return [sx, sy];
      if (o.direction === "up") return [sx, H - sy];
      if (o.direction === "right") return [sy, sx];
      return [sy, W - sx];
    };

    const [x0, y0] = toLocal(sx0, sy0);
    const [x1, y1] = toLocal(sx1, sy1);
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    grad.addColorStop(0, o.paintColor);
    grad.addColorStop(1, o.paintGradColor || o.paintColor);
    return grad;
  }

  function fillAll(o: BrushWipeOptions) {
    if (useImg(o)) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = IMAGE_BASE_COLOR;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      cover();
    } else {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = makePaintFill(o, "screen", o.background === "paint" ? o.paintColor : o.trailColor);
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (o.background === "paint") bristles(o);
      texture(o);
    }
  }

  /** Points the canvas so that local "down" is the direction the strokes travel. */
  function aim(o: BrushWipeOptions) {
    if (o.direction === "down") ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    else if (o.direction === "up") ctx.setTransform(dpr, 0, 0, -dpr, 0, H * dpr);
    else if (o.direction === "right") ctx.setTransform(0, dpr, dpr, 0, 0, 0);
    else ctx.setTransform(0, dpr, -dpr, 0, W * dpr, 0);
  }

  // Bristle marks: thin darker and lighter lines running the way the brush
  // travelled, drawn only on top of paint that is already there.
  function bristles(o: BrushWipeOptions) {
    const horiz = o.direction === "right" || o.direction === "left";
    const LW = horiz ? H : W;
    const LH = horiz ? W : H;
    const sc = LH / 900;
    const bend = makeBend(o, LW, LH, Math.max(1, Math.round(o.columns)));
    const pad = (Math.abs(o.skew) * LH) / 2 + 60 + (bend ? bend.amp : 0);
    // A long sliver following the stroke path: half-width he at both ends and
    // hm at ym, drifting sideways by `drift` over its length.
    const sliver = (x: number, y0: number, ym: number, y1: number, he: number, hm: number, drift: number) => {
      const n = bend ? 10 : 1;
      const at = (i: number): [number, number, number] => {
        const f = i / n;
        const y = i <= n ? y0 + (ym - y0) * f : ym + (y1 - ym) * (f - 1);
        const h = i <= n ? he + (hm - he) * f : hm + (he - hm) * (f - 1);
        return [x - (y - LH / 2) * o.skew + drift * 0.5 * f + (bend ? bend(x, y) : 0), y, h];
      };
      ctx.beginPath();
      for (let i = 0; i <= 2 * n; i++) {
        const [cx, y, h] = at(i);
        if (i === 0) ctx.moveTo(cx + h, y);
        else ctx.lineTo(cx + h, y);
      }
      for (let i = 2 * n; i >= 0; i--) {
        const [cx, y, h] = at(i);
        ctx.lineTo(cx - h, y);
      }
      ctx.closePath();
      ctx.fill();
    };
    aim(o);
    ctx.globalCompositeOperation = "source-atop";
    ctx.lineCap = "butt";
    // uneven bands of a second paint colour, for two-tone paint
    if (o.paintMix > 0) {
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = o.paintColor2;
      let bx = -pad;
      let j = 0;
      while (bx < LW + pad) {
        const w = (12 + hash(j, o.seed + 320) * o.paintMixWidth) * sc;
        if (hash(j, o.seed + 321) < o.paintMix) {
          ctx.globalAlpha = Math.min(1, (0.35 + hash(j, o.seed + 322) * 0.65) * o.paintMixOpacity);
          const ya = -80;
          const yb = LH + 80;
          const xm = bx + w / 2;
          sliver(xm, ya, LH / 2, yb, w * 0.2, w / 2, 0);
        }
        bx += w * (0.5 + hash(j, o.seed + 323));
        j++;
      }
      ctx.globalAlpha = 1;
    }

    let x = -pad;
    let i = 0;
    while (o.bristleAmount > 0 && x < LW + pad) {
      const r = hash(i, o.seed + 300);
      const bare = hash(i, o.seed + 306) < o.dryStreaks * 0.5;
      const dark = hash(i, o.seed + 301) >= o.bristleLight;
      const pick = Math.pow(hash(i, o.seed + 302), 2);
      let bw: number;
      if (bare) {
        // a bristle that ran dry: the page shows through
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = Math.min(1, (0.55 + r * 0.45) * o.dryOpacity);
        bw = (0.6 + pick * o.dryWidth) * sc;
      } else {
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillStyle = dark ? o.bristleDarkColor : o.bristleLightColor;
        ctx.globalAlpha = Math.min(
          1,
          (dark ? 0.05 + r * 0.2 : 0.04 + r * 0.14) *
            o.bristleStrength *
            (dark ? o.bristleDarkOpacity : o.bristleLightOpacity),
        );
        bw = (o.bristleMinWidth + pick * Math.max(0, o.bristleWidth - o.bristleMinWidth)) * sc;
      }
      // each mark covers only part of the stroke's length, like a bristle running dry
      const y0 = -60 + hash(i, o.seed + 303) * LH * 0.5;
      const y1 = y0 + LH * (0.35 + hash(i, o.seed + 304) * 0.9) * o.bristleLength;
      // a long sliver, widest part-way along; taper decides how pointed its ends are
      const ym = y0 + (y1 - y0) * (0.25 + hash(i, o.seed + 307) * 0.5);
      const drift = (hash(i, o.seed + 308) - 0.5) * 2 * o.bristleWander * sc;
      const e = (bw / 2) * (1 - Math.max(0, Math.min(1, o.bristleTaper)));
      if (o.bristleGaps > 0 && hash(i, o.seed + 330) < o.bristleGaps) {
        // a mark that skips: short runs of paint with gaps between them, each
        // run keeping the width the whole mark has at that point
        const every = Math.max(8, o.bristleGapEvery || 220) * sc;
        const gapMax = Math.max(0, o.bristleGapLength || 0) * sc;
        const span = y1 - y0;
        let ya = y0;
        let n = 0;
        while (ya < y1 && n < 200) {
          const yb = Math.min(y1, ya + every * (0.35 + hash(n, o.seed + 331 + i * 0.37) * 1.3));
          const mid = (ya + yb) / 2;
          const along = mid < ym ? (mid - y0) / Math.max(1, ym - y0) : (y1 - mid) / Math.max(1, y1 - ym);
          const hm = e + (bw / 2 - e) * Math.max(0, Math.min(1, along));
          sliver(
            x + (drift * (ya - y0)) / span,
            ya,
            ya + (yb - ya) * (0.3 + hash(n, o.seed + 332 + i * 0.37) * 0.4),
            yb,
            e,
            hm,
            (drift * (yb - ya)) / span,
          );
          ya = yb + Math.max(2 * sc, gapMax * (0.15 + 0.85 * Math.pow(hash(n, o.seed + 333 + i * 0.37), 2)));
          n++;
        }
      } else {
        sliver(x, y0, ym, y1, e, bw / 2, drift);
      }
      x += ((1.5 + hash(i, o.seed + 305) * 6) * sc) / o.bristleAmount;
      i++;
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  // Seamless crumpled-paper grain: soft blotches, creases, fine grain and
  // specks, as light and dark marks.
  function makeTile() {
    const S = 768;
    const c = document.createElement("canvas");
    c.width = c.height = S;
    const x = c.getContext("2d")!;
    const im = x.createImageData(S, S);
    const d = im.data;
    const h2 = (i: number, j: number, s: number) => {
      const v = Math.sin(i * 12.9898 + j * 78.233 + s * 37.719) * 43758.5453;
      return v - Math.floor(v);
    };
    const tn = (px: number, py: number, cell: number, s: number) => {
      const P = S / cell;
      const fx = px / cell;
      const fy = py / cell;
      const xi = Math.floor(fx);
      const yi = Math.floor(fy);
      const u0 = fx - xi;
      const v0 = fy - yi;
      const u = u0 * u0 * (3 - 2 * u0);
      const v = v0 * v0 * (3 - 2 * v0);
      const a = h2(xi % P, yi % P, s);
      const b = h2((xi + 1) % P, yi % P, s);
      const e = h2(xi % P, (yi + 1) % P, s);
      const f = h2((xi + 1) % P, (yi + 1) % P, s);
      return a + (b - a) * u + (e - a) * v + (a - b - e + f) * u * v;
    };
    for (let py = 0; py < S; py++) {
      for (let px = 0; px < S; px++) {
        // blotches
        let v =
          (tn(px, py, 96, 1) - 0.5) * 0.35 +
          (tn(px, py, 16, 2) - 0.5) * 0.3 +
          (tn(px, py, 4, 3) - 0.5) * 0.55 +
          (tn(px, py, 2, 4) - 0.5) * 0.35;
        // creases
        const cr = tn(px, py, 8, 7) * 0.6 + tn(px, py, 32, 8) * 0.4;
        v -= Math.max(0, 0.03 - Math.abs(cr - 0.5)) * 14 * Math.max(0, tn(px, py, 48, 12) - 0.52) * 4;
        // fine grain
        v += (h2(px, py, 5) - 0.5) * 0.5;
        // specks
        const sp = h2(px, py, 9);
        if (sp > 0.9988) v = 2.2;
        else if (sp < 0.004) v = -1.4;
        const i = (py * S + px) * 4;
        const w = v > 0 ? 255 : 0;
        d[i] = d[i + 1] = d[i + 2] = w;
        d[i + 3] = Math.min(255, Math.abs(v) * (v > 0 ? 55 : 150));
      }
    }
    x.putImageData(im, 0, 0);
    tileCanvas = c;
    return ctx.createPattern(c, "repeat");
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    if (!tile) tile = makeTile();
  }

  function texture(o: BrushWipeOptions) {
    if (!(o.texture > 0) || !tile) return;
    const g = dpr * (o.grainSize || 1);
    ctx.setTransform(g, 0, 0, g, 0, 0);
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = Math.min(1, o.texture);
    ctx.fillStyle = tile;
    ctx.fillRect(0, 0, canvas.width / g + 1, canvas.height / g + 1);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }

  // mode "cover": the area the tip has passed is filled with the trail.
  // mode "reveal": everything starts filled and the tip uncovers it.
  function draw(o: BrushWipeOptions, t: number, mode: BrushWipeMode) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const total = brushWipeTotal(o);
    const isCover = mode !== "reveal";
    if (t <= 0) {
      if (!isCover) fillAll(o);
      return;
    }
    if (t >= total) {
      if (isCover) fillAll(o);
      return;
    }
    const horiz = o.direction === "right" || o.direction === "left";
    const LW = horiz ? H : W;
    const LH = horiz ? W : H;
    aim(o);

    const NC = Math.max(1, Math.round(o.columns));
    const CW = LW / NC;
    const HR = (LH * o.thickness) / 200;
    const sc = LH / 900;
    const sw = Math.max(2, o.spikeWidth * sc);
    const ease = EASE[o.easing] || EASE.easeOut;
    const bend = makeBend(o, LW, LH, NC);
    const pad = (Math.abs(o.skew) * LH) / 2 + 60 + (bend ? bend.amp : 0);
    const m = (Math.abs(o.tilt) * CW) / 2 + HR + 4;
    const X = (xs: number, y: number) => xs - (y - LH / 2) * o.skew + (bend ? bend(xs, y) : 0);

    // "center" order: the middle stroke starts first, then the ones either side
    const centerRank = Array.from({ length: NC }, (_, c) => c).sort(
      (a, b) => Math.abs(a - (NC - 1) / 2) - Math.abs(b - (NC - 1) / 2) || a - b,
    );
    const cols: { p: number; xl: number; xr: number; rev: boolean; yc: (xs: number) => number }[] = [];
    for (let c = 0; c < NC; c++) {
      const idx = o.order === "rtl" ? NC - 1 - c : o.order === "center" ? centerRank.indexOf(c) : c;
      const p = Math.max(0, Math.min(1, (t - idx * o.stagger) / o.duration));
      // every other stroke runs the opposite way when alternating
      const rev = o.alternate === "alternate" && c % 2 === 1;
      const base = rev ? LH + m - ease(p) * (LH + 2 * m) : -m + ease(p) * (LH + 2 * m);
      const xl = c === 0 ? -pad : c * CW;
      const xr = c === NC - 1 ? LW + pad : (c + 1) * CW;
      const yc = (xs: number) => base + o.tilt * (xs - (c + 0.5) * CW);
      cols.push({ p, xl, xr, rev, yc });
    }

    // 1) the coloured tip: a band with spiky, wavy top and bottom edges
    ctx.fillStyle = makePaintFill(o, "aim", o.tipColor);
    const step = Math.max(1.5, sw / 5);
    // distance from the tip's centre line to its edge at position q
    const edge = (q: number, c: number, top: boolean, f: number) =>
      Math.max(
        1,
        HR * (1 - o.spike) +
          spikeAt(q / sc + (top ? 0 : 40), o.spikeWidth, o.seed + (top ? 0 : 50) + c * 7, o) *
            HR *
            o.spike *
            f *
            (1 -
              o.spikeClump +
              o.spikeClump *
                Math.pow(
                  wave(q / sc / Math.max(4, o.clumpLength), o.seed + (top ? 110 : 130) + c * 5) * 0.5 + 0.5,
                  1.6,
                ) *
                1.6) +
          wave(q / sc / Math.max(4, o.waveLength), o.seed + (top ? 70 : 90) + c * 3) * o.edgeWave * sc,
      );
    // the leading edge can have shorter spikes than the tail
    const fTop = (rev: boolean) => (rev ? o.frontSpike : 1);
    const fBot = (rev: boolean) => (rev ? 1 : o.frontSpike);
    const rot = Math.atan(o.tilt);
    const fleckRot = (o.fleckDir === "travel" ? Math.PI / 2 : rot) + ((o.fleckAngle || 0) * Math.PI) / 180;
    const blob = (x: number, y: number, len: number, thick: number) => {
      ctx.beginPath();
      ctx.ellipse(x, y, len / 2, thick / 2, fleckRot, 0, Math.PI * 2);
      ctx.fill();
    };

    cols.forEach((k, c) => {
      if (k.p <= 0 || k.p >= 1) return;
      ctx.beginPath();
      for (let xs = k.xl; xs <= k.xr + step; xs += step) {
        const q = Math.min(xs, k.xr);
        const e = edge(q, c, true, fTop(k.rev));
        const y = k.yc(q) - e;
        const x = X(q, y) + e * o.spikeLean;
        if (xs === k.xl) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let xs = k.xr; xs >= k.xl - step; xs -= step) {
        const q = Math.max(xs, k.xl);
        const e = edge(q, c, false, fBot(k.rev));
        const y = k.yc(q) + e;
        ctx.lineTo(X(q, y) - e * o.spikeLean, y);
      }
      ctx.closePath();
      ctx.fill();

      // smeared flecks and specks scattered just beyond both edges.
      // Positions come from the seed, so they travel with the tip.
      const span = k.xr - k.xl;
      const NF = Math.min(1200, Math.round((o.flecks * span) / (5.7 * sc)));
      const s1 = o.seed + c * 17 + 200;
      for (let i = 0; i < NF; i++) {
        const q = k.xl + hash(i, s1) * span;
        const top = hash(i, s1 + 3) < 0.5;
        const e = edge(q, c, top, top ? fTop(k.rev) : fBot(k.rev));
        const r = hash(i, s1 + 7);
        // flecks crowd close to the edge and thin out further away
        const d = r * r * o.fleckReach * sc;
        const y = top ? k.yc(q) - e - d : k.yc(q) + e + d;
        blob(
          X(q, y) + (top ? e : -e) * o.spikeLean,
          y,
          (2 + Math.pow(hash(i, s1 + 13), 3) * o.fleckLength) * sc * (1 - 0.6 * r),
          (0.8 + hash(i, s1 + 17) * o.fleckThick) * sc * (1 - 0.4 * r),
        );
      }
    });

    // dry gaps eaten into the stroke near its edges
    let gapRot = (o.fleckDir === "travel" ? Math.PI / 2 : rot) + ((o.gapAngle || 0) * Math.PI) / 180;
    const gapBlob = (x: number, y: number, len: number, thick: number, turn: number) => {
      ctx.beginPath();
      ctx.ellipse(x, y, len / 2, thick / 2, gapRot + turn, 0, Math.PI * 2);
      ctx.fill();
    };
    const drawGaps = () => {
      // "cut" removes paint so the page shows through; "colour" paints over it instead
      const coloured = o.gapFill === "colour";
      ctx.fillStyle = coloured ? o.gapColor : "#000";
      ctx.globalCompositeOperation = coloured ? "source-atop" : "destination-out";
      cols.forEach((k, c) => {
        if (k.p <= 0 || k.p >= 1) return;
        const span = k.xr - k.xl;
        const NG = Math.min(1200, Math.round((o.gaps * span) / (13 * sc)));
        const s2 = o.seed + c * 19 + 400;
        for (let i = 0; i < NG; i++) {
          if (hash(i, s2 + 41) < (o.gapStay || 0)) continue; // this one is left behind instead
          const q = k.xl + hash(i, s2) * span;
          const top = hash(i, s2 + 3) < 0.5;
          const e = edge(q, c, top, top ? fTop(k.rev) : fBot(k.rev));
          const r = hash(i, s2 + 7);
          const d = r * HR * o.gapDepth;
          // push some gaps back into the paint the stroke has already laid down
          const back = Math.pow(hash(i, s2 + 23), 1.5) * (o.gapReach || 0) * sc * (isCover !== k.rev ? -1 : 1);
          const y = (top ? k.yc(q) - e + d : k.yc(q) + e - d) + back;
          gapBlob(
            X(q, y) + (top ? e : -e) * o.spikeLean,
            y,
            (2 + Math.pow(hash(i, s2 + 13), 3) * o.gapLength) * sc * (1 - 0.6 * r),
            (0.8 + hash(i, s2 + 17) * Math.max(0, (o.gapThick ?? 4.2) - 0.8)) * sc * (1 - 0.4 * r),
            ((hash(i, s2 + 29) - 0.5) * 2 * (o.gapAngleVary || 0) * Math.PI) / 180,
          );
        }
      });
      // gaps that stay: fixed on the page, they appear as the brush's leading
      // edge passes them and then get left behind as it moves on
      if ((o.gapStay || 0) > 0) {
        const range = LH + 2 * m;
        cols.forEach((k, c) => {
          if (k.p <= 0) return;
          const span = k.xr - k.xl;
          const NG = Math.min(1200, Math.round((o.gaps * span) / (13 * sc)));
          const n = Math.min(4000, Math.round((NG * o.gapStay * range) / Math.max(40 * sc, HR * Math.max(0.2, o.gapDepth))));
          const s2 = o.seed + c * 19 + 900;
          // spread them evenly: a jittered grid over the stroke, not pure random
          const nx = Math.max(1, Math.round(Math.sqrt((n * span) / range)));
          const ny = Math.max(1, Math.ceil(n / nx));
          for (let i = 0; i < nx * ny; i++) {
            const ix = i % nx;
            const iy = Math.floor(i / nx);
            const q = k.xl + ((ix + hash(i, s2)) / nx) * span;
            const u = (iy + hash(i, s2 + 3)) / ny;
            const r = hash(i, s2 + 7);
            const ya = k.rev ? LH + m - u * range : -m + u * range;
            const y = ya + o.tilt * (q - (c + 0.5) * CW);
            const e = edge(q, c, k.rev, k.rev ? fTop(k.rev) : fBot(k.rev));
            const lead = k.rev ? k.yc(q) - e : k.yc(q) + e;
            if (k.rev ? y < lead : y > lead) continue; // the brush hasn't reached it yet
            const savedRot = gapRot;
            gapRot = (o.fleckDir === "travel" ? Math.PI / 2 : rot) + ((o.gapStayAngle || 0) * Math.PI) / 180;
            gapBlob(
              X(q, y),
              y,
              (2 + Math.pow(hash(i, s2 + 13), 3) * o.gapLength) * sc * (1 - 0.6 * r),
              (0.8 + hash(i, s2 + 17) * Math.max(0, (o.gapThick ?? 4.2) - 0.8)) * sc * (1 - 0.4 * r),
              ((hash(i, s2 + 29) - 0.5) * 2 * (o.gapStayAngleVary || 0) * Math.PI) / 180,
            );
            gapRot = savedRot;
          }
        });
      }
      ctx.globalCompositeOperation = "source-over";
    };
    // With paint behind the tip, the gaps are cut after the paint goes down
    // (further below) so the page shows through them.
    if (o.background !== "paint") drawGaps();

    // 2) dry-brush streaks along the slanted edge between one column's tip
    //    and the next: thin, broken hairlines that fan out a little
    const NS = Math.round(o.streaks);
    if (NS > 0) {
      ctx.strokeStyle = makePaintFill(o, "aim", o.tipColor);
      ctx.lineCap = "butt";
      for (let c = 0; c < NC - 1; c++) {
        const a = cols[c];
        const b = cols[c + 1];
        if ((a.p <= 0 && b.p <= 0) || (a.p >= 1 && b.p >= 1)) continue;
        const xs = (c + 1) * CW;
        // run only through the gap between the two tips: start and stop at
        // the solid part of each tip so no streak crosses or pokes past it
        const solid = HR * (1 - o.spike);
        const lo = Math.min(a.yc(xs), b.yc(xs)) + solid;
        const hi = Math.max(a.yc(xs), b.yc(xs)) - solid;
        const span = hi - lo;
        if (span < 4) continue;
        for (let i = 0; i < NS; i++) {
          const s0 = o.seed + c * 13 + i * 3.7;
          // the first streak hugs the edge and runs its full length
          const main = i === 0;
          const off = main ? 0 : (hash(i, s0) - 0.5) * 2 * o.streakSpread * sc;
          const lean = main ? 0 : (hash(i, s0 + 5) - 0.5) * o.streakSpread * sc * 1.2;
          const f0 = main ? 0 : hash(i, s0 + 11) * 0.55;
          const f1 = main ? 1 : Math.min(1, f0 + 0.2 + hash(i, s0 + 17) * 0.7);
          ctx.lineWidth = Math.max(
            0.5,
            (main ? o.streakWidth * 0.73 : 0.5 + Math.pow(hash(i, s0 + 23), 2) * o.streakWidth) * sc,
          );
          // walk down the streak in dashes, skipping some to leave dry gaps
          let f = f0;
          let n = 0;
          while (f < f1) {
            const len = ((18 + hash(n, s0 + 31) * 70) * sc) / span;
            const end = Math.min(f1, f + len);
            if (hash(n, s0 + 41) > (main ? 0.12 : 0.3)) {
              const ya = lo + f * span;
              const yb = lo + end * span;
              ctx.beginPath();
              ctx.moveTo(X(xs, ya) + off + lean * (f - 0.5), ya);
              ctx.lineTo(X(xs, yb) + off + lean * (end - 0.5), yb);
              ctx.stroke();
            }
            f = end + ((2 + hash(n, s0 + 53) * 10) * sc) / span;
            n++;
          }
        }
      }
    }

    // 3) trail (or the still-covered area in reveal mode), painted behind the tip
    const img = useImg(o);
    const M = ctx.getTransform();
    if (img) texture(o); // grain on the tip only; the image brings its own texture
    ctx.setTransform(M);
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = makePaintFill(o, "aim", o.background === "paint" ? o.paintColor : o.trailColor);
    // fine bristle streaks along the long sides of each stroke: slivers of paint
    // dragged out past the edge, and slivers cut into it
    const sideStreaks = (k: (typeof cols)[number], c0: number, cut: boolean) => {
      const nAll = o.sideStreaks || 0;
      if (nAll <= 0) return;
      const yE = isCover !== k.rev ? -60 : LH + 60;
      const fwd = yE < 0 ? 1 : -1;
      const range = LH + 120;
      const n = Math.round((nAll * range) / (38 * sc));
      const tanA = Math.tan(((o.sideStreakAngle || 0) * Math.PI) / 180);
      for (let side = 0; side < 2; side++) {
        const base = side === 1 ? k.xr + 0.6 : k.xl - 0.6;
        const sx = side === 1 ? 1 : -1;
        const limit = k.yc(base);
        const s3 = o.seed + 800 + c0 * 23 + side * 5;
        for (let i = 0; i < n; i++) {
          if ((hash(i, s3 + 1) < (o.sideStreakCut ?? 0.5)) !== cut) continue;
          const yA = yE + fwd * ((i + hash(i, s3)) / n) * range;
          const L = (o.sideStreakLength || 0) * sc * (0.2 + Math.pow(hash(i, s3 + 2), 1.5) * 1.2);
          let yB = yA + fwd * L;
          if (fwd > 0 ? yA >= limit : yA <= limit) continue; // the brush hasn't got here yet
          if (fwd > 0 ? yB > limit : yB < limit) yB = limit;
          const w = (0.8 + hash(i, s3 + 3) * Math.max(0, (o.sideStreakThick || 0) - 0.8)) * sc;
          const d = Math.pow(hash(i, s3 + 4), 1.4) * (o.sideStreakReach || 0) * sc;
          const dir = (cut ? -1 : 1) * sx;
          const K = 7;
          const left: [number, number][] = [];
          const right: [number, number][] = [];
          for (let j = 0; j <= K; j++) {
            const t = j / K;
            const y = yA + (yB - yA) * t;
            const wt = o.sideStreakDir === "against" ? Math.min(1, (1 - t) / 0.15, t / 0.85 + 0.15) : Math.min(1, t / 0.15, (1 - t) / 0.85 + 0.0);
            const wv = (w / 2) * Math.max(0, o.sideStreakDir === "against" ? wt * Math.min(1, 0.15 + t) : wt);
            const xc = base + dir * d + tanA * (y - yA);
            left.push([X(xc - wv, y), y]);
            right.push([X(xc + wv, y), y]);
          }
          ctx.moveTo(left[0][0], left[0][1]);
          for (const q of left) ctx.lineTo(q[0], q[1]);
          for (let j = right.length - 1; j >= 0; j--) ctx.lineTo(right[j][0], right[j][1]);
          ctx.closePath();
        }
      }
    };

    for (const [c0, k] of cols.entries()) {
      const yEdge = isCover !== k.rev ? -60 : LH + 60;
      const yl = k.yc(k.xl);
      const yr = k.yc(k.xr);
      if (isCover ? k.p <= 0 : k.p >= 1) continue;
      ctx.beginPath();
      ctx.moveTo(X(k.xl - 0.6, yEdge), yEdge);
      ctx.lineTo(X(k.xr + 0.6, yEdge), yEdge);
      // the long sides of the stroke: bristle-by-bristle ragged, following any sway
      const rough = (side: number, y: number) => {
        const amp = (o.sideRough || 0) * sc;
        if (amp <= 0) return 0;
        const cw = Math.max(1.5, (o.sideRoughStep || 7) * sc);
        const f = y / cw;
        const i0 = Math.floor(f);
        const t = f - i0;
        const hv = (i: number) => Math.pow(hash(i, o.seed + 700 + side + c0 * 11), 2.4) * 1.3 - 0.3;
        const v = hv(i0) * (1 - t) + hv(i0 + 1) * t;
        return amp * v + amp * 0.35 * wave(y / sc / 110, o.seed + 710 + side + c0 * 7);
      };
      const stepY = Math.max(2, 3 * sc);
      const nr = Math.max(1, Math.ceil(Math.abs(yr - yEdge) / stepY));
      for (let i = 1; i <= nr; i++) {
        const y = yEdge + ((yr - yEdge) * i) / nr;
        ctx.lineTo(X(k.xr + 0.6 + rough(1, y), y), y);
      }
      const nl = Math.max(1, Math.ceil(Math.abs(yl - yEdge) / stepY));
      for (let i = 0; i <= nl; i++) {
        const y = yl + ((yEdge - yl) * i) / nl;
        ctx.lineTo(X(k.xl - 0.6 - rough(0, y), y), y);
      }
      ctx.closePath();
      if (img) {
        ctx.save();
        ctx.clip();
        cover();
        // solid ground behind the see-through image
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = IMAGE_BASE_COLOR;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
        ctx.setTransform(M);
        ctx.globalCompositeOperation = "destination-over";
      } else {
        ctx.fill();
        ctx.beginPath();
        sideStreaks(k, c0, false);
        ctx.fill();
      }
    }
    // cut streaks: slivers of the paint taken away along the side edges
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    ctx.beginPath();
    for (const [c0, k] of cols.entries()) {
      if (isCover ? k.p <= 0 : k.p >= 1) continue;
      sideStreaks(k, c0, true);
    }
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    if (o.background === "paint") {
      ctx.setTransform(M);
      drawGaps();
      bristles(o);
    }
    if (!img) texture(o);
  }

  resize();

  return {
    draw,
    resize,
    grainURL: () => (tileCanvas ? tileCanvas.toDataURL() : ""),
    setImage: (src, onLoad) => {
      const i = new Image();
      i.onload = () => {
        bg = i;
        onLoad?.();
      };
      i.src = src;
    },
  };
}
