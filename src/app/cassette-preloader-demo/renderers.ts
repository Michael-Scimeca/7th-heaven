import {
  renderBoomboxDoor,
  renderBrushStrokeWipe,
  renderChromaticEcho,
  renderOscilloscopeWave,
  renderSpoolTunnel,
} from "./renderersExtra";

export type PreloaderConceptId =
  | "deck-slot-glide"
  | "magnetic-ribbon"
  | "vhs-focus-glide"
  | "eq-arc-drift"
  | "curtain-split"
  | "brush-stroke-wipe"
  | "spool-tunnel"
  | "oscilloscope-wave"
  | "boombox-door"
  | "chromatic-echo";

export interface PreloaderConceptMeta {
  id: PreloaderConceptId;
  index: string;
  title: string;
  tagline: string;
  description: string;
}

export const PRELOADER_CONCEPTS: PreloaderConceptMeta[] = [
  {
    id: "deck-slot-glide",
    index: "01",
    title: "Silk Deck-Slot Glide",
    tagline: "Cushioned upward glide, spinning spool glow & gold tape counter",
    description:
      "The cassette glides smoothly from below with exponential ease-out, spools spin up with soft gold/violet rings as the counter hits 100, then glides upward into the deck slot.",
  },
  {
    id: "magnetic-ribbon",
    index: "02",
    title: "Magnetic Tape Ribbon",
    tagline: "Live audio ribbon pulls the cassette smoothly across the frame",
    description:
      "A luminous violet-and-gold magnetic tape wave glides across the screen first, drawing the cassette into center-stage with weighted inertia before parting open.",
  },
  {
    id: "vhs-focus-glide",
    index: "03",
    title: "80s VHS Tracking & Focus Glide",
    tagline: "Z-depth glide into sharp focus with PLAY ▶ OSD & tracking bars",
    description:
      "Glides gently forward out of soft optical blur into crisp focus with subtle 80s VCR tracking shimmer, chromatic violet/gold lock-in, and a classic PLAY ▶ counter.",
  },
  {
    id: "eq-arc-drift",
    index: "04",
    title: "Arc Drift & Stadium EQ",
    tagline: "Curved bottom-left glide with a 24-band 80s violet/gold equalizer",
    description:
      "The cassette enters along a gentle curved arc and hovers weightlessly while a 24-bar 80s deck equalizer rises along the bottom edge and fades out on reveal.",
  },
  {
    id: "curtain-split",
    index: "05",
    title: "Monumental Curtain Split",
    tagline: "Top glide over Kaishou 7th Heaven wordmark, then clean split reveal",
    description:
      "Glides down over a breathing Kaishou 7th Heaven wordmark, charges the gold progress hairline to 100%, and glides apart top-and-bottom to unveil the page.",
  },
  {
    id: "brush-stroke-wipe",
    index: "06",
    title: "Kaishou Brush-Stroke Wipe",
    tagline: "Gold-violet brush mask paints 7th Heaven across the canvas behind the tape",
    description:
      "A sweeping violet-and-gold brush edge reveals the giant Kaishou calligraphy left-to-right as the cassette glides smoothly up over the ink.",
  },
  {
    id: "spool-tunnel",
    index: "07",
    title: "Cassette Spool Zoom Tunnel",
    tagline: "Rotating dashed reel rings radiate behind the tape as it glides into focus",
    description:
      "Concentric rotating cassette-hub rings pulse out from behind the Kaishou wordmark while the tape glides forward into sharp lock.",
  },
  {
    id: "oscilloscope-wave",
    index: "08",
    title: "Dual-Reel Oscilloscope Wave",
    tagline: "Live gold & violet analog sine waves pulsing behind the gliding cassette",
    description:
      "Two synchronized analog audio waveforms sweep across the Kaishou backdrop and flatten cleanly as the preloader exits.",
  },
  {
    id: "boombox-door",
    index: "09",
    title: "Boombox Door Eject Glide",
    tagline: "Smoked-glass tape tray with gold corner latches receiving the cassette",
    description:
      "A recessed smoked-glass boombox deck tray with #FFE11A latch brackets rises while the cassette glides down into the slot.",
  },
  {
    id: "chromatic-echo",
    index: "10",
    title: "Neon Chromatic Echo Drift",
    tagline: "Three violet & gold Kaishou echoes converge into lock as the tape glides in",
    description:
      "Offset violet, lilac, and gold Kaishou 7th Heaven echoes glide from opposite sides into razor-sharp registration behind the cassette.",
  },
];

export interface PreloaderFrameCtx {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Elapsed seconds since replay started (0 .. 4.6s cycle) */
  t: number;
  /** 0..1 loading progress */
  progress: number;
  /** 0..1 exit reveal progress (0 before 3.2s, 1 at 4.2s) */
  exit: number;
  img: HTMLImageElement | null;
}

export function easeOutQuart(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 4);
}

export function easeInOutCubic(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/* ── Cut-out cassette layers: the cassette with open reel holes, plus the two reel rings ── */
interface CassetteLayers {
  base: HTMLImageElement;
  left: HTMLImageElement;
  right: HTMLImageElement;
}

let cassetteLayers: CassetteLayers | null = null;
let cassetteLayersLoaded = 0;

/** Returns the three layers once all of them have loaded; null until then. */
function getCassetteLayers(): CassetteLayers | null {
  if (typeof window === "undefined") return null;
  if (!cassetteLayers) {
    const make = (src: string) => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => {
        cassetteLayersLoaded += 1;
      };
      im.src = src;
      return im;
    };
    cassetteLayers = {
      base: make("/images/cassette/cassette-base.webp"),
      left: make("/images/cassette/reel-left.webp"),
      right: make("/images/cassette/reel-right.webp"),
    };
  }
  return cassetteLayersLoaded >= 3 ? cassetteLayers : null;
}

/** Reel centers and sizes as fractions of the cassette image (962 x 636). */
const CASSETTE_REELS = [
  { key: "left" as const, cx: 286 / 962, cy: 281 / 636, size: 112 / 962 },
  { key: "right" as const, cx: 680 / 962, cy: 295 / 636, size: 118 / 962 },
];

/**
 * Draws the user's cassette image centered inside a clean rounded-edge frame
 * (cropping softly around the cassette shell so it blends seamlessly on #0B0912).
 */
export function drawCassetteSprite(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  cx: number,
  cy: number,
  drawW: number,
  drawH: number,
  rotation: number,
  alpha: number,
  blurPx = 0,
  spinAngle = 0,
) {
  ctx.save();
  ctx.globalAlpha *= Math.max(0, Math.min(1, alpha));
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  if (blurPx > 0.2) {
    ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
  }

  // Soft ambient shadow beneath cassette
  ctx.shadowColor = "rgba(0, 0, 0, 0.75)";
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;

  // Preferred: the cut-out cassette with its two reel rings spinning in place
  const layers = getCassetteLayers();
  if (layers) {
    const x0 = -drawW / 2;
    const y0 = -drawH / 2;
    // dark backing behind the window and reel holes
    ctx.save();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#0b0912";
    ctx.fillRect(x0 + drawW * 0.2204, y0 + drawH * 0.3097, drawW * 0.5655, drawH * 0.2752);
    ctx.restore();
    ctx.drawImage(layers.base, x0, y0, drawW, drawH);
    ctx.shadowColor = "transparent";
    for (const reel of CASSETTE_REELS) {
      const size = reel.size * drawW;
      ctx.save();
      ctx.translate(x0 + reel.cx * drawW, y0 + reel.cy * drawH);
      ctx.rotate(spinAngle);
      ctx.drawImage(layers[reel.key], -size / 2, -size / 2, size, size);
      ctx.restore();
    }
    ctx.filter = "none";
    ctx.restore();
    return;
  }

  if (img && img.naturalWidth > 0) {
    // Crop tightly to the cassette center area of the 16:5.5 source banner
    const sw = img.naturalWidth * 0.48;
    const sh = img.naturalHeight * 0.96;
    const sx = (img.naturalWidth - sw) * 0.5;
    const sy = (img.naturalHeight - sh) * 0.5;

    ctx.beginPath();
    ctx.roundRect(-drawW / 2, -drawH / 2, drawW, drawH, 12);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH);

    // Subtle edge vignette so the photo edges melt into #0B0912
    const edgeVig = ctx.createRadialGradient(0, 0, drawW * 0.34, 0, 0, drawW * 0.62);
    edgeVig.addColorStop(0, "rgba(11, 9, 18, 0)");
    edgeVig.addColorStop(1, "rgba(11, 9, 18, 0.72)");
    ctx.fillStyle = edgeVig;
    ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);
  } else {
    ctx.fillStyle = "#16121f";
    ctx.strokeStyle = "#9b7dff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-drawW / 2, -drawH / 2, drawW, drawH, 12);
    ctx.fill();
    ctx.stroke();
  }

  ctx.shadowColor = "transparent";
  ctx.filter = "none";

  // Subtle glowing rotating spool indicators aligned over the cassette's twin reels
  if (spinAngle !== 0) {
    const reelOffsets = [-drawW * 0.175, drawW * 0.165];
    const reelY = -drawH * 0.04;
    const reelR = drawH * 0.115;
    reelOffsets.forEach((rx) => {
      ctx.save();
      ctx.translate(rx, reelY);
      ctx.rotate(spinAngle);
      ctx.strokeStyle = "rgba(255, 225, 26, 0.55)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, reelR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
  }

  ctx.restore();
}

export function drawPreloaderGround(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
  bg.addColorStop(0, "#1c1230");
  bg.addColorStop(0.55, "#110c1c");
  bg.addColorStop(1, "#0b0912");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/**
 * Draws the giant monumental "7th Heaven" backdrop wordmark in the Kaishou
 * brush font behind the gliding cassette tape.
 */
export function drawKaishouBackdropWordmark(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  alpha: number,
  t: number,
) {
  if (alpha <= 0.01) return;
  const rootStyle = getComputedStyle(document.documentElement);
  const kaishouFamily =
    rootStyle.getPropertyValue("--font-kaishou").trim() || '"Kaishou", cursive, sans-serif';

  const label = "7th Heaven";
  const refSize = 200;
  ctx.save();
  ctx.font = `400 ${refSize}px ${kaishouFamily}`;
  const measured = ctx.measureText(label).width || refSize * 5.2;
  const fontSize = Math.min(h * 0.78, ((w * 0.94) / measured) * refSize);
  const breathe = 1 + Math.sin(t * 1.1) * 0.012;

  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(w * 0.5, h * 0.5);
  ctx.scale(breathe, breathe);
  ctx.font = `400 ${fontSize}px ${kaishouFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Soft atmospheric outer glow
  ctx.filter = "blur(4px)";
  const grad = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
  grad.addColorStop(0, "rgba(155, 125, 255, 0.32)");
  grad.addColorStop(0.5, "rgba(91, 46, 230, 0.28)");
  grad.addColorStop(1, "rgba(22, 18, 31, 0.14)");
  ctx.fillStyle = grad;
  ctx.fillText(label, 0, 0);

  // Subtle crisp ink core so Kaishou brush strokes read cleanly behind the cassette
  ctx.filter = "none";
  ctx.fillStyle = "rgba(155, 125, 255, 0.14)";
  ctx.fillText(label, 0, 0);
  ctx.restore();
}

export function drawCounterHud(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  alpha: number,
  label: string,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const barW = Math.min(300, w * 0.58);
  const bx = (w - barW) / 2;
  const by = h - 54;

  // Hairline track
  ctx.fillStyle = "rgba(246, 243, 252, 0.12)";
  ctx.fillRect(bx, by, barW, 3);

  // Violet -> Gold active fill
  const fillGrad = ctx.createLinearGradient(bx, by, bx + barW, by);
  fillGrad.addColorStop(0, "#5b2ee6");
  fillGrad.addColorStop(0.7, "#9b7dff");
  fillGrad.addColorStop(1, "#ffe11a");
  ctx.fillStyle = fillGrad;
  ctx.fillRect(bx, by, barW * progress, 3);

  // Tape counter text
  ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillStyle = "rgba(246, 243, 252, 0.72)";
  ctx.textAlign = "left";
  ctx.fillText(label, bx, by - 10);

  ctx.fillStyle = "#ffe11a";
  ctx.textAlign = "right";
  ctx.fillText(`${String(Math.round(progress * 100)).padStart(3, "0")}%`, bx + barW, by - 10);
  ctx.restore();
}

/* ============================================================================
   01. SILK DECK-SLOT GLIDE
   ============================================================================ */
export function renderDeckSlotGlide({ ctx, w, h, t, progress, exit, img }: PreloaderFrameCtx) {
  const exitEase = easeInOutCubic(exit);
  const curtainY = -exitEase * h;

  ctx.save();
  ctx.translate(0, curtainY);
  drawPreloaderGround(ctx, w, h, 1);

  const enter = easeOutQuart(t / 1.15);
  drawKaishouBackdropWordmark(ctx, w, h, enter * (1 - exitEase), t);
  const drawW = Math.min(440, w * 0.68);
  const drawH = drawW * 0.62;
  const y = h * 0.48 + (1 - enter) * (h * 0.42) - exitEase * (h * 0.25);
  const rot = (1 - enter) * -0.14 + Math.sin(t * 1.4) * 0.012;

  drawCassetteSprite(ctx, img, w * 0.5, y, drawW, drawH, rot, enter, 0, t * 2.6);
  drawCounterHud(ctx, w, h, progress, enter * (1 - exitEase), "SIDE A // LOADING DECK");
  ctx.restore();
}

/* ============================================================================
   02. MAGNETIC TAPE RIBBON
   ============================================================================ */
export function renderMagneticRibbon({ ctx, w, h, t, progress, exit, img }: PreloaderFrameCtx) {
  const exitEase = easeInOutCubic(exit);
  const alpha = 1 - exitEase;
  drawPreloaderGround(ctx, w, h, alpha);
  drawKaishouBackdropWordmark(ctx, w, h, easeOutQuart(t / 1.1) * alpha, t);

  // Flowing magnetic tape ribbon across center
  const ribbonEnter = easeOutQuart(t / 0.9);
  ctx.save();
  ctx.globalAlpha = alpha * 0.9;
  const ribbonLen = w * ribbonEnter;
  const midY = h * 0.48;

  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = 0; x <= ribbonLen; x += 8) {
      const wave =
        Math.sin(x * 0.014 - t * 4.2 + band * 1.3) * (10 + band * 4) * (1 - exitEase * 0.7);
      const y = midY + wave + (band - 1) * 7;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = band === 0 ? "#ffe11a" : band === 1 ? "#9b7dff" : "#5b2ee6";
    ctx.lineWidth = band === 0 ? 1.8 : 2.6;
    ctx.stroke();
  }
  ctx.restore();

  // Cassette glides in smoothly from the right along the ribbon
  const enter = easeOutQuart(Math.max(0, (t - 0.18) / 1.1));
  const drawW = Math.min(430, w * 0.66);
  const drawH = drawW * 0.62;
  const cx = w * 0.5 + (1 - enter) * (w * 0.58) - exitEase * (w * 0.42);
  const rot = (1 - enter) * 0.12 - exitEase * 0.08;

  drawCassetteSprite(ctx, img, cx, midY, drawW, drawH, rot, enter * alpha, 0, t * 3.2);
  drawCounterHud(ctx, w, h, progress, enter * alpha, "TAPE FEED // CrO2 HIGH BIAS");
}

/* ============================================================================
   03. 80s VHS TRACKING & FOCUS GLIDE
   ============================================================================ */
export function renderVhsFocusGlide({ ctx, w, h, t, progress, exit, img }: PreloaderFrameCtx) {
  const exitEase = easeInOutCubic(exit);
  const alpha = 1 - exitEase;
  drawPreloaderGround(ctx, w, h, alpha);

  const enter = easeOutQuart(t / 1.25);
  drawKaishouBackdropWordmark(ctx, w, h, enter * alpha, t);
  const scale = 0.84 + enter * 0.16 + exitEase * 0.08;
  const drawW = Math.min(440, w * 0.68) * scale;
  const drawH = drawW * 0.62;
  const blurPx = (1 - enter) * 14 + exitEase * 10;

  drawCassetteSprite(ctx, img, w * 0.5, h * 0.48, drawW, drawH, -0.02 * (1 - enter), enter * alpha, blurPx, t * 2.2);

  // Subtle 80s CRT scanlines + travelling tracking bar
  ctx.save();
  ctx.globalAlpha = alpha * 0.22;
  ctx.fillStyle = "#000000";
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1.5);
  }
  const trackY = ((t * 95) % (h + 60)) - 30;
  const trackGrad = ctx.createLinearGradient(0, trackY - 18, 0, trackY + 18);
  trackGrad.addColorStop(0, "rgba(155, 125, 255, 0)");
  trackGrad.addColorStop(0.5, "rgba(155, 125, 255, 0.22)");
  trackGrad.addColorStop(1, "rgba(155, 125, 255, 0)");
  ctx.fillStyle = trackGrad;
  ctx.fillRect(0, trackY - 18, w, 36);
  ctx.restore();

  // Top-left 80s VCR OSD "PLAY ▶"
  ctx.save();
  ctx.globalAlpha = alpha * enter;
  ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillStyle = "#ffe11a";
  ctx.textAlign = "left";
  ctx.fillText("PLAY ▶  SP", 24, 34);
  ctx.fillStyle = "rgba(246, 243, 252, 0.72)";
  ctx.textAlign = "right";
  ctx.fillText(`00:${String(Math.floor(t * 10) % 60).padStart(2, "0")}`, w - 24, 34);
  ctx.restore();

  drawCounterHud(ctx, w, h, progress, enter * alpha, "AUTO TRACKING // STEREO");
}

/* ============================================================================
   04. ARC DRIFT & STADIUM EQ
   ============================================================================ */
export function renderEqArcDrift({ ctx, w, h, t, progress, exit, img }: PreloaderFrameCtx) {
  const exitEase = easeInOutCubic(exit);
  const alpha = 1 - exitEase;
  drawPreloaderGround(ctx, w, h, alpha);
  drawKaishouBackdropWordmark(ctx, w, h, easeOutQuart(t / 1.1) * alpha, t);

  // 24-bar 80s violet-to-gold equalizer along bottom
  const bars = 24;
  const eqW = Math.min(540, w * 0.8);
  const gap = 5;
  const barW = (eqW - gap * (bars - 1)) / bars;
  const startX = (w - eqW) / 2;
  const baseY = h - 78;

  ctx.save();
  ctx.globalAlpha = alpha * easeOutQuart(t / 0.8);
  for (let i = 0; i < bars; i++) {
    const norm = Math.abs(i - (bars - 1) / 2) / (bars / 2);
    const amp =
      (0.28 + 0.72 * Math.abs(Math.sin(t * 4.5 + i * 0.55))) *
      (1 - norm * 0.55) *
      progress;
    const barH = Math.max(4, amp * 52);
    const grad = ctx.createLinearGradient(0, baseY, 0, baseY - barH);
    grad.addColorStop(0, "#5b2ee6");
    grad.addColorStop(0.65, "#9b7dff");
    grad.addColorStop(1, "#ffe11a");
    ctx.fillStyle = grad;
    ctx.fillRect(startX + i * (barW + gap), baseY - barH, barW, barH);
  }
  ctx.restore();

  // Curved arc glide from bottom-left + gentle hover drift
  const enter = easeOutQuart(t / 1.2);
  const drawW = Math.min(420, w * 0.64);
  const drawH = drawW * 0.62;
  const cx = w * 0.5 - (1 - enter) * (w * 0.24);
  const cy = h * 0.42 + (1 - enter) * (h * 0.34) + Math.sin(t * 2.1) * 5 - exitEase * (h * 0.28);
  const rot = (1 - enter) * -0.18 + Math.sin(t * 1.3) * 0.018;

  drawCassetteSprite(ctx, img, cx, cy, drawW, drawH, rot, enter * alpha, 0, t * 2.8);
  drawCounterHud(ctx, w, h, progress, enter * alpha, "7TH HEAVEN // ANALOG MASTER");
}

/* ============================================================================
   05. MONUMENTAL CURTAIN SPLIT
   ============================================================================ */
export function renderCurtainSplit({ ctx, w, h, t, progress, exit, img }: PreloaderFrameCtx) {
  const exitEase = easeInOutCubic(exit);
  const splitOffset = exitEase * (h * 0.55);

  const drawHalf = (isTop: boolean) => {
    ctx.save();
    ctx.beginPath();
    if (isTop) ctx.rect(0, 0, w, h / 2 - splitOffset);
    else ctx.rect(0, h / 2 + splitOffset, w, h / 2);
    ctx.clip();

    ctx.translate(0, isTop ? -splitOffset : splitOffset);
    drawPreloaderGround(ctx, w, h, 1);

    // Monumental Kaishou "7th Heaven" wordmark breathing behind the cassette
    const enter = easeOutQuart(t / 1.15);
    drawKaishouBackdropWordmark(ctx, w, h, enter, t);

    // Cassette glides down smoothly from top
    const drawW = Math.min(430, w * 0.66);
    const drawH = drawW * 0.62;
    const cy = h * 0.48 - (1 - enter) * (h * 0.35);
    drawCassetteSprite(ctx, img, w * 0.5, cy, drawW, drawH, (1 - enter) * 0.08, enter, 0, t * 2.4);

    // Split seam hairline glowing gold at 100%
    if (progress > 0.05) {
      ctx.fillStyle = "#ffe11a";
      ctx.fillRect((w - w * progress) / 2, h / 2 - 1, w * progress, 2);
    }

    drawCounterHud(ctx, w, h, progress, enter * (1 - exitEase), "INSERTING TAPE // 1985");
    ctx.restore();
  };

  drawHalf(true);
  drawHalf(false);
}

export const PRELOADER_RENDERERS: Record<PreloaderConceptId, (fc: PreloaderFrameCtx) => void> = {
  "deck-slot-glide": renderDeckSlotGlide,
  "magnetic-ribbon": renderMagneticRibbon,
  "vhs-focus-glide": renderVhsFocusGlide,
  "eq-arc-drift": renderEqArcDrift,
  "curtain-split": renderCurtainSplit,
  "brush-stroke-wipe": renderBrushStrokeWipe,
  "spool-tunnel": renderSpoolTunnel,
  "oscilloscope-wave": renderOscilloscopeWave,
  "boombox-door": renderBoomboxDoor,
  "chromatic-echo": renderChromaticEcho,
};

