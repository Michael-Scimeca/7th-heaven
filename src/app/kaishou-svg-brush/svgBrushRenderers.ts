/**
 * Kaishou "7th Heaven" wordmark as SVG outlines + brush centerlines.
 *
 * The data file (public/data/kaishou-wordmark.json) holds, for every letter:
 *   d        the letter outline as an SVG path
 *   strokes  ordered centerlines [x, y, radius][] that follow the brush motion
 *
 * Every setup below paints along the centerlines and clips to the outline,
 * so the letters appear the way a brush would lay them down.
 */

export type Pt = [number, number, number];

export interface WordmarkData {
  viewBox: [number, number, number, number];
  glyphs: { char: string; d: string; box: [number, number, number, number]; strokes: Pt[][] }[];
}

interface PStroke {
  pts: Pt[];
  cum: number[];
  len: number;
  start: number;
}

interface PGlyph {
  path: Path2D;
  box: [number, number, number, number];
  strokes: PStroke[];
  len: number;
  start: number;
}

export interface PreparedWordmark {
  viewBox: [number, number, number, number];
  glyphs: PGlyph[];
  total: number;
}

export function prepareWordmark(data: WordmarkData): PreparedWordmark {
  let total = 0;
  const glyphs = data.glyphs.map((g) => {
    let glyphLen = 0;
    const strokes = g.strokes.map((pts) => {
      const cum = [0];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
      }
      const len = cum[cum.length - 1] || 1;
      const stroke: PStroke = { pts, cum, len, start: glyphLen };
      glyphLen += len;
      return stroke;
    });
    const glyph: PGlyph = { path: new Path2D(g.d), box: g.box, strokes, len: glyphLen || 1, start: total };
    total += glyph.len;
    return glyph;
  });
  return { viewBox: data.viewBox, glyphs, total: total || 1 };
}

export type SvgBrushSetupId =
  | "clean-write-on"
  | "dry-bristle"
  | "wet-ink-halo"
  | "letter-stagger"
  | "tri-color-pass"
  | "splatter-tip"
  | "outline-then-fill"
  | "marker-hatch"
  | "slice-assemble"
  | "roller-pass";

export interface SvgBrushSetupMeta {
  id: SvgBrushSetupId;
  index: string;
  title: string;
  tagline: string;
}

export const SVG_BRUSH_SETUPS: SvgBrushSetupMeta[] = [
  { id: "clean-write-on", index: "01", title: "Clean write-on", tagline: "One brush follows every stroke in order, start to finish." },
  { id: "dry-bristle", index: "02", title: "Dry bristle", tagline: "Separate bristle lines with gaps, like a brush running out of paint." },
  { id: "wet-ink-halo", index: "03", title: "Wet ink", tagline: "A soft halo of ink leads the stroke, then the solid letter settles in." },
  { id: "letter-stagger", index: "04", title: "Letter stagger", tagline: "Every letter paints itself, each starting a beat after the last." },
  { id: "tri-color-pass", index: "05", title: "Three-color pass", tagline: "Gold, then violet, then white, each pass slightly offset like a misprint." },
  { id: "splatter-tip", index: "06", title: "Splatter tip", tagline: "A loaded brush head leads the stroke and flicks droplets as it goes." },
  { id: "outline-then-fill", index: "07", title: "Outline, then fill", tagline: "The outline is sketched first, then the brush fills it in." },
  { id: "marker-hatch", index: "08", title: "Marker scribble", tagline: "Fast diagonal marker strokes scribble each letter in from the left." },
  { id: "slice-assemble", index: "09", title: "Slice assemble", tagline: "The letters arrive as cut strips that slide together." },
  { id: "roller-pass", index: "10", title: "Roller pass", tagline: "Three wide roller sweeps lay the whole word down in bands." },
];

const INK_LILAC = "#9b7dff";
const INK_VIOLET = "#5b2ee6";
const GOLD = "#ffe11a";
const PAPER = "#f6f3fc";
const GROUND = "#0b0912";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

export interface SvgBrushFrame {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** 0..1 progress of the write-on */
  p: number;
  /** seconds since the loop started */
  t: number;
  wm: PreparedWordmark;
}

/** Fit the wordmark into the canvas; everything after this draws in wordmark units. */
function fit({ ctx, w, h, wm }: SvgBrushFrame) {
  const [vx, vy, vw, vh] = wm.viewBox;
  const k = Math.min((w * 0.9) / vw, (h * 0.72) / vh);
  ctx.translate((w - vw * k) / 2, (h - vh * k) / 2);
  ctx.scale(k, k);
  ctx.translate(-vx, -vy);
}

function inkGradient(ctx: CanvasRenderingContext2D, wm: PreparedWordmark) {
  const [, vy, , vh] = wm.viewBox;
  const grad = ctx.createLinearGradient(0, vy, 0, vy + vh);
  grad.addColorStop(0, INK_LILAC);
  grad.addColorStop(1, INK_VIOLET);
  return grad;
}

/** Paint one centerline up to `dist`. Returns the brush tip, or null if not started. */
function strokeUpTo(
  ctx: CanvasRenderingContext2D,
  s: PStroke,
  dist: number,
  widthMul: number,
  minWidth = 12,
): Pt | null {
  if (dist <= 0) return null;
  let tip: Pt = s.pts[0];
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = 1; i < s.pts.length; i++) {
    const a = s.pts[i - 1];
    const b = s.pts[i];
    const l0 = s.cum[i - 1];
    const l1 = s.cum[i];
    if (l0 >= dist) break;
    let end: Pt = b;
    if (l1 > dist) {
      const f = (dist - l0) / (l1 - l0);
      end = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    }
    ctx.lineWidth = Math.max(minWidth, (a[2] + end[2]) * widthMul);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(end[0], end[1]);
    ctx.stroke();
    tip = end;
  }
  return tip;
}

/** Paint a letter's strokes in order up to `dist`, clipped to its outline. */
function paintGlyph(
  ctx: CanvasRenderingContext2D,
  g: PGlyph,
  dist: number,
  widthMul = 1.6,
  clip = true,
): Pt | null {
  if (dist <= 0) return null;
  let tip: Pt | null = null;
  ctx.save();
  if (clip) ctx.clip(g.path);
  for (const s of g.strokes) {
    const local = dist - s.start;
    if (local <= 0) break;
    const reached = strokeUpTo(ctx, s, local, widthMul);
    if (reached && local < s.len) tip = reached;
  }
  ctx.restore();
  return tip;
}

/** Fill the whole outline once a letter's strokes are done, so no slivers are left. */
function settleGlyph(ctx: CanvasRenderingContext2D, g: PGlyph, dist: number, alpha = 1) {
  const a = clamp01((dist - g.len) / 60) * alpha;
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fill(g.path);
  ctx.restore();
}

const sequential = (wm: PreparedWordmark, g: PGlyph, p: number) => p * (wm.total + 80) - g.start;
const staggered = (g: PGlyph, index: number, count: number, p: number) => {
  const span = 0.42;
  const gap = (1 - span) / Math.max(1, count - 1);
  return ((p - index * gap) / span) * (g.len + 80);
};

function ground({ ctx, w, h }: SvgBrushFrame) {
  ctx.fillStyle = GROUND;
  ctx.fillRect(0, 0, w, h);
}

/* 01 ─ Clean write-on */
function renderCleanWriteOn(f: SvgBrushFrame) {
  const { ctx, wm, p } = f;
  ground(f);
  ctx.save();
  fit(f);
  const ink = inkGradient(ctx, wm);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  for (const g of wm.glyphs) {
    const d = sequential(wm, g, p);
    paintGlyph(ctx, g, d);
    settleGlyph(ctx, g, d);
  }
  ctx.restore();
}

/* 02 ─ Dry bristle */
function renderDryBristle(f: SvgBrushFrame) {
  const { ctx, wm, p } = f;
  ground(f);
  ctx.save();
  fit(f);
  const ink = inkGradient(ctx, wm);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineCap = "butt";
  wm.glyphs.forEach((g, gi) => {
    const dist = sequential(wm, g, p);
    if (dist <= 0) return;
    ctx.save();
    ctx.clip(g.path);
    g.strokes.forEach((s, si) => {
      const local = dist - s.start;
      if (local <= 0) return;
      const BRISTLES = 11;
      for (let b = 0; b < BRISTLES; b++) {
        const off = (b / (BRISTLES - 1) - 0.5) * 2;
        const seed = gi * 97 + si * 31 + b * 7;
        ctx.lineWidth = 5 + hash(seed) * 7;
        // each bristle skips: dash pattern unique to the bristle
        ctx.setLineDash([60 + hash(seed + 1) * 220, 6 + hash(seed + 2) * 46]);
        ctx.lineDashOffset = hash(seed + 3) * 200;
        ctx.beginPath();
        for (let i = 0; i < s.pts.length; i++) {
          if (s.cum[i] > local) break;
          const cur = s.pts[i];
          const nxt = s.pts[Math.min(s.pts.length - 1, i + 1)];
          const prv = s.pts[Math.max(0, i - 1)];
          const dx = nxt[0] - prv[0];
          const dy = nxt[1] - prv[1];
          const n = Math.hypot(dx, dy) || 1;
          const x = cur[0] + (-dy / n) * off * cur[2] * 1.25;
          const y = cur[1] + (dx / n) * off * cur[2] * 1.25;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });
    ctx.restore();
    ctx.setLineDash([]);
    // settle to a mostly solid letter but keep some streaks showing
    settleGlyph(ctx, g, dist - 120, 0.55);
  });
  ctx.restore();
}

/* 03 ─ Wet ink halo */
function renderWetInkHalo(f: SvgBrushFrame) {
  const { ctx, wm, p } = f;
  ground(f);
  ctx.save();
  fit(f);
  const ink = inkGradient(ctx, wm);
  for (const g of wm.glyphs) {
    const d = sequential(wm, g, p);
    // halo: wider, unclipped, faint, runs slightly ahead
    ctx.save();
    ctx.globalAlpha = 0.2 * (1 - clamp01((d - g.len) / 500));
    ctx.strokeStyle = INK_LILAC;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const s of g.strokes) {
      const local = d + 50 - s.start;
      if (local <= 0) break;
      // one continuous path so the faint ink does not stack up on itself
      let widest = 0;
      ctx.beginPath();
      for (let i = 0; i < s.pts.length && s.cum[i] <= local; i++) {
        const pt = s.pts[i];
        widest = Math.max(widest, pt[2]);
        if (i === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      }
      ctx.lineWidth = widest * 3.4;
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    paintGlyph(ctx, g, d);
    settleGlyph(ctx, g, d);
  }
  ctx.restore();
}

/* 04 ─ Letter stagger */
function renderLetterStagger(f: SvgBrushFrame) {
  const { ctx, wm, p } = f;
  ground(f);
  ctx.save();
  fit(f);
  const ink = inkGradient(ctx, wm);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  wm.glyphs.forEach((g, i) => {
    const d = staggered(g, i, wm.glyphs.length, p);
    paintGlyph(ctx, g, d);
    settleGlyph(ctx, g, d);
  });
  ctx.restore();
}

/* 05 ─ Three-color pass */
function renderTriColorPass(f: SvgBrushFrame) {
  const { ctx, wm, p } = f;
  ground(f);
  ctx.save();
  fit(f);
  const passes: { color: string; dx: number; dy: number; delay: number }[] = [
    { color: GOLD, dx: -14, dy: 10, delay: 0 },
    { color: INK_VIOLET, dx: 12, dy: -8, delay: 0.14 },
    { color: PAPER, dx: 0, dy: 0, delay: 0.28 },
  ];
  for (const pass of passes) {
    const pp = clamp01((p - pass.delay) / (1 - 0.28));
    ctx.save();
    ctx.translate(pass.dx, pass.dy);
    ctx.strokeStyle = pass.color;
    ctx.fillStyle = pass.color;
    for (const g of wm.glyphs) {
      const d = sequential(wm, g, pp);
      paintGlyph(ctx, g, d);
      settleGlyph(ctx, g, d);
    }
    ctx.restore();
  }
  ctx.restore();
}

/* 06 ─ Splatter tip */
function renderSplatterTip(f: SvgBrushFrame) {
  const { ctx, wm, p } = f;
  ground(f);
  ctx.save();
  fit(f);
  const ink = inkGradient(ctx, wm);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  wm.glyphs.forEach((g, gi) => {
    const d = sequential(wm, g, p);
    const tip = paintGlyph(ctx, g, d);
    settleGlyph(ctx, g, d);
    // droplets: spawned every ~70 units of travel, fly out and fade
    g.strokes.forEach((s, si) => {
      const local = d - s.start;
      for (let k = 0; k * 70 < Math.min(local, s.len); k++) {
        const at = k * 70;
        const idx = Math.min(s.pts.length - 1, Math.round((at / s.len) * (s.pts.length - 1)));
        const origin = s.pts[idx];
        const age = (local - at) / 420;
        if (age <= 0 || age >= 1) continue;
        const seed = gi * 131 + si * 17 + k * 3;
        const ang = hash(seed) * Math.PI * 2;
        const reach = (40 + hash(seed + 1) * 110) * easeOutCubic(age);
        ctx.save();
        ctx.globalAlpha = 1 - age;
        ctx.beginPath();
        ctx.arc(
          origin[0] + Math.cos(ang) * (origin[2] + reach),
          origin[1] + Math.sin(ang) * (origin[2] + reach),
          2 + hash(seed + 2) * 7,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.restore();
      }
    });
    if (tip) {
      ctx.save();
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(tip[0], tip[1], Math.max(10, tip[2] * 0.9), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });
  ctx.restore();
}

/* 07 ─ Outline, then fill */
function renderOutlineThenFill(f: SvgBrushFrame) {
  const { ctx, wm, p } = f;
  ground(f);
  ctx.save();
  fit(f);
  const ink = inkGradient(ctx, wm);
  const outlineP = clamp01(p / 0.4);
  const fillP = clamp01((p - 0.3) / 0.7);
  wm.glyphs.forEach((g, i) => {
    // outline: dash trick with a generous length estimate
    const est = g.len * 3.2;
    const local = clamp01(outlineP * 1.6 - (i / wm.glyphs.length) * 0.6);
    if (local > 0) {
      ctx.save();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
      ctx.setLineDash([est * local, est]);
      ctx.stroke(g.path);
      ctx.restore();
    }
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    const d = sequential(wm, g, fillP);
    paintGlyph(ctx, g, d);
    settleGlyph(ctx, g, d);
  });
  ctx.restore();
}

/* 08 ─ Marker scribble */
function renderMarkerHatch(f: SvgBrushFrame) {
  const { ctx, wm, p } = f;
  ground(f);
  ctx.save();
  fit(f);
  const ink = inkGradient(ctx, wm);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  wm.glyphs.forEach((g, i) => {
    const local = clamp01((p - (i / wm.glyphs.length) * 0.62) / 0.34);
    if (local <= 0) return;
    const [x0, y0, x1, y1] = g.box;
    const hgt = y1 - y0;
    const span = x1 - x0 + hgt * 0.5;
    const STEP = 22;
    const lines = Math.ceil(span / STEP);
    const reach = local * lines;
    ctx.save();
    ctx.clip(g.path);
    ctx.lineWidth = 26;
    ctx.beginPath();
    for (let k = 0; k <= Math.min(lines, Math.floor(reach)); k++) {
      const bx = x0 - hgt * 0.5 + k * STEP;
      const frac = k === Math.floor(reach) ? reach - k : 1;
      // zigzag: alternate up and down strokes with a little wobble
      const wobble = (hash(i * 53 + k) - 0.5) * 14;
      const up = k % 2 === 0;
      const sx = bx + (up ? 0 : hgt * 0.5) + wobble;
      const sy = up ? y1 + 10 : y0 - 10;
      const ex = bx + (up ? hgt * 0.5 : 0) + wobble;
      const ey = up ? y0 - 10 : y1 + 10;
      if (k === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
      ctx.lineTo(sx + (ex - sx) * frac, sy + (ey - sy) * frac);
    }
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = clamp01((local - 0.92) / 0.08);
    ctx.fill(g.path);
    ctx.restore();
  });
  ctx.restore();
}

/* 09 ─ Slice assemble */
function renderSliceAssemble(f: SvgBrushFrame) {
  const { ctx, wm, p } = f;
  ground(f);
  ctx.save();
  fit(f);
  const ink = inkGradient(ctx, wm);
  ctx.fillStyle = ink;
  const [vx, vy, vw, vh] = wm.viewBox;
  const SLICE = 46;
  const count = Math.ceil(vw / SLICE);
  for (let k = 0; k < count; k++) {
    const local = easeOutCubic((p - (k / count) * 0.7) / 0.3);
    if (local <= 0) continue;
    const dir = k % 2 === 0 ? -1 : 1;
    const shift = (1 - local) * vh * 0.9 * dir;
    ctx.save();
    ctx.beginPath();
    ctx.rect(vx + k * SLICE, vy - vh, SLICE + 0.6, vh * 3);
    ctx.clip();
    ctx.globalAlpha = clamp01(local * 1.4);
    ctx.translate(0, shift);
    for (const g of wm.glyphs) {
      if (g.box[2] < vx + k * SLICE || g.box[0] > vx + (k + 1) * SLICE) continue;
      ctx.fill(g.path);
    }
    ctx.restore();
  }
  ctx.restore();
}

/* 10 ─ Roller pass */
function renderRollerPass(f: SvgBrushFrame) {
  const { ctx, wm, p } = f;
  ground(f);
  ctx.save();
  fit(f);
  const ink = inkGradient(ctx, wm);
  const [vx, vy, vw, vh] = wm.viewBox;
  const BANDS = 3;
  const bandH = vh / BANDS;
  for (const g of wm.glyphs) {
    ctx.save();
    ctx.clip(g.path);
    ctx.fillStyle = ink;
    for (let b = 0; b < BANDS; b++) {
      const local = clamp01((p - b * 0.25) / 0.5);
      if (local <= 0) continue;
      const fromLeft = b % 2 === 0;
      const lead = local * (vw + 80);
      // ragged leading edge: thin rows each stop at a slightly different x
      const ROWS = 18;
      for (let r = 0; r < ROWS; r++) {
        const y = vy + b * bandH + (r / ROWS) * bandH;
        const rag = hash(b * 41 + r) * 70 * (1 - local);
        const len = Math.max(0, lead - rag);
        if (fromLeft) ctx.fillRect(vx - 40, y, len, bandH / ROWS + 0.8);
        else ctx.fillRect(vx + vw + 40 - len, y, len, bandH / ROWS + 0.8);
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

export const SVG_BRUSH_RENDERERS: Record<SvgBrushSetupId, (f: SvgBrushFrame) => void> = {
  "clean-write-on": renderCleanWriteOn,
  "dry-bristle": renderDryBristle,
  "wet-ink-halo": renderWetInkHalo,
  "letter-stagger": renderLetterStagger,
  "tri-color-pass": renderTriColorPass,
  "splatter-tip": renderSplatterTip,
  "outline-then-fill": renderOutlineThenFill,
  "marker-hatch": renderMarkerHatch,
  "slice-assemble": renderSliceAssemble,
  "roller-pass": renderRollerPass,
};
