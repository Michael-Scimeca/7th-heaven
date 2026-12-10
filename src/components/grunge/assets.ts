/**
 * Paths to the grunge texture files.
 * Copy `textures/` into `public/grunge/` and these resolve as-is.
 * Change ASSET_BASE if you put them somewhere else.
 */
export const ASSET_BASE = "/grunge";

export const BRUSH = {
  /**
   * Real painted strokes, scanned. Alpha carries the bristle striations and
   * paint ridges, so these look like paint rather than a cut-out shape.
   * Best for highlights, underlines and anything sitting behind type.
   */
  paint: [
    `${ASSET_BASE}/brush/brush-paint-01.png`,
    `${ASSET_BASE}/brush/brush-paint-02.png`,
    `${ASSET_BASE}/brush/brush-paint-03.png`,
  ],
  /**
   * The same three strokes as flat silhouettes — no internal transparency.
   * Use these when the stroke has to cover what's behind it, e.g. the page wipe.
   */
  paintSolid: [
    `${ASSET_BASE}/brush/brush-paint-01-solid.png`,
    `${ASSET_BASE}/brush/brush-paint-02-solid.png`,
    `${ASSET_BASE}/brush/brush-paint-03-solid.png`,
  ],
  swipe: [
    `${ASSET_BASE}/brush/brush-swipe-01.png`,
    `${ASSET_BASE}/brush/brush-swipe-02.png`,
    `${ASSET_BASE}/brush/brush-swipe-03.png`,
  ],
  block: [
    `${ASSET_BASE}/brush/brush-block-01.png`,
    `${ASSET_BASE}/brush/brush-block-02.png`,
    `${ASSET_BASE}/brush/brush-block-03.png`,
  ],
  drip: [`${ASSET_BASE}/brush/brush-drip-01.png`],
  slash: [
    `${ASSET_BASE}/brush/brush-slash-01.png`,
    `${ASSET_BASE}/brush/brush-slash-02.png`,
  ],
  /** Painted lightning bolts — same silhouette as the bolt marks, brush-textured. */
  bolt: [
    `${ASSET_BASE}/brush/brush-bolt-01.png`,
    `${ASSET_BASE}/brush/brush-bolt-02.png`,
  ],
} as const;

export const TAPE = [
  `${ASSET_BASE}/tape/tape-01.png`,
  `${ASSET_BASE}/tape/tape-02.png`,
  `${ASSET_BASE}/tape/tape-03.png`,
] as const;

export const PAPER = {
  tornTop: [
    `${ASSET_BASE}/paper/torn-edge-top-01.svg`,
    `${ASSET_BASE}/paper/torn-edge-top-02.svg`,
    `${ASSET_BASE}/paper/torn-edge-top-03.svg`,
  ],
  tornBottom: [
    `${ASSET_BASE}/paper/torn-edge-bottom-01.svg`,
    `${ASSET_BASE}/paper/torn-edge-bottom-02.svg`,
  ],
  cardMask: [
    `${ASSET_BASE}/paper/torn-card-mask-01.png`,
    `${ASSET_BASE}/paper/torn-card-mask-02.png`,
  ],
} as const;

export const GRIT = {
  grain: "/images/backgrounds/analog-film-dust-grain.webp",
  halftone: `${ASSET_BASE}/grit/halftone.png`,
  weave: `${ASSET_BASE}/grit/canvas-weave.png`,
  dust: "/images/backgrounds/analog-film-dust-grain.webp",
  photocopy: `${ASSET_BASE}/grit/photocopy.png`,
} as const;

export const MARKS = {
  scribbleUnderline: `${ASSET_BASE}/marks/scribble-underline.svg`,
  circleScribble: `${ASSET_BASE}/marks/circle-scribble.svg`,
  arrowCurve: `${ASSET_BASE}/marks/arrow-curve.svg`,
  arrowStraight: `${ASSET_BASE}/marks/arrow-straight.svg`,
  star: `${ASSET_BASE}/marks/star-4.svg`,
  burst: `${ASSET_BASE}/marks/burst.svg`,
  zigzag: `${ASSET_BASE}/marks/zigzag.svg`,
  squiggle: `${ASSET_BASE}/marks/squiggle.svg`,
  barcode: `${ASSET_BASE}/marks/barcode.svg`,
  cross: `${ASSET_BASE}/marks/cross.svg`,
  cornerBracket: `${ASSET_BASE}/marks/corner-bracket.svg`,
  badgeRing: `${ASSET_BASE}/marks/badge-ring.svg`,
  // lightning bolts
  bolt: `${ASSET_BASE}/marks/bolt-01.svg`,
  boltRough: `${ASSET_BASE}/marks/bolt-02.svg`,
  boltOutline: `${ASSET_BASE}/marks/bolt-outline.svg`,
  boltDouble: `${ASSET_BASE}/marks/bolt-double.svg`,
  boltStrike: `${ASSET_BASE}/marks/bolt-strike.svg`,
  boltSpark: `${ASSET_BASE}/marks/bolt-spark.svg`,
} as const;


/** Pieces cut from the real paint scans — ends, bodies, chunks, verticals. */
export const PAINT = [
  `${ASSET_BASE}/paint/paint-a-chunk.png`,
  `${ASSET_BASE}/paint/paint-a-end.png`,
  `${ASSET_BASE}/paint/paint-a-flip.png`,
  `${ASSET_BASE}/paint/paint-a-mid.png`,
  `${ASSET_BASE}/paint/paint-a-solid.png`,
  `${ASSET_BASE}/paint/paint-a-start.png`,
  `${ASSET_BASE}/paint/paint-a-vertical-solid.png`,
  `${ASSET_BASE}/paint/paint-a-vertical.png`,
  `${ASSET_BASE}/paint/paint-a.png`,
  `${ASSET_BASE}/paint/paint-b-chunk.png`,
  `${ASSET_BASE}/paint/paint-b-end.png`,
  `${ASSET_BASE}/paint/paint-b-flip.png`,
  `${ASSET_BASE}/paint/paint-b-mid.png`,
  `${ASSET_BASE}/paint/paint-b-solid.png`,
  `${ASSET_BASE}/paint/paint-b-start.png`,
  `${ASSET_BASE}/paint/paint-b-vertical-solid.png`,
  `${ASSET_BASE}/paint/paint-b-vertical.png`,
  `${ASSET_BASE}/paint/paint-b.png`,
  `${ASSET_BASE}/paint/paint-c-chunk.png`,
  `${ASSET_BASE}/paint/paint-c-end.png`,
  `${ASSET_BASE}/paint/paint-c-flip.png`,
  `${ASSET_BASE}/paint/paint-c-mid.png`,
  `${ASSET_BASE}/paint/paint-c-solid.png`,
  `${ASSET_BASE}/paint/paint-c-start.png`,
  `${ASSET_BASE}/paint/paint-c-vertical-solid.png`,
  `${ASSET_BASE}/paint/paint-c-vertical.png`,
  `${ASSET_BASE}/paint/paint-c.png`,
  `${ASSET_BASE}/paint/paint-d-chunk.png`,
  `${ASSET_BASE}/paint/paint-d-end.png`,
  `${ASSET_BASE}/paint/paint-d-flip.png`,
  `${ASSET_BASE}/paint/paint-d-mid.png`,
  `${ASSET_BASE}/paint/paint-d-solid.png`,
  `${ASSET_BASE}/paint/paint-d-start.png`,
  `${ASSET_BASE}/paint/paint-d-vertical-solid.png`,
  `${ASSET_BASE}/paint/paint-d-vertical.png`,
  `${ASSET_BASE}/paint/paint-d.png`,
] as const;

/** Thrown paint: splatters, drips and blobs. */
export const SPLATTER = [
  `${ASSET_BASE}/splatter/blob-01.png`,
  `${ASSET_BASE}/splatter/blob-02.png`,
  `${ASSET_BASE}/splatter/blob-03.png`,
  `${ASSET_BASE}/splatter/drip-01.png`,
  `${ASSET_BASE}/splatter/drip-02.png`,
  `${ASSET_BASE}/splatter/drip-03.png`,
  `${ASSET_BASE}/splatter/splatter-01.png`,
  `${ASSET_BASE}/splatter/splatter-02.png`,
  `${ASSET_BASE}/splatter/splatter-03.png`,
  `${ASSET_BASE}/splatter/splatter-04.png`,
] as const;

/** Grunge border frames — opaque edge, clear middle, for framing media. */
export const FRAME = [
  `${ASSET_BASE}/frame/frame-01.png`,
  `${ASSET_BASE}/frame/frame-02.png`,
  `${ASSET_BASE}/frame/frame-03.png`,
  `${ASSET_BASE}/frame/frame-04.png`,
] as const;

export type MarkName = keyof typeof MARKS;

/** Deterministic pick so SSR and client agree (no hydration mismatch). */
export function pick<T>(list: readonly T[], seed: number): T {
  return list[Math.abs(Math.floor(seed)) % list.length];
}

/** CSS mask shorthand for painting an alpha-mask texture in a solid colour. */
export function maskStyle(src: string): React.CSSProperties {
  return {
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskSize: "100% 100%",
    maskSize: "100% 100%",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
  } as React.CSSProperties;
}
