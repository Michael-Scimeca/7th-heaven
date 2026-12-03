/**
 * Brush wipe engines for /brush-options-test.
 *
 * One engine per technique from the brush-transition research, all behind the
 * same cover() / uncover() interface so they can be compared like for like.
 * Framework-free: each engine owns a fixed full-screen element on <body>.
 * Brush textures are generated in code (no scanned brush tip yet).
 */

export type WipeEngineId =
  | "canvas-stamp"
  | "canvas-layered"
  | "canvas-layered-brushy"
  | "svg-stroke"
  | "svg-stroke-rough"
  | "sprite-mask"
  | "css-mask-grow"
  | "webgl-paint-map"
  | "webgl-fiber"
  | "fade";

export interface WipeOptions {
  /** Main ink colour of the cover. */
  color: string;
  /** Second colour (under-layer / wet edge). */
  accent: string;
  /** Length of one cover or one uncover, in ms. */
  duration: number;
  /**
   * Layered canvas engine only: ink colours in the order they go down.
   * The last one is the colour the screen ends up covered in.
   */
  layers?: string[];
  /** Brushy layered engine only: stroke layout, timing and brush feel. */
  variant?: BrushyVariant;
  /**
   * Canvas engines only: stroke width multiplier. Bigger strokes means fewer,
   * fatter ones, so the screen still fills. Default 1.
   */
  strokeScale?: number;
}

/** Everything that can be tuned on the brushy three-colour wipe. */
export interface BrushyVariant {
  /** Ink colours in the order they go down. The last one is the cover. */
  layers: string[];
  layout: "rows" | "cross" | "fan" | "burst" | "split";
  /** Split layout only: strokes close in from both edges, or open out from the middle. */
  split?: "in" | "out";
  /**
   * true = each stroke is one solid colour (stroke 1 the first layer colour,
   * stroke 2 the second, and so on) and the strokes together cover the page
   * as coloured bands. The stroke count is then exactly `rows`.
   */
  bands?: boolean;
  /** Stroke count on a 16:9 screen. Tall screens get more automatically. */
  rows: number;
  /** Stroke direction in degrees. 0 = across, 90 = down. */
  angle: number;
  /** true = strokes alternate direction, false = all go the same way. */
  alternate: boolean;
  order: "forward" | "reverse" | "random" | "center" | "edges";
  /** How far each stroke drifts sideways, in row heights. */
  tilt: number;
  /** Random S-curve per stroke, in row heights. */
  bow: number;
  /** Constant arch on every stroke, in row heights. */
  arc: number;
  /** Delay between strokes, as a share of the whole wipe. */
  stagger: number;
  /** Delay between colours, as a share of the whole wipe. */
  lag: number;
  /** Stroke width multiplier. */
  size: number;
  wobble: number;
  pressure: number;
  /** Width multiplier where the loaded brush lands. */
  head: number;
  /** Where along the stroke the tail starts to dry out (0..1). */
  tailStart: number;
  dryness: "wet" | "normal" | "dry";
  ease: "out" | "snap" | "inOut";
  /** Duration multiplier. */
  speed: number;
}

export interface WipeEngine {
  /** Build textures, sprites, shaders. Call once before anything else. */
  prepare(): Promise<void>;
  /** Paint the cover on. Resolves with the screen fully covered. */
  cover(): Promise<void>;
  /** Paint the cover off. Resolves with the screen fully clear. */
  uncover(): Promise<void>;
  /** Jump straight to fully covered (preloader start state). */
  setCovered(): void;
  destroy(): void;
}

export const SPRITE_FRAMES = 24;
const OVERLAY_Z = "2147483646"; // one below the maximum, above everything on the site

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

function hash(a: number, b: number): number {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** rAF timeline. fn gets the previous and current linear time, both 0..1. */
function runTimeline(duration: number, fn: (t0: number, t1: number) => void): Promise<void> {
  return new Promise((resolve) => {
    const start = performance.now();
    let prev = 0;
    const frame = (now: number) => {
      const t = clamp01((now - start) / duration);
      fn(prev, t);
      prev = t;
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });
}

function styleOverlay(el: HTMLElement | SVGElement) {
  const s = el.style;
  s.position = "fixed";
  s.left = "0";
  s.top = "0";
  s.width = "100vw";
  s.height = "100dvh";
  s.zIndex = OVERLAY_Z;
  s.pointerEvents = "none";
  s.contain = "strict";
  el.setAttribute("aria-hidden", "true");
}

function viewport() {
  return { w: window.innerWidth, h: window.innerHeight };
}

/**
 * Dry-brush tip, generated in code. Rows run along the stroke direction, so
 * the gaps between rows turn into bristle streaks when the tip is stamped.
 */
function makeBaseTip(): HTMLCanvasElement {
  const W = 256;
  const H = 128;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;
  for (let y = 0; y < H; y++) {
    const v = ((y + 0.5) / H) * 2 - 1;
    const env = Math.pow(Math.max(0, 1 - v * v), 0.35);
    const bristle = hash(y, 1) < 0.16 ? hash(y, 2) * 0.05 : 1;
    const a = env * bristle;
    if (a <= 0.004) continue;
    const inset = (1 - env) * W * 0.25 + hash(y, 4) * W * 0.12;
    const g = x.createLinearGradient(inset, 0, W - inset, 0);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.25, `rgba(0,0,0,${a})`);
    g.addColorStop(0.75, `rgba(0,0,0,${a})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(inset, y, W - inset * 2, 1);
  }
  return c;
}

function tintTip(base: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = base.width;
  c.height = base.height;
  const x = c.getContext("2d")!;
  x.drawImage(base, 0, 0);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

interface Stroke {
  p: [number, number][];
  delay: number;
  dur: number;
  /** Overrides the set's size for this stroke. */
  size?: number;
}

interface StrokeStyle {
  wobble: number;
  pressure: number;
  head: number;
  tailStart: number;
  /** Lower = the stroke keeps its full width closer to both ends. */
  taper: number;
  ease: (t: number) => number;
}

interface StrokeSet {
  strokes: Stroke[];
  size: number;
  seed: number;
  style?: StrokeStyle;
}

/** Overlapping diagonal strokes, alternating direction, that fill w x h. */
function buildStrokes(
  w: number,
  h: number,
  flip: boolean,
  seed: number,
  endOnScreen = false,
  scale = 1,
): StrokeSet {
  const rows = Math.max(2, Math.round(6 / scale));
  const gap = (h * 1.3) / rows;
  const stagger = 0.11;
  const dur = 1 - stagger * (rows - 1);
  const tilt = h * 0.16;
  const strokes: Stroke[] = [];
  for (let i = 0; i < rows; i++) {
    const ltr = (i % 2 === 0) !== flip;
    const y = -h * 0.2 + i * gap + (hash(i, seed) - 0.5) * gap * 0.2;
    const lead = endOnScreen ? 0.12 : 0.2;
    const over = endOnScreen ? 0.05 : 0.2; // short strokes lift off just past the edge
    const x0 = ltr ? -lead * w : (1 + lead) * w;
    const x1 = ltr ? (1 + over) * w : -over * w;
    const bow = (hash(i, seed + 9) - 0.5) * gap * 0.5;
    strokes.push({
      p: [
        [x0, y],
        [x0 + (x1 - x0) * 0.33, y + tilt * 0.3 + bow],
        [x0 + (x1 - x0) * 0.66, y + tilt * 0.7 - bow],
        [x1, y + tilt],
      ],
      delay: i * stagger,
      dur,
    });
  }
  return { strokes, size: gap * 1.55, seed };
}

function bezier(p: [number, number][], t: number): [number, number] {
  const u = 1 - t;
  return [
    u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0],
    u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1],
  ];
}

const STAMP_STEP = 0.012;

/** Stamp every brush dab that falls between timeline times t0 and t1. */
function stampRange(
  ctx: CanvasRenderingContext2D,
  set: StrokeSet,
  tip: HTMLCanvasElement,
  t0: number,
  t1: number,
) {
  set.strokes.forEach((s, i) => {
    const a = easeOutCubic(clamp01((t0 - s.delay) / s.dur));
    const b = easeOutCubic(clamp01((t1 - s.delay) / s.dur));
    if (b <= a) return;
    const first = a === 0 ? 0 : Math.floor(a / STAMP_STEP) + 1;
    const last = Math.floor(b / STAMP_STEP);
    for (let n = first; n <= last; n++) {
      const k = n * STAMP_STEP;
      const [x, y] = bezier(s.p, k);
      const [nx, ny] = bezier(s.p, Math.min(1, k + 0.01));
      const j = i * 1000 + n;
      const taper = Math.pow(Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, k))), 0.6);
      const width = set.size * taper * (0.94 + hash(j, set.seed) * 0.12);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(ny - y, nx - x) + (hash(j, set.seed + 1) - 0.5) * 0.07);
      ctx.globalAlpha = 0.85 + hash(j, set.seed + 2) * 0.15;
      ctx.drawImage(tip, -width * 0.35, -width / 2, width * 0.7, width);
      ctx.restore();
    }
  });
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------ */
/* Brushy stamping: several tips, loaded head, wobble, dry tail        */
/* ------------------------------------------------------------------ */

function vnoise(x: number, seed: number): number {
  const i = Math.floor(x);
  let f = x - i;
  f = f * f * (3 - 2 * f);
  return hash(i, seed) * (1 - f) + hash(i + 1, seed) * f;
}

/**
 * A rougher tip than makeBaseTip: bristle gaps come in clumps, both ends are
 * ragged, and speckle holes are punched through as baked-in grain.
 * dryness 0..1 sets how much of the tip is gap.
 */
function makeBrushyTip(seed: number, dryness: number): HTMLCanvasElement {
  const W = 256;
  const H = 128;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;
  for (let y = 0; y < H; y++) {
    const v = ((y + 0.5) / H) * 2 - 1;
    const env = Math.pow(Math.max(0, 1 - v * v), 0.3);
    const clump = vnoise(y / 7, seed) * 0.65 + hash(y, seed + 1) * 0.35;
    const isGap = clump < 0.22 + dryness * 0.4;
    const a = env * (isGap ? hash(y, seed + 2) * 0.04 : 0.72 + hash(y, seed + 3) * 0.28);
    if (a <= 0.004) continue;
    const inL = (1 - env) * W * 0.25 + hash(y, seed + 4) * W * (0.1 + dryness * 0.14);
    const inR = (1 - env) * W * 0.25 + hash(y, seed + 5) * W * (0.1 + dryness * 0.14);
    const g = x.createLinearGradient(inL, 0, W - inR, 0);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.2, `rgba(0,0,0,${a})`);
    g.addColorStop(0.8, `rgba(0,0,0,${a})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(inL, y, W - inL - inR, 1);
  }
  x.globalCompositeOperation = "destination-out";
  x.fillStyle = "#000";
  const specks = Math.round(120 + dryness * 520);
  for (let n = 0; n < specks; n++) {
    const len = 2 + hash(n, seed + 8) * (6 + dryness * 14);
    x.globalAlpha = 0.35 + hash(n, seed + 9) * 0.65;
    x.fillRect(hash(n, seed + 6) * W, hash(n, seed + 7) * H, len, 1);
  }
  x.globalAlpha = 1;
  x.globalCompositeOperation = "source-over";
  return c;
}

interface TipSet {
  wet: HTMLCanvasElement[];
  dry: HTMLCanvasElement[];
}

/** A slightly darker shade of a hex colour, for the paint under the bristles. */
function shade(hex: string, amount: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = (v: number) => Math.round(v * (1 - amount));
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

/** Solid, gap-free tip used as the opaque core of a band stroke. */
function makeCoreTip(color: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 32;
  c.height = 32;
  const x = c.getContext("2d")!;
  x.fillStyle = shade(color, 0.14);
  x.fillRect(0, 0, 32, 32);
  return c;
}

const TIP_DRYNESS = {
  wet: { wet: 0.02, dry: 0.4 },
  normal: { wet: 0.12, dry: 0.7 },
  dry: { wet: 0.34, dry: 0.92 },
} as const;

const brushyBases: Partial<Record<keyof typeof TIP_DRYNESS, TipSet>> = {};

function makeTipSet(color: string, dryness: keyof typeof TIP_DRYNESS = "normal"): TipSet {
  let bases = brushyBases[dryness];
  if (!bases) {
    const d = TIP_DRYNESS[dryness];
    bases = {
      wet: [31, 47, 59, 73].map((seed) => makeBrushyTip(seed, d.wet)),
      dry: [83, 97, 109].map((seed) => makeBrushyTip(seed, d.dry)),
    };
    brushyBases[dryness] = bases;
  }
  return {
    wet: bases.wet.map((t) => tintTip(t, color)),
    dry: bases.dry.map((t) => tintTip(t, color)),
  };
}

const DEFAULT_STYLE: StrokeStyle = {
  wobble: 0.14,
  pressure: 0.3,
  head: 1.2,
  tailStart: 0.7,
  taper: 0.6,
  ease: easeOutCubic,
};

const EASES = {
  out: easeOutCubic,
  snap: (t: number) => 1 - Math.pow(1 - t, 5),
  inOut: easeInOutCubic,
} as const;

/** Stroke layout for one brushy variant, fitted to w x h. */
function buildVariantStrokes(
  w: number,
  h: number,
  flip: boolean,
  seed: number,
  v: BrushyVariant,
  scale = 1,
): StrokeSet {
  const strokes: Stroke[] = [];

  const addRows = (angleDeg: number, split?: "in" | "out") => {
    const th = (angleDeg * Math.PI) / 180;
    const c = Math.cos(th);
    const sn = Math.sin(th);
    // Size of the screen as seen along and across the stroke direction.
    const along = Math.abs(w * c) + Math.abs(h * sn);
    const across = Math.abs(w * sn) + Math.abs(h * c);
    const n = v.bands
      ? v.rows
      : Math.min(
          14,
          Math.max(2, Math.round((v.rows / scale) * Math.sqrt(across / along / 0.5625))),
        );
    const gap = (across * 1.14) / n;
    const tilt = gap * v.tilt;
    const base = strokes.length;
    for (let i = 0; i < n; i++) {
      const fwd = v.alternate ? (i % 2 === 0) !== flip : !flip;
      // Three bands: fat outer strokes and a slimmer middle one, so each
      // colour ends up with a similar share of the screen.
      const evenBands = v.bands && n === 3;
      const y = evenBands
        ? (i - 1) * across * 0.38
        : -across * 0.57 + (i + 0.5) * gap - tilt / 2 + (hash(base + i, seed) - 0.5) * gap * 0.2;
      const strokeSize = evenBands
        ? across * (i === 1 ? 0.54 : 0.66)
        : gap * 1.55 * v.size;
      const bow = (hash(base + i, seed + 9) - 0.5) * gap * v.bow;
      const arc = gap * v.arc;
      // One full-width stroke, or two half strokes that meet in the middle.
      // Band strokes start and end well off screen, so the part you see is
      // the full-width middle of the stroke, never the tapered ends.
      const lead = v.bands ? 0.78 : 0.62;
      const exit = v.bands ? 0.78 : 0.55;
      const spans: [number, number][] = !split
        ? [[(fwd ? -1 : 1) * along * lead, (fwd ? 1 : -1) * along * exit]]
        : split === "in"
          ? [
              [-along * 0.62, along * 0.07],
              [along * 0.62, -along * 0.07],
            ]
          : [
              [along * 0.07, -along * 0.56],
              [-along * 0.07, along * 0.56],
            ];
      spans.forEach(([x0, x1], half) => {
        const sign = half === 0 ? 1 : -1;
        const local: [number, number][] = [
          [x0, y],
          [x0 + (x1 - x0) * 0.33, y + tilt * 0.3 * sign + bow - arc],
          [x0 + (x1 - x0) * 0.66, y + tilt * 0.7 * sign - bow - arc],
          [x1, y + tilt * sign],
        ];
        strokes.push({
          p: local.map(([lx, ly]) => [w / 2 + lx * c - ly * sn, h / 2 + lx * sn + ly * c]) as [
            number,
            number,
          ][],
          delay: 0,
          dur: 1,
          size: strokeSize,
        });
      });
    }
  };

  if (v.layout === "fan") {
    // Every stroke starts at one corner and sweeps out across the screen.
    const n = Math.max(3, Math.round(v.rows / scale));
    const diag = Math.hypot(w, h);
    const px = flip ? w : 0;
    const py = flip ? 0 : h;
    const from = -8;
    const sweep = 106;
    for (let i = 0; i < n; i++) {
      const deg = from + (sweep * (i + 0.5)) / n;
      const a = (deg * Math.PI) / 180;
      const dx = (flip ? -1 : 1) * Math.cos(a);
      const dy = (flip ? 1 : -1) * Math.sin(a);
      const nx = -dy;
      const ny = dx;
      const bow = (hash(i, seed + 9) - 0.5) * diag * 0.06 * v.bow;
      const pt = (d: number, off: number): [number, number] => [
        px + dx * d + nx * off,
        py + dy * d + ny * off,
      ];
      strokes.push({
        p: [pt(-diag * 0.1, 0), pt(diag * 0.3, bow), pt(diag * 0.7, -bow), pt(diag * 1.04, 0)],
        delay: 0,
        dur: 1,
        size: diag * ((sweep / n) * (Math.PI / 180)) * 1.5 * v.size,
      });
    }
  } else if (v.layout === "burst") {
    // Strokes shoot out from the middle of the screen in every direction.
    const n = Math.max(8, Math.round((v.rows * 1.6) / scale)); // fewer would mean huge, costly stamps
    const diag = Math.hypot(w, h);
    const spin = (flip ? Math.PI / n : 0) + (v.angle * Math.PI) / 180;
    for (let i = 0; i < n; i++) {
      const a = spin + (Math.PI * 2 * i) / n + (hash(i, seed) - 0.5) * 0.12;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const bow = (hash(i, seed + 9) - 0.5) * diag * 0.08 * v.bow;
      const pt = (d: number, off: number): [number, number] => [
        w / 2 + dx * d - dy * off,
        h / 2 + dy * d + dx * off,
      ];
      strokes.push({
        p: [pt(-diag * 0.06, 0), pt(diag * 0.18, bow), pt(diag * 0.4, -bow), pt(diag * 0.6, 0)],
        delay: 0,
        dur: 1,
        size: diag * 0.5 * ((Math.PI * 2) / n) * 1.05 * v.size,
      });
    }
  } else if (v.layout === "split") {
    addRows(v.angle, v.split ?? "in");
  } else if (v.layout === "cross") {
    addRows(v.angle);
    addRows(v.angle + 90);
  } else {
    addRows(v.angle);
  }

  // Timing: which stroke goes when.
  const m = strokes.length;
  const stagger = m > 1 ? Math.min(v.stagger, 0.8 / (m - 1)) : 0;
  const dur = 1 - stagger * (m - 1);
  const rank = strokes.map((_s, i) => i);
  if (v.order === "reverse") rank.reverse();
  else if (v.order === "random") rank.sort((p, q) => hash(p, seed + 3) - hash(q, seed + 3));
  else if (v.order === "center") {
    rank.sort((p, q) => Math.abs(p - (m - 1) / 2) - Math.abs(q - (m - 1) / 2));
  } else if (v.order === "edges") {
    rank.sort((p, q) => Math.abs(q - (m - 1) / 2) - Math.abs(p - (m - 1) / 2));
  }
  rank.forEach((strokeIndex, position) => {
    strokes[strokeIndex].delay = position * stagger;
    strokes[strokeIndex].dur = dur;
  });

  return {
    strokes,
    size: strokes[0]?.size ?? h * 0.3,
    seed,
    style: {
      wobble: v.wobble,
      pressure: v.pressure,
      head: v.head,
      tailStart: v.tailStart,
      // Band strokes must stay wide edge to edge, or the colours leave wedges.
      taper: v.bands ? 0.2 : 0.6,
      ease: EASES[v.ease],
    },
  };
}

/**
 * Like stampRange, with the brush behaviour added: a loaded head, pressure
 * and path wobble along the stroke, a different tip per stroke, and (when
 * dryTail is on) a tail that thins out, opens up and switches to dry tips.
 */
function stampRangeBrushy(
  ctx: CanvasRenderingContext2D,
  set: StrokeSet,
  tips: TipSet,
  t0: number,
  t1: number,
  dryTail: boolean,
  /**
   * Solid tip painted behind every dab. With it the stroke is fully opaque:
   * the gaps between bristles show this colour, not the page underneath.
   */
  core?: HTMLCanvasElement,
) {
  const st = set.style ?? DEFAULT_STYLE;
  set.strokes.forEach((s, i) => {
    const a = st.ease(clamp01((t0 - s.delay) / s.dur));
    const b = st.ease(clamp01((t1 - s.delay) / s.dur));
    if (b <= a) return;
    const size = s.size ?? set.size;
    const first = a === 0 ? 0 : Math.floor(a / STAMP_STEP) + 1;
    const last = Math.floor(b / STAMP_STEP);
    const tailSpan = Math.max(0.05, 1 - st.tailStart);
    for (let n = first; n <= last; n++) {
      const k = n * STAMP_STEP;
      const j = i * 1000 + n;
      const tail = dryTail ? clamp01((k - st.tailStart) / tailSpan) : 0;
      const skip = tail > 0 && hash(j, set.seed + 5) < tail * 0.5; // spacing opens up
      if (skip && !core) continue;
      const [px, py] = bezier(s.p, k);
      const [qx, qy] = bezier(s.p, Math.min(1, k + 0.01));
      const dx = qx - px;
      const dy = qy - py;
      const len = Math.hypot(dx, dy) || 1;
      const wobble = (vnoise(k * 7, set.seed + i * 13) - 0.5) * size * st.wobble;
      const pressure = 1 - st.pressure / 2 + vnoise(k * 4, set.seed + i * 29) * st.pressure;
      const head = k < 0.06 ? st.head : 1; // the loaded brush lands heavy
      const taper = Math.pow(Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, k))), st.taper);
      const width =
        size * taper * pressure * head * (1 - tail * 0.18) * (0.94 + hash(j, set.seed) * 0.12);
      const pool = tail > 0.3 ? tips.dry : tips.wet;
      const tip = pool[i % pool.length];
      ctx.save();
      ctx.translate(px + (-dy / len) * wobble, py + (dx / len) * wobble);
      if (core) {
        // Painted behind what is already there, so it never hides texture.
        ctx.save();
        ctx.rotate(Math.atan2(dy, dx));
        ctx.globalCompositeOperation = "destination-over";
        ctx.globalAlpha = 1;
        const cw = size * taper * pressure * 0.9;
        ctx.drawImage(core, -cw * 0.4, -cw / 2, cw * 0.8, cw);
        ctx.restore();
        if (skip) {
          ctx.restore();
          continue;
        }
      }
      ctx.rotate(Math.atan2(dy, dx) + (hash(j, set.seed + 1) - 0.5) * (0.07 + tail * 0.08));
      ctx.globalAlpha = (0.85 + hash(j, set.seed + 2) * 0.15) * (1 - tail * 0.55);
      ctx.drawImage(tip, -width * 0.35, -width / 2, width * 0.7, width);
      ctx.restore();
    }
  });
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------------ */
/* 1 + 2. Canvas 2D stamped strokes (single colour, or two layers)     */
/* ------------------------------------------------------------------ */

class CanvasStampEngine implements WipeEngine {
  private canvas = document.createElement("canvas");
  private ctx = this.canvas.getContext("2d")!;
  private mainTip!: HTMLCanvasElement;
  private underTips: HTMLCanvasElement[] = [];
  private mainSet!: TipSet;
  private underSets: TipSet[] = [];
  /** Bands mode: one solid core tip per colour, in layer order. */
  private coreTips: HTMLCanvasElement[] = [];
  private solidColor: string;
  private w = 0;
  private h = 0;

  constructor(
    private o: WipeOptions,
    private layered: boolean,
    private brushy = false,
  ) {
    const layers = this.layerColors();
    this.solidColor = layered ? layers[layers.length - 1] : o.color;
    styleOverlay(this.canvas);
    document.body.appendChild(this.canvas);
  }

  private layerColors(): string[] {
    const o = this.o;
    if (o.variant && o.variant.layers.length > 1) return o.variant.layers;
    return o.layers && o.layers.length > 1 ? o.layers : [o.accent, o.color];
  }

  private brushyStrokes(flip: boolean, seed: number): StrokeSet {
    const v = this.o.variant;
    const scale = this.o.strokeScale ?? 1;
    return v
      ? buildVariantStrokes(this.w, this.h, flip, seed, v, scale)
      : buildStrokes(this.w, this.h, flip, seed, true, scale);
  }

  async prepare() {
    const base = makeBaseTip();
    const layers = this.layerColors();
    this.mainTip = tintTip(base, this.solidColor);
    this.underTips = this.layered ? layers.slice(0, -1).map((c) => tintTip(base, c)) : [];
    if (this.brushy) {
      const dryness = this.o.variant?.dryness ?? "normal";
      this.mainSet = makeTipSet(this.solidColor, dryness);
      this.underSets = this.layered ? layers.slice(0, -1).map((c) => makeTipSet(c, dryness)) : [];
      this.coreTips = this.o.variant?.bands ? layers.map((c) => makeCoreTip(c)) : [];
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const { w, h } = viewport();
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private fillSolid() {
    const c = this.ctx;
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.fillStyle = this.solidColor;
    c.fillRect(0, 0, this.w, this.h);
  }

  setCovered() {
    if (this.o.variant?.bands) this.paintBandsInstant();
    else this.fillSolid();
  }

  /** Bands mode: one stroke set and tip set per colour. */
  private bandSets(
    set: StrokeSet,
  ): { set: StrokeSet; tips: TipSet; core: HTMLCanvasElement }[] {
    const all = [...this.underSets, this.mainSet];
    return all.map((tips, k) => ({
      tips,
      core: this.coreTips[k],
      set: { ...set, strokes: set.strokes.filter((_s, i) => i % all.length === k) },
    }));
  }

  /** Bands mode: fill whatever the strokes left open, behind the paint. */
  private fillGaps(alpha: number) {
    const c = this.ctx;
    c.globalCompositeOperation = "destination-over";
    c.globalAlpha = alpha;
    c.fillStyle = "#0b0912";
    c.fillRect(0, 0, this.w, this.h);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }

  /** Bands mode: the finished cover, drawn in one go (preloader start). */
  private paintBandsInstant() {
    const c = this.ctx;
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, this.w, this.h);
    const set = this.brushyStrokes(false, 11);
    this.bandSets(set).forEach((b) => stampRangeBrushy(c, b.set, b.tips, 0, 1, true, b.core));
    this.fillGaps(1);
  }

  private async coverBrushy() {
    const c = this.ctx;
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, this.w, this.h);
    const set = this.brushyStrokes(false, 11);
    if (this.o.variant?.bands) {
      const bands = this.bandSets(set);
      await runTimeline(this.o.duration * this.o.variant.speed, (t0, t1) => {
        bands.forEach((b) => stampRangeBrushy(c, b.set, b.tips, t0, t1, true, b.core));
      });
      await runTimeline(180, () => this.fillGaps(0.3));
      this.fillGaps(1);
      return;
    }
    const sets = [...this.underSets, this.mainSet];
    const lag = this.o.variant?.lag ?? 0.16;
    const span = 1 + lag * (sets.length - 1);
    const duration = this.o.duration * (this.o.variant?.speed ?? 1);
    await runTimeline(duration * span, (t0, t1) => {
      sets.forEach((tips, i) =>
        stampRangeBrushy(c, set, tips, t0 * span - lag * i, t1 * span - lag * i, true),
      );
    });
    // The dry tails leave gaps on purpose, so close them with a short wash
    // instead of a hard pop.
    c.fillStyle = this.solidColor;
    await runTimeline(180, () => {
      c.globalAlpha = 0.3;
      c.fillRect(0, 0, this.w, this.h);
    });
    this.fillSolid();
  }

  private async uncoverBrushy() {
    const c = this.ctx;
    if (this.o.variant?.bands) {
      this.paintBandsInstant();
      // Same directions as the cover: swipe one way, back, then across again.
      const eraser = this.brushyStrokes(false, 23);
      c.globalCompositeOperation = "destination-out";
      await runTimeline(this.o.duration * this.o.variant.speed, (t0, t1) => {
        stampRangeBrushy(c, eraser, this.mainSet, t0, t1, false);
      });
      c.globalCompositeOperation = "source-over";
      await runTimeline(180, (_t0, t1) => {
        this.canvas.style.opacity = String(1 - t1);
      });
      c.clearRect(0, 0, this.w, this.h);
      this.canvas.style.opacity = "1";
      return;
    }
    this.fillSolid();
    const set = this.brushyStrokes(true, 23);
    const sets = [...this.underSets].reverse();
    const lag = this.o.variant?.lag ?? 0.16;
    const span = 1 + lag * sets.length;
    const duration = this.o.duration * (this.o.variant?.speed ?? 1);
    await runTimeline(duration * span, (t0, t1) => {
      c.globalCompositeOperation = "source-over";
      sets.forEach((tips, i) =>
        stampRangeBrushy(c, set, tips, t0 * span - lag * i, t1 * span - lag * i, true),
      );
      c.globalCompositeOperation = "destination-out";
      const e = lag * sets.length;
      stampRangeBrushy(c, set, this.mainSet, t0 * span - e, t1 * span - e, false);
    });
    c.globalCompositeOperation = "source-over";
    // Whatever streaks the eraser missed fade out rather than vanish.
    await runTimeline(180, (_t0, t1) => {
      this.canvas.style.opacity = String(1 - t1);
    });
    c.clearRect(0, 0, this.w, this.h);
    this.canvas.style.opacity = "1";
  }

  async cover() {
    if (this.brushy) return this.coverBrushy();
    const c = this.ctx;
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, this.w, this.h);
    const set = buildStrokes(this.w, this.h, false, 11, false, this.o.strokeScale ?? 1);
    if (this.layered) {
      // Each colour follows a beat behind the one before; the last one wins.
      const tips = [...this.underTips, this.mainTip];
      const lag = 0.16;
      const span = 1 + lag * (tips.length - 1);
      await runTimeline(this.o.duration * span, (t0, t1) => {
        tips.forEach((tip, i) => stampRange(c, set, tip, t0 * span - lag * i, t1 * span - lag * i));
      });
    } else {
      await runTimeline(this.o.duration, (t0, t1) => stampRange(c, set, this.mainTip, t0, t1));
    }
    this.fillSolid(); // safety pass: no pinholes
  }

  async uncover() {
    if (this.brushy) return this.uncoverBrushy();
    const c = this.ctx;
    this.fillSolid();
    const set = buildStrokes(this.w, this.h, true, 23, false, this.o.strokeScale ?? 1);
    if (this.layered) {
      // Colours brush back over the cover in reverse order, then the same
      // strokes erase them, so the reveal shows every layer too.
      const tips = [...this.underTips].reverse();
      const lag = 0.16;
      const span = 1 + lag * tips.length;
      await runTimeline(this.o.duration * span, (t0, t1) => {
        c.globalCompositeOperation = "source-over";
        tips.forEach((tip, i) => stampRange(c, set, tip, t0 * span - lag * i, t1 * span - lag * i));
        c.globalCompositeOperation = "destination-out";
        const e = lag * tips.length;
        stampRange(c, set, this.mainTip, t0 * span - e, t1 * span - e);
      });
    } else {
      c.globalCompositeOperation = "destination-out";
      await runTimeline(this.o.duration, (t0, t1) => stampRange(c, set, this.mainTip, t0, t1));
    }
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, this.w, this.h);
  }

  destroy() {
    this.canvas.width = 1; // release canvas memory on iOS before discarding
    this.canvas.height = 1;
    this.canvas.remove();
  }
}

/* ------------------------------------------------------------------ */
/* 3 + 4. SVG mask, one thick stroke drawn with stroke-dashoffset      */
/* ------------------------------------------------------------------ */

let svgUid = 0;

class SvgStrokeEngine implements WipeEngine {
  private svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  private uid = `bo-svg-${++svgUid}`;

  constructor(
    private o: WipeOptions,
    private rough: boolean,
  ) {
    styleOverlay(this.svg);
    document.body.appendChild(this.svg);
  }

  async prepare() {}

  private build(mode: "cover" | "uncover"): SVGPathElement {
    const { w, h } = viewport();
    this.svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    this.svg.setAttribute("preserveAspectRatio", "none");
    const passes = 5;
    const gap = (h * 1.1) / passes;
    let d = "";
    for (let i = 0; i <= passes; i++) {
      const x = i % 2 === 0 ? -0.2 * w : 1.2 * w;
      const y = -0.05 * h + i * gap - gap * 0.5;
      d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    const base = mode === "cover" ? "#000" : "#fff";
    const ink = mode === "cover" ? "#fff" : "#000";
    const filter = this.rough
      ? `<filter id="${this.uid}-f" x="-10%" y="-10%" width="120%" height="120%">
           <feTurbulence type="fractalNoise" baseFrequency="0.004 0.05" numOctaves="2" seed="7"/>
           <feDisplacementMap in="SourceGraphic" scale="${Math.round(gap * 0.45)}" xChannelSelector="R" yChannelSelector="G"/>
         </filter>`
      : "";
    this.svg.innerHTML = `
      <defs>
        ${filter}
        <mask id="${this.uid}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
          <rect width="${w}" height="${h}" fill="${base}"/>
          <path d="${d}" fill="none" stroke="${ink}" stroke-width="${(gap * 1.7).toFixed(1)}"
            stroke-linecap="round" stroke-linejoin="round" pathLength="1"
            stroke-dasharray="1 1" stroke-dashoffset="1" ${this.rough ? `filter="url(#${this.uid}-f)"` : ""}/>
        </mask>
      </defs>
      <rect width="${w}" height="${h}" fill="${this.o.color}" mask="url(#${this.uid}-m)"/>`;
    return this.svg.querySelector("path")!;
  }

  private solid() {
    const { w, h } = viewport();
    this.svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    this.svg.innerHTML = `<rect width="${w}" height="${h}" fill="${this.o.color}"/>`;
  }

  setCovered() {
    this.solid();
  }

  async cover() {
    const path = this.build("cover");
    await runTimeline(this.o.duration, (_t0, t1) => {
      path.setAttribute("stroke-dashoffset", String(1 - easeInOutCubic(t1)));
    });
    this.solid();
  }

  async uncover() {
    const path = this.build("uncover");
    await runTimeline(this.o.duration, (_t0, t1) => {
      path.setAttribute("stroke-dashoffset", String(1 - easeInOutCubic(t1)));
    });
    this.svg.innerHTML = "";
  }

  destroy() {
    this.svg.remove();
  }
}

/* ------------------------------------------------------------------ */
/* 5. Sprite-sheet mask (frame strip stepped across mask-position)     */
/* ------------------------------------------------------------------ */

/**
 * Renders the stamped-stroke wipe into a horizontal strip of frames.
 * Frame 0 is empty, the last frame is solid. Returns a blob: URL.
 */
export async function buildSpriteStrip(frames = SPRITE_FRAMES): Promise<string> {
  const { w, h } = viewport();
  const fw = w >= h ? 480 : 240;
  const fh = Math.max(1, Math.round((fw * h) / w));
  const tip = tintTip(makeBaseTip(), "#000");
  const set = buildStrokes(fw, fh, false, 11);
  const frame = document.createElement("canvas");
  frame.width = fw;
  frame.height = fh;
  const fx = frame.getContext("2d")!;
  const strip = document.createElement("canvas");
  strip.width = fw * frames;
  strip.height = fh;
  const sx = strip.getContext("2d")!;
  for (let i = 1; i < frames; i++) {
    stampRange(fx, set, tip, (i - 1) / (frames - 1), i / (frames - 1));
    if (i === frames - 1) {
      fx.fillStyle = "#000";
      fx.fillRect(0, 0, fw, fh);
    }
    sx.drawImage(frame, i * fw, 0);
  }
  const blob = await new Promise<Blob | null>((res) => strip.toBlob(res, "image/png"));
  strip.width = 1;
  frame.width = 1;
  if (!blob) throw new Error("Could not build the brush sprite strip");
  return URL.createObjectURL(blob);
}

function setMask(el: HTMLElement, prop: string, value: string) {
  el.style.setProperty(`-webkit-mask-${prop}`, value);
  el.style.setProperty(`mask-${prop}`, value);
}

function clearMask(el: HTMLElement) {
  for (const p of ["image", "size", "position", "repeat", "composite"]) {
    el.style.removeProperty(`-webkit-mask-${p}`);
    el.style.removeProperty(`mask-${p}`);
  }
}

class SpriteMaskEngine implements WipeEngine {
  private el = document.createElement("div");
  private url = "";

  constructor(private o: WipeOptions) {
    styleOverlay(this.el);
    this.el.style.background = o.color;
    this.el.style.display = "none";
    document.body.appendChild(this.el);
  }

  async prepare() {
    this.url = await buildSpriteStrip(SPRITE_FRAMES);
    await new Promise<void>((res) => {
      const img = new Image();
      img.onload = img.onerror = () => res();
      img.src = this.url;
    });
  }

  private applyMask(frame: number) {
    setMask(this.el, "image", `url("${this.url}")`);
    setMask(this.el, "repeat", "no-repeat");
    setMask(this.el, "size", `${SPRITE_FRAMES * 100}% 100%`);
    this.setFrame(frame);
    this.el.style.display = "block";
  }

  private setFrame(frame: number) {
    setMask(this.el, "position", `${(frame / (SPRITE_FRAMES - 1)) * 100}% 0%`);
  }

  setCovered() {
    clearMask(this.el);
    this.el.style.display = "block";
  }

  async cover() {
    this.applyMask(0);
    await runTimeline(this.o.duration, (_t0, t1) => {
      this.setFrame(Math.round(t1 * (SPRITE_FRAMES - 1)));
    });
    clearMask(this.el);
  }

  async uncover() {
    this.applyMask(SPRITE_FRAMES - 1);
    await runTimeline(this.o.duration, (_t0, t1) => {
      this.setFrame(Math.round((1 - t1) * (SPRITE_FRAMES - 1)));
    });
    this.el.style.display = "none";
  }

  destroy() {
    this.el.remove();
    if (this.url) URL.revokeObjectURL(this.url);
  }
}

/* ------------------------------------------------------------------ */
/* 6. CSS mask: one brush blot that grows from the centre              */
/* ------------------------------------------------------------------ */

const BLOT_SIZE = 512;
const BLOT_CORE = 104; // radius of the guaranteed-solid centre, in blot px

async function buildBlot(): Promise<string> {
  const tip = tintTip(makeBaseTip(), "#000");
  const c = document.createElement("canvas");
  c.width = BLOT_SIZE;
  c.height = BLOT_SIZE;
  const x = c.getContext("2d")!;
  const mid = BLOT_SIZE / 2;
  x.beginPath();
  x.arc(mid, mid, BLOT_CORE + 6, 0, Math.PI * 2);
  x.fill();
  for (let n = 0; n < 150; n++) {
    const ang = hash(n, 1) * Math.PI * 2;
    const r = 60 + hash(n, 2) * 75;
    const size = 90 + hash(n, 3) * 80;
    x.save();
    x.translate(mid + Math.cos(ang) * r, mid + Math.sin(ang) * r);
    x.rotate(ang + (hash(n, 4) - 0.5) * 0.5);
    x.drawImage(tip, -size * 0.6, -size / 2, size * 1.2, size);
    x.restore();
  }
  const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/png"));
  if (!blob) throw new Error("Could not build the brush blot");
  return URL.createObjectURL(blob);
}

class CssMaskGrowEngine implements WipeEngine {
  private el = document.createElement("div");
  private url = "";

  constructor(private o: WipeOptions) {
    styleOverlay(this.el);
    this.el.style.background = o.color;
    this.el.style.display = "none";
    document.body.appendChild(this.el);
  }

  async prepare() {
    this.url = await buildBlot();
    await new Promise<void>((res) => {
      const img = new Image();
      img.onload = img.onerror = () => res();
      img.src = this.url;
    });
  }

  /** Blot size, in px, at which its solid core covers the whole viewport. */
  private fullSize() {
    const { w, h } = viewport();
    return (Math.hypot(w, h) / 2 / (BLOT_CORE / BLOT_SIZE)) * 1.04;
  }

  setCovered() {
    clearMask(this.el);
    this.el.style.display = "block";
  }

  async cover() {
    const full = this.fullSize();
    setMask(this.el, "image", `url("${this.url}")`);
    setMask(this.el, "repeat", "no-repeat");
    setMask(this.el, "position", "center");
    setMask(this.el, "size", "0px 0px");
    this.el.style.display = "block";
    await runTimeline(this.o.duration, (_t0, t1) => {
      const s = full * Math.pow(t1, 2.2);
      setMask(this.el, "size", `${s.toFixed(1)}px ${s.toFixed(1)}px`);
    });
    clearMask(this.el);
  }

  async uncover() {
    // Solid layer minus the growing blot = a brush-shaped hole.
    const full = this.fullSize();
    setMask(this.el, "image", `url("${this.url}"), linear-gradient(#000, #000)`);
    setMask(this.el, "repeat", "no-repeat");
    setMask(this.el, "position", "center");
    setMask(this.el, "size", "0px 0px, 100% 100%");
    this.el.style.setProperty("-webkit-mask-composite", "xor");
    this.el.style.setProperty("mask-composite", "exclude");
    this.el.style.display = "block";
    await runTimeline(this.o.duration, (_t0, t1) => {
      const s = full * Math.pow(t1, 2.2);
      setMask(this.el, "size", `${s.toFixed(1)}px ${s.toFixed(1)}px, 100% 100%`);
    });
    this.el.style.display = "none";
    clearMask(this.el);
  }

  destroy() {
    this.el.remove();
    if (this.url) URL.revokeObjectURL(this.url);
  }
}

/* ------------------------------------------------------------------ */
/* 7 + 8. WebGL threshold shader (paint-order map, or fibre noise)     */
/* ------------------------------------------------------------------ */

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uOrder;
uniform float uProgress;
uniform float uMode;   // 0 = paint-order texture, 1 = procedural fibres
uniform float uInvert; // 0 = cover, 1 = uncover
uniform float uFlip;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec2 uRes;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = vUv;
  if (uFlip > 0.5) uv.x = 1.0 - uv.x;
  float order;
  if (uMode < 0.5) {
    order = texture2D(uOrder, uv).r;
    order += (noise(uv * uRes * 0.35) - 0.5) * 0.03;
  } else {
    float fibres = fbm(vec2(uv.x * 2.5, uv.y * 70.0));
    float body = fbm(uv * 3.0);
    order = uv.x * 0.55 + fibres * 0.3 + body * 0.15;
  }
  float painted = 1.0 - smoothstep(uProgress - 0.015, uProgress + 0.015, order);
  float a = mix(painted, 1.0 - painted, uInvert);
  float rim = smoothstep(0.07, 0.0, abs(uProgress - order));
  vec3 col = mix(uColor, uAccent, rim * 0.85);
  gl_FragColor = vec4(col * a, a);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [0, 0, 0];
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * Grayscale "paint-order map": dark = painted first, white = painted last.
 * Here it is generated from the stamped strokes; a hand-painted map would
 * drop in at the same place.
 */
function buildPaintOrderMap(): HTMLCanvasElement {
  const { w, h } = viewport();
  const mw = 512;
  const mh = Math.max(64, Math.min(1024, Math.round((mw * h) / w)));
  const c = document.createElement("canvas");
  c.width = mw;
  c.height = mh;
  const x = c.getContext("2d")!;
  const base = makeBaseTip();
  const set = buildStrokes(mw, mh, false, 11);
  const steps = 48;
  x.globalCompositeOperation = "destination-over"; // earliest paint wins
  for (let m = 0; m < steps; m++) {
    const g = Math.round((m / (steps - 1)) * 232);
    stampRange(x, set, tintTip(base, `rgb(${g},${g},${g})`), m / steps, (m + 1) / steps);
  }
  x.fillStyle = "#fff";
  x.fillRect(0, 0, mw, mh);
  return c;
}

class WebglThresholdEngine implements WipeEngine {
  private canvas = document.createElement("canvas");
  private gl: WebGLRenderingContext | null = null;
  private u: Record<string, WebGLUniformLocation | null> = {};

  constructor(
    private o: WipeOptions,
    private procedural: boolean,
  ) {
    styleOverlay(this.canvas);
    document.body.appendChild(this.canvas);
  }

  async prepare() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const { w, h } = viewport();
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    const gl = this.canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    if (!gl) throw new Error("WebGL is not available in this browser");
    this.gl = gl;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(sh) || "Shader failed to compile");
      }
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || "Shader program failed to link");
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const name of ["uOrder", "uProgress", "uMode", "uInvert", "uFlip", "uColor", "uAccent", "uRes"]) {
      this.u[name] = gl.getUniformLocation(prog, name);
    }

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (this.procedural) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buildPaintOrderMap());
    }

    gl.uniform1i(this.u.uOrder, 0);
    gl.uniform1f(this.u.uMode, this.procedural ? 1 : 0);
    gl.uniform3fv(this.u.uColor, hexToRgb(this.o.color));
    gl.uniform3fv(this.u.uAccent, hexToRgb(this.o.accent));
    gl.uniform2f(this.u.uRes, w, h);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  private draw(progress: number, invert: boolean) {
    const gl = this.gl;
    if (!gl) return;
    gl.uniform1f(this.u.uProgress, progress);
    gl.uniform1f(this.u.uInvert, invert ? 1 : 0);
    gl.uniform1f(this.u.uFlip, invert ? 1 : 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  setCovered() {
    this.draw(1.2, false);
  }

  async cover() {
    await runTimeline(this.o.duration, (_t0, t1) => this.draw(-0.1 + easeInOutCubic(t1) * 1.3, false));
    this.draw(1.2, false);
  }

  async uncover() {
    await runTimeline(this.o.duration, (_t0, t1) => this.draw(-0.1 + easeInOutCubic(t1) * 1.3, true));
    this.gl?.clear(this.gl.COLOR_BUFFER_BIT);
  }

  destroy() {
    this.gl?.getExtension("WEBGL_lose_context")?.loseContext();
    this.canvas.width = 1;
    this.canvas.height = 1;
    this.canvas.remove();
  }
}

/* ------------------------------------------------------------------ */
/* 9. Plain fade (the reduced-motion fallback)                         */
/* ------------------------------------------------------------------ */

class FadeEngine implements WipeEngine {
  private el = document.createElement("div");

  constructor(private o: WipeOptions) {
    styleOverlay(this.el);
    this.el.style.background = o.color;
    this.el.style.opacity = "0";
    document.body.appendChild(this.el);
  }

  async prepare() {}

  setCovered() {
    this.el.style.opacity = "1";
  }

  async cover() {
    await runTimeline(200, (_t0, t1) => {
      this.el.style.opacity = String(t1);
    });
  }

  async uncover() {
    await runTimeline(200, (_t0, t1) => {
      this.el.style.opacity = String(1 - t1);
    });
  }

  destroy() {
    this.el.remove();
  }
}

/* ------------------------------------------------------------------ */

export function createWipeEngine(id: WipeEngineId, options: WipeOptions): WipeEngine {
  switch (id) {
    case "canvas-stamp":
      return new CanvasStampEngine(options, false);
    case "canvas-layered":
      return new CanvasStampEngine(options, true);
    case "canvas-layered-brushy":
      return new CanvasStampEngine(options, true, true);
    case "svg-stroke":
      return new SvgStrokeEngine(options, false);
    case "svg-stroke-rough":
      return new SvgStrokeEngine(options, true);
    case "sprite-mask":
      return new SpriteMaskEngine(options);
    case "css-mask-grow":
      return new CssMaskGrowEngine(options);
    case "webgl-paint-map":
      return new WebglThresholdEngine(options, false);
    case "webgl-fiber":
      return new WebglThresholdEngine(options, true);
    case "fade":
      return new FadeEngine(options);
  }
}
