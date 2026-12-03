import type gsap from "gsap";

/** Slot rectangle in percent of the stage (0–100), with optional resting tilt (deg) and stacking. */
export interface MosaicSlot {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly r?: number;
  readonly z?: number;
}

export interface MosaicMotionCtx {
  readonly i: number;
  readonly dir: 1 | -1;
  readonly slot: MosaicSlot;
  readonly stageW: number;
  readonly stageH: number;
  readonly count: number;
}

export interface MosaicTiming {
  readonly duration: number;
  readonly stagger: number;
  readonly ease: string;
}

export interface MosaicLayoutPreset {
  readonly id: string;
  readonly name: string;
  readonly enterLabel: string;
  readonly exitLabel: string;
  readonly slots: readonly MosaicSlot[];
  /** Hidden state each card animates FROM when the board enters (rotation is added on top of the slot's resting tilt). */
  readonly enterFrom: (c: MosaicMotionCtx) => gsap.TweenVars;
  /** State each card animates TO when the board leaves (rotation is added on top of the slot's resting tilt). */
  readonly exitTo: (c: MosaicMotionCtx) => gsap.TweenVars;
  readonly enter: MosaicTiming;
  readonly exit: MosaicTiming;
  readonly needsPerspective?: boolean;
}

/* ── helpers ─────────────────────────────────────────────── */

/** Deterministic pseudo-random 0..1 so SSR + client stay identical. */
const rand = (i: number, seed = 1) => {
  const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const signed = (i: number, seed = 1) => rand(i, seed) * 2 - 1;

/** Pixel offset from a slot's center to the stage center. */
const toCenter = (c: MosaicMotionCtx) => ({
  x: ((50 - (c.slot.x + c.slot.w / 2)) / 100) * c.stageW,
  y: ((50 - (c.slot.y + c.slot.h / 2)) / 100) * c.stageH,
});

/* ── Polaroid Deal — the chosen #delta-history mosaic ─────── */

export const POLAROID_DEAL_PRESET: MosaicLayoutPreset = {
  id: "polaroid-deal",
  name: "Polaroid Deal",
  enterLabel: "Dealt from a deck, springs into tilt",
  exitLabel: "Flung away against scroll direction",
  slots: [
    // Foreground focal cards (0..5)
    { x: 2, y: 6, w: 30, h: 34, r: -5, z: 5 },
    { x: 46, y: 3, w: 26, h: 28, r: 2.5, z: 4 },
    { x: 24, y: 34, w: 30, h: 30, r: -1, z: 6 },
    { x: 56, y: 34, w: 22, h: 25, r: 3, z: 4 },
    { x: 4, y: 58, w: 32, h: 32, r: -3, z: 6 },
    { x: 52, y: 62, w: 26, h: 28, r: 3.5, z: 5 },

    // Mid-layer surrounding prints (6..13)
    { x: 76, y: 4, w: 18, h: 22, r: 5, z: 3 },
    { x: 80, y: 29, w: 17, h: 21, r: -4, z: 3 },
    { x: 30, y: 8, w: 20, h: 23, r: 4, z: 3 },
    { x: 0, y: 38, w: 21, h: 23, r: 5, z: 3 },
    { x: 35, y: 64, w: 21, h: 24, r: 2, z: 4 },
    { x: 77, y: 54, w: 19, h: 22, r: -5, z: 3 },
    { x: 76, y: 75, w: 20, h: 21, r: 4, z: 4 },
    { x: 64, y: 18, w: 18, h: 20, r: -3, z: 2 },

    // Perimeter & under-layer archival prints (14..19)
    { x: 16, y: 22, w: 18, h: 20, r: -6.5, z: 2 },
    { x: 44, y: 24, w: 18, h: 20, r: 5.5, z: 2 },
    { x: 18, y: 48, w: 19, h: 21, r: 6, z: 2 },
    { x: 48, y: 48, w: 18, h: 20, r: -4.5, z: 2 },
    { x: 0, y: 80, w: 18, h: 18, r: 5, z: 2 },
    { x: 62, y: 80, w: 17, h: 18, r: -6, z: 2 },
  ],
  enterFrom: (c) => ({
    x: -toCenter(c).x * 0.6 + 180,
    y: c.dir * (220 + rand(c.i) * 120),
    rotation: signed(c.i, 3) * 18,
    scale: 0.7,
    autoAlpha: 0,
  }),
  exitTo: (c) => ({
    x: -toCenter(c).x * 0.4,
    y: -c.dir * 0.55 * c.stageH,
    rotation: signed(c.i, 5) * 14,
    scale: 0.84,
    autoAlpha: 0,
  }),
  enter: { duration: 0.82, stagger: 0.024, ease: "back.out(1.22)" },
  exit: { duration: 0.44, stagger: 0.012, ease: "power3.in" },
};

export const MOSAIC_LAYOUT_PRESETS: readonly MosaicLayoutPreset[] = [POLAROID_DEAL_PRESET];

/** Neutral resting values used as the enter-tween destination for any key present in `enterFrom`. */
export const MOSAIC_NEUTRAL: Readonly<Record<string, string | number>> = {
  x: 0,
  y: 0,
  rotation: 0,
  rotationY: 0,
  rotationX: 0,
  scale: 1,
  autoAlpha: 1,
  clipPath: "inset(0% 0% 0% 0%)",
  filter: "blur(0px)",
  transformPerspective: 1200,
};

/** Build matched enter from/to vars for one card, folding in the slot's resting tilt. */
export function buildMosaicEnterVars(
  preset: MosaicLayoutPreset,
  ctx: MosaicMotionCtx
): { from: gsap.TweenVars; to: gsap.TweenVars } {
  const raw = preset.enterFrom(ctx);
  const restRot = ctx.slot.r ?? 0;
  const to: gsap.TweenVars = {};
  Object.keys(raw).forEach((k) => {
    if (k in MOSAIC_NEUTRAL) to[k] = MOSAIC_NEUTRAL[k];
  });
  return {
    from: {
      ...raw,
      rotation: (typeof raw.rotation === "number" ? raw.rotation : 0) + restRot,
      autoAlpha: raw.autoAlpha ?? 0,
    },
    to: { ...to, rotation: restRot, autoAlpha: 1 },
  };
}

/** Build exit vars for one card, folding in the slot's resting tilt. */
export function buildMosaicExitVars(
  preset: MosaicLayoutPreset,
  ctx: MosaicMotionCtx
): gsap.TweenVars {
  const raw = preset.exitTo(ctx);
  return {
    ...raw,
    rotation: (typeof raw.rotation === "number" ? raw.rotation : 0) + (ctx.slot.r ?? 0),
  };
}
