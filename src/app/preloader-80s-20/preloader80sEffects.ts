import {
  drawBrushLayer,
  type BrushTransitionStyleId,
} from "@/components/brushTransitionEngines";

export type Preloader80sVersionId =
  | "outrun-laser-grid"
  | "concert-lightning"
  | "vhs-vcr-osd"
  | "dual-vu-needles"
  | "boombox-spectrum-eq"
  | "stage-spotlights"
  | "speaker-bass-pulse"
  | "smoked-deck-door"
  | "magnetic-tape-ribbons"
  | "crt-phosphor-scanlines"
  | "arcade-wireframe-tunnel"
  | "mtv-starfield-warp"
  | "dual-oscilloscope"
  | "chromatic-ghost-trails"
  | "odometer-reel-strobe"
  | "retro-foil-stamps"
  | "synthwave-sliced-sun"
  | "arena-laser-fan"
  | "halftone-gig-poster"
  | "ultimate-80s-mashup"
  | "brush-zigzag-sweep"
  | "brush-vertical-rollers"
  | "brush-katana-cross"
  | "brush-center-split"
  | "brush-ink-bloom"
  | "brush-spray-graffiti"
  | "brush-corner-fan"
  | "brush-liquid-drip"
  | "brush-tape-blinds"
  | "brush-spiral-turntable";

export interface Preloader80sVersionMeta {
  id: Preloader80sVersionId;
  index: string;
  title: string;
  usesNanoBanana: boolean;
  isBrushTransition?: boolean;
  tagline: string;
}

export const PRELOADER_80S_VERSIONS: Preloader80sVersionMeta[] = [
  {
    id: "outrun-laser-grid",
    index: "01",
    title: "Outrun Laser Horizon Grid",
    usesNanoBanana: true,
    tagline: "Nano Banana synth horizon grid + live scrolling Canvas laser floor",
  },
  {
    id: "concert-lightning",
    index: "02",
    title: "Electric Concert Lightning",
    usesNanoBanana: true,
    tagline: "Nano Banana plasma arcs + procedural violet/gold Tesla sparks",
  },
  {
    id: "vhs-vcr-osd",
    index: "03",
    title: "80s VHS VCR OSD & Tracking",
    usesNanoBanana: false,
    tagline: "PLAY ▶ HUD, SP timecode, live Canvas tracking tear bands & RGB edge split",
  },
  {
    id: "dual-vu-needles",
    index: "04",
    title: "Dual-Channel Analog VU Needles",
    usesNanoBanana: false,
    tagline: "Twin glowing backlit analog VU meters bouncing to rock bass",
  },
  {
    id: "boombox-spectrum-eq",
    index: "05",
    title: "32-Band Boombox Spectrum EQ",
    usesNanoBanana: false,
    tagline: "Segmented violet-to-gold 80s LED equalizer bars with peak-hold caps",
  },
  {
    id: "stage-spotlights",
    index: "06",
    title: "Anamorphic Stage Spotlights",
    usesNanoBanana: true,
    tagline: "Nano Banana anamorphic lens flares + sweeping arena light beams",
  },
  {
    id: "speaker-bass-pulse",
    index: "07",
    title: "Boombox Speaker Bass Pulse",
    usesNanoBanana: true,
    tagline: "Nano Banana perforated boombox grille + live sub-bass shockwave rings",
  },
  {
    id: "smoked-deck-door",
    index: "08",
    title: "Smoked-Glass Tape Deck Door",
    usesNanoBanana: true,
    tagline: "Nano Banana glass deck reflections + chrome latch brackets & sheen",
  },
  {
    id: "magnetic-tape-ribbons",
    index: "09",
    title: "Unspooled Magnetic Tape Ribbons",
    usesNanoBanana: false,
    tagline: "Flowing analog tape ribbons streaming out of both spinning reels",
  },
  {
    id: "crt-phosphor-scanlines",
    index: "10",
    title: "CRT Phosphor Scanlines & Glow",
    usesNanoBanana: false,
    tagline: "80s Trinitron scanline grille, rolling refresh bar & corner vignette",
  },
  {
    id: "arcade-wireframe-tunnel",
    index: "11",
    title: "Arcade Vector Wireframe Tunnel",
    usesNanoBanana: false,
    tagline: "Infinite zooming neon violet & gold 80s vector rectangles",
  },
  {
    id: "mtv-starfield-warp",
    index: "12",
    title: "80s MTV Starfield Warp Drive",
    usesNanoBanana: false,
    tagline: "High-speed violet & gold star streaks radiating behind the cassette",
  },
  {
    id: "dual-oscilloscope",
    index: "13",
    title: "Dual Oscilloscope Audio Waves",
    usesNanoBanana: false,
    tagline: "Synchronized gold & light-violet glowing stereo waveforms",
  },
  {
    id: "chromatic-ghost-trails",
    index: "14",
    title: "Chromatic VHS Echo Frames",
    usesNanoBanana: false,
    tagline: "Kinetic violet & gold offset wireframe echoes framing the cassette",
  },
  {
    id: "odometer-reel-strobe",
    index: "15",
    title: "Tape Odometer & Reel Strobe",
    usesNanoBanana: false,
    tagline: "Mechanical 4-digit tape counter (0000→0777) + rotating strobe rings",
  },
  {
    id: "retro-foil-stamps",
    index: "16",
    title: "Retro Foil Accents & Hi-Fi Stamps",
    usesNanoBanana: true,
    tagline: "Nano Banana 80s metallic foil accents + CHROME CrO2 / HI-FI telemetry",
  },
  {
    id: "synthwave-sliced-sun",
    index: "17",
    title: "Synthwave Sliced Retro Sun",
    usesNanoBanana: false,
    tagline: "Classic 80s gold-to-violet sliced horizon sun rising behind the tape",
  },
  {
    id: "arena-laser-fan",
    index: "18",
    title: "80s Arena Concert Laser Fan",
    usesNanoBanana: false,
    tagline: "Sweeping violet & gold concert laser rays cutting through film haze",
  },
  {
    id: "halftone-gig-poster",
    index: "19",
    title: "80s Halftone Rock Poster Grid",
    usesNanoBanana: false,
    tagline: "Pulsing radial Ben-Day halftone dot field in violet & gold",
  },
  {
    id: "ultimate-80s-mashup",
    index: "20",
    title: "Full 80s Ultimate Mashup",
    usesNanoBanana: true,
    tagline: "Nano Banana synth grid + stage flares + LED EQ + VCR PLAY ▶ HUD",
  },
  {
    id: "brush-zigzag-sweep",
    index: "21",
    title: "Brush: Two-Tone Zig-Zag Sweep",
    usesNanoBanana: false,
    isBrushTransition: true,
    tagline: "4-pass gold & violet bristle zig-zag sweeps the preloader open into the page",
  },
  {
    id: "brush-vertical-rollers",
    index: "22",
    title: "Brush: Vertical Painter Rollers",
    usesNanoBanana: false,
    isBrushTransition: true,
    tagline: "5 wide vertical bristle passes rolling alternating down & up to unveil",
  },
  {
    id: "brush-katana-cross",
    index: "23",
    title: "Brush: Diagonal Katana X-Cross",
    usesNanoBanana: false,
    isBrushTransition: true,
    tagline: "Crisp +22° and -22° diagonal calligraphy slashes carving open the preloader",
  },
  {
    id: "brush-center-split",
    index: "24",
    title: "Brush: Center-Out Split Curtain",
    usesNanoBanana: false,
    isBrushTransition: true,
    tagline: "Twin wide bristle brushes sweeping outward from behind the cassette",
  },
  {
    id: "brush-ink-bloom",
    index: "25",
    title: "Brush: Wet Ink Flood Bloom",
    usesNanoBanana: false,
    isBrushTransition: true,
    tagline: "Organic multi-lobe gold & violet ink blossoms expanding across the screen",
  },
  {
    id: "brush-spray-graffiti",
    index: "26",
    title: "Brush: 80s Spray-Can Graffiti",
    usesNanoBanana: false,
    isBrushTransition: true,
    tagline: "Atomized 80s spray-paint mist sweeping across the cassette preloader",
  },
  {
    id: "brush-corner-fan",
    index: "27",
    title: "Brush: Corner Fan-Brush Arc",
    usesNanoBanana: false,
    isBrushTransition: true,
    tagline: "Giant calligraphy fan pivoting 90° from bottom-left to reveal the page",
  },
  {
    id: "brush-liquid-drip",
    index: "28",
    title: "Brush: Liquid Paint Drip Curtain",
    usesNanoBanana: false,
    isBrushTransition: true,
    tagline: "Gravity-driven violet & gold paint streams pouring down across the frame",
  },
  {
    id: "brush-tape-blinds",
    index: "29",
    title: "Brush: Cassette Ribbon Blinds",
    usesNanoBanana: false,
    isBrushTransition: true,
    tagline: "10 alternating 80s magnetic-tape bristle strips shooting left & right",
  },
  {
    id: "brush-spiral-turntable",
    index: "30",
    title: "Brush: Spiral Turntable Uncover",
    usesNanoBanana: false,
    isBrushTransition: true,
    tagline: "Vinyl turntable spiral brush sweeping outward from the center reels",
  },
];

const BRUSH_VERSION_MAP: Partial<Record<Preloader80sVersionId, BrushTransitionStyleId>> = {
  "brush-zigzag-sweep": "zigzag-sweep",
  "brush-vertical-rollers": "vertical-rollers",
  "brush-katana-cross": "katana-cross",
  "brush-center-split": "center-split-brush",
  "brush-ink-bloom": "ink-flood-bloom",
  "brush-spray-graffiti": "spray-graffiti",
  "brush-corner-fan": "corner-fan-arc",
  "brush-liquid-drip": "liquid-drip-curtain",
  "brush-tape-blinds": "tape-ribbon-blinds",
  "brush-spiral-turntable": "spiral-turntable",
};

function drawBrushTransitionExit(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  styleId: BrushTransitionStyleId,
) {
  // Phase A (0..0.28): Two-tone gold -> violet accent brush sweeps across the backdrop
  // Phase B (0.76..1.0): Gold leading bristles + destination-out brush carves the preloader open!
  if (p < 0.28) {
    const enterT = p / 0.28;
    const fade = 1 - enterT;
    ctx.save();
    ctx.globalAlpha *= fade * 0.45;
    drawBrushLayer(ctx, w, h, enterT, styleId, "#ffe11a", 11);
    ctx.globalAlpha *= 0.85;
    drawBrushLayer(ctx, w, h, Math.max(0, enterT - 0.08), styleId, "#5b2ee6", 29);
    ctx.restore();
  }

  if (p > 0.74) {
    const exitT = Math.min(1, (p - 0.74) / 0.26);
    // Gold leading bristle edge right ahead of the uncover cut
    ctx.save();
    drawBrushLayer(ctx, w, h, Math.min(1, exitT * 1.12), styleId, "#ffe11a", 41);
    drawBrushLayer(ctx, w, h, Math.min(1, exitT * 1.05), styleId, "#5b2ee6", 53);
    // Carve open the preloader canvas to reveal the page underneath
    ctx.globalCompositeOperation = "destination-out";
    drawBrushLayer(ctx, w, h, exitT, styleId, "#000000", 67);
    ctx.restore();
  }
}

type AssetKey = "grid" | "lightning" | "flare" | "boombox" | "deckGlass" | "foil";

const ASSET_URLS: Record<AssetKey, string> = {
  grid: "/images/preloader/retro-synth-grid.jpg",
  lightning: "/images/preloader/chrome-lightning-arcs.jpg",
  flare: "/images/preloader/crt-lens-flare.jpg",
  boombox: "/images/preloader/boombox-speaker-mesh.jpg",
  deckGlass: "/images/preloader/cassette-case-reflection.jpg",
  foil: "/images/preloader/vhs-analog-stickers.jpg",
};

const assetCache: Partial<Record<AssetKey, HTMLImageElement>> = {};

export function preload80sNanoBananaAssets() {
  if (typeof window === "undefined") return;
  (Object.keys(ASSET_URLS) as AssetKey[]).forEach((key) => {
    if (!assetCache[key]) {
      const img = new Image();
      img.decoding = "async";
      img.src = ASSET_URLS[key];
      assetCache[key] = img;
    }
  });
}

function getAsset(key: AssetKey): HTMLImageElement | null {
  preload80sNanoBananaAssets();
  const img = assetCache[key];
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

function drawScreenCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  w: number,
  h: number,
  alpha: number,
  blend: GlobalCompositeOperation = "screen",
) {
  if (!img || alpha <= 0.002) return;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.save();
  ctx.globalCompositeOperation = blend;
  ctx.globalAlpha *= alpha;
  ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
  ctx.restore();
}

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawScrollingSynthGrid(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const horizonY = h * 0.54;
  ctx.save();
  ctx.strokeStyle = "rgba(155, 125, 255, 0.35)";
  ctx.lineWidth = 1;

  // Perspective vertical rays
  const cols = 14;
  for (let i = -cols; i <= cols; i++) {
    const xTop = w * 0.5 + i * (w * 0.025);
    const xBot = w * 0.5 + i * (w * 0.14);
    ctx.beginPath();
    ctx.moveTo(xTop, horizonY);
    ctx.lineTo(xBot, h);
    ctx.stroke();
  }

  // Scrolling horizontal perspective lines
  const rows = 10;
  const speed = (t * 0.9) % 1;
  for (let r = 0; r < rows; r++) {
    const frac = (r + speed) / rows;
    const y = horizonY + Math.pow(frac, 2.2) * (h - horizonY);
    ctx.strokeStyle =
      r === 0 ? "rgba(255, 225, 26, 0.45)" : `rgba(91, 46, 230, ${0.18 + frac * 0.45})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Horizon laser glow
  const hg = ctx.createLinearGradient(0, horizonY - 12, 0, horizonY + 12);
  hg.addColorStop(0, "rgba(255, 225, 26, 0)");
  hg.addColorStop(0.5, "rgba(255, 225, 26, 0.45)");
  hg.addColorStop(1, "rgba(91, 46, 230, 0)");
  ctx.fillStyle = hg;
  ctx.fillRect(0, horizonY - 12, w, 24);
  ctx.restore();
}

export type SpectrumEqColorMode = "tri-band" | "gradient" | "solid";

export interface SpectrumEqSettings {
  colorMode: SpectrumEqColorMode;
  solidColor: string;
  gradTop: string;
  gradBottom: string;
  opacity: number;
  blurPx: number;
  bars: number;
  heightPct: number;
}

export const SPECTRUM_EQ_STORAGE_KEY = "7h_preloader_eq_v1";

export const DEFAULT_SPECTRUM_EQ: SpectrumEqSettings = {
  colorMode: "tri-band",
  solidColor: "#5b2ee6",
  gradTop: "#ffe11a",
  gradBottom: "#5b2ee6",
  opacity: 0.42,
  blurPx: 0,
  bars: 36,
  heightPct: 0.86,
};

export function readSpectrumEqSettings(): SpectrumEqSettings {
  if (typeof window === "undefined") return DEFAULT_SPECTRUM_EQ;
  try {
    const raw = window.localStorage.getItem(SPECTRUM_EQ_STORAGE_KEY);
    if (!raw) return DEFAULT_SPECTRUM_EQ;
    const parsed = JSON.parse(raw) as Partial<SpectrumEqSettings>;
    return { ...DEFAULT_SPECTRUM_EQ, ...parsed };
  } catch {
    return DEFAULT_SPECTRUM_EQ;
  }
}

export function saveSpectrumEqSettings(settings: SpectrumEqSettings) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SPECTRUM_EQ_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

function drawSpectrumEq(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  p: number,
  eq: SpectrumEqSettings = DEFAULT_SPECTRUM_EQ,
) {
  const bars = Math.max(8, Math.min(64, Math.round(eq.bars)));
  const gap = Math.max(4, Math.round(w * 0.005));
  const barW = (w - gap * (bars - 1)) / bars;
  const baseY = h;
  const maxBarH = h * Math.max(0.2, Math.min(1, eq.heightPct));
  const maxSegs = 18;
  const segGap = Math.max(4, Math.round(h * 0.007));
  const segH = (maxBarH - segGap * (maxSegs - 1)) / maxSegs;

  ctx.save();
  ctx.globalAlpha *= Math.max(0, Math.min(1, eq.opacity));
  if (eq.blurPx > 0.2) {
    ctx.filter = `blur(${eq.blurPx}px)`;
  }

  let gradFill: CanvasGradient | null = null;
  if (eq.colorMode === "gradient") {
    gradFill = ctx.createLinearGradient(0, baseY - maxBarH, 0, baseY);
    gradFill.addColorStop(0, eq.gradTop);
    gradFill.addColorStop(1, eq.gradBottom);
  }

  for (let i = 0; i < bars; i++) {
    const norm = i / (bars - 1);
    const wave =
      0.38 +
      0.34 * Math.sin(t * 7.2 + i * 0.48) +
      0.24 * Math.cos(t * 10.8 - i * 0.82) +
      0.16 * Math.sin(norm * Math.PI);
    const level = Math.max(0.16, Math.min(1, wave * (0.45 + p * 0.6)));
    const segs = Math.max(2, Math.round(level * maxSegs));
    const x = i * (barW + gap);

    for (let s = 0; s < segs; s++) {
      const y = baseY - (s + 1) * segH - s * segGap;
      if (eq.colorMode === "solid") {
        ctx.fillStyle = eq.solidColor;
      } else if (eq.colorMode === "gradient" && gradFill) {
        ctx.fillStyle = gradFill;
      } else {
        ctx.fillStyle =
          s >= maxSegs - 4 ? "#ffe11a" : s >= Math.floor(maxSegs * 0.5) ? "#9b7dff" : "#5b2ee6";
      }
      ctx.fillRect(x, y, barW, segH);
    }
  }
  ctx.filter = "none";
  ctx.restore();
}

function drawVcrOsd(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: number) {
  ctx.save();
  const blink = Math.floor(t * 2.5) % 2 === 0;
  const pad = Math.max(20, Math.min(44, w * 0.04));

  ctx.font = `700 ${Math.max(12, Math.min(18, w * 0.015))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillStyle = "#f6f3fc";
  ctx.fillText(blink ? "PLAY ▶" : "PLAY  ", pad, pad);
  ctx.fillStyle = "rgba(155, 125, 255, 0.85)";
  ctx.fillText("SP  HI-FI STEREO", pad, pad + 24);

  // Top-right VHS timecode
  const secs = Math.floor(t * 10);
  const mm = String(Math.floor(secs / 60) % 60).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");
  const ff = String(Math.floor((t * 30) % 30)).padStart(2, "0");
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffe11a";
  ctx.fillText(`00:${mm}:${ss}:${ff}`, w - pad, pad);
  ctx.fillStyle = "rgba(246, 243, 252, 0.7)";
  ctx.fillText(`CH 07  //  ${Math.round(p * 100)}%`, w - pad, pad + 24);

  // Live VHS tracking tear line
  const tearY = ((t * 140) % (h + 60)) - 30;
  ctx.fillStyle = "rgba(155, 125, 255, 0.14)";
  ctx.fillRect(0, tearY, w, 3);
  ctx.fillStyle = "rgba(255, 225, 26, 0.1)";
  ctx.fillRect(0, tearY + 5, w, 1.5);
  ctx.restore();
}

export function renderPreloader80sLayer(
  versionId: Preloader80sVersionId,
  pass: "back" | "front",
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  t: number,
  eqSettings: SpectrumEqSettings = DEFAULT_SPECTRUM_EQ,
) {
  const brushStyle = BRUSH_VERSION_MAP[versionId];
  if (brushStyle) {
    if (pass === "front") {
      drawBrushTransitionExit(ctx, w, h, p, brushStyle);
    }
    return;
  }

  switch (versionId) {
    case "outrun-laser-grid": {
      if (pass === "back") {
        drawScreenCover(ctx, getAsset("grid"), w, h, 0.72);
        drawScrollingSynthGrid(ctx, w, h, t);
      }
      break;
    }

    case "concert-lightning": {
      if (pass === "back") {
        const pulse = 0.55 + 0.35 * Math.sin(t * 14);
        drawScreenCover(ctx, getAsset("lightning"), w, h, pulse);
      } else {
        // Procedural crackling gold/violet arcs near the outer frame
        ctx.save();
        const seed = Math.floor(t * 12);
        for (let bolt = 0; bolt < 2; bolt++) {
          const leftSide = bolt === 0;
          let x = leftSide ? w * 0.08 : w * 0.92;
          let y = h * 0.2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          for (let s = 1; s <= 7; s++) {
            x += (hash(seed * 31 + bolt * 17 + s) - 0.5) * 44;
            y += h * 0.085;
            ctx.lineTo(x, y);
          }
          ctx.strokeStyle = bolt === 0 ? "rgba(155, 125, 255, 0.7)" : "rgba(255, 225, 26, 0.6)";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    }

    case "vhs-vcr-osd": {
      if (pass === "front") {
        drawVcrOsd(ctx, w, h, t, p);
      }
      break;
    }

    case "dual-vu-needles": {
      if (pass === "back") {
        ctx.save();
        const meterR = Math.min(130, w * 0.16, h * 0.24);
        const centers = [
          { cx: w * 0.22, cy: h * 0.62, label: "L-CH", phase: 0 },
          { cx: w * 0.78, cy: h * 0.62, label: "R-CH", phase: 1.7 },
        ];
        centers.forEach(({ cx, cy, label, phase }) => {
          // Glow arc
          ctx.strokeStyle = "rgba(155, 125, 255, 0.32)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, meterR, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();

          // Red/gold peak zone
          ctx.strokeStyle = "#ffe11a";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, meterR, Math.PI * 1.68, Math.PI * 1.85);
          ctx.stroke();

          // Swinging needle
          const bounce = 0.52 + 0.36 * Math.sin(t * 9 + phase) + 0.12 * Math.cos(t * 17 + phase);
          const angle = Math.PI * 1.18 + Math.max(0, Math.min(1, bounce)) * Math.PI * 0.64;
          ctx.strokeStyle = "#ffe11a";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(angle) * (meterR * 0.92), cy + Math.sin(angle) * (meterR * 0.92));
          ctx.stroke();

          ctx.fillStyle = "rgba(246, 243, 252, 0.6)";
          ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.textAlign = "center";
          ctx.fillText(`VU // ${label}`, cx, cy - meterR * 0.38);
        });
        ctx.restore();
      }
      break;
    }

    case "boombox-spectrum-eq": {
      if (pass === "back") {
        drawSpectrumEq(ctx, w, h, t, p, eqSettings);
      }
      break;
    }

    case "stage-spotlights": {
      if (pass === "back") {
        drawScreenCover(ctx, getAsset("flare"), w, h, 0.72);
        // Sweeping volumetric arena beams
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const beams = [
          { ox: w * 0.12, angle: 0.45 + Math.sin(t * 1.1) * 0.28, color: "rgba(91, 46, 230, 0.24)" },
          { ox: w * 0.88, angle: Math.PI - 0.45 + Math.cos(t * 0.9) * 0.28, color: "rgba(155, 125, 255, 0.2)" },
          { ox: w * 0.5, angle: Math.PI * 0.5 + Math.sin(t * 1.4) * 0.35, color: "rgba(255, 225, 26, 0.12)" },
        ];
        beams.forEach((b) => {
          const len = Math.max(w, h) * 1.3;
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.moveTo(b.ox, 0);
          ctx.lineTo(b.ox + Math.cos(b.angle - 0.14) * len, Math.sin(b.angle - 0.14) * len);
          ctx.lineTo(b.ox + Math.cos(b.angle + 0.14) * len, Math.sin(b.angle + 0.14) * len);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
      }
      break;
    }

    case "speaker-bass-pulse": {
      if (pass === "back") {
        drawScreenCover(ctx, getAsset("boombox"), w, h, 0.55);
        // Sub-bass shockwave rings pulsing from left & right speakers
        ctx.save();
        const beat = (t * 2.2) % 1;
        const speakers = [w * 0.16, w * 0.84];
        speakers.forEach((sx) => {
          for (let ring = 0; ring < 3; ring++) {
            const rf = (beat + ring * 0.33) % 1;
            const r = 30 + rf * Math.min(w * 0.24, 210);
            ctx.strokeStyle =
              ring === 0
                ? `rgba(255, 225, 26, ${(1 - rf) * 0.4})`
                : `rgba(155, 125, 255, ${(1 - rf) * 0.45})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sx, h * 0.5, r, 0, Math.PI * 2);
            ctx.stroke();
          }
        });
        ctx.restore();
      }
      break;
    }

    case "smoked-deck-door": {
      if (pass === "front") {
        drawScreenCover(ctx, getAsset("deckGlass"), w, h, 0.62);
        // Crisp chrome deck corner brackets
        ctx.save();
        const m = Math.min(36, w * 0.04);
        const len = 28;
        ctx.strokeStyle = "#ffe11a";
        ctx.lineWidth = 2;
        const corners: [number, number, number, number][] = [
          [m, m, 1, 1],
          [w - m, m, -1, 1],
          [m, h - m, 1, -1],
          [w - m, h - m, -1, -1],
        ];
        corners.forEach(([x, y, sx, sy]) => {
          ctx.beginPath();
          ctx.moveTo(x + sx * len, y);
          ctx.lineTo(x, y);
          ctx.lineTo(x, y + sy * len);
          ctx.stroke();
        });
        ctx.restore();
      }
      break;
    }

    case "magnetic-tape-ribbons": {
      if (pass === "back") {
        ctx.save();
        const ribbons = [
          { yOff: -34, amp: 24, freq: 0.012, speed: 3.4, color: "rgba(91, 46, 230, 0.72)", lw: 6 },
          { yOff: 0, amp: 18, freq: 0.015, speed: -2.8, color: "rgba(155, 125, 255, 0.55)", lw: 3 },
          { yOff: 38, amp: 26, freq: 0.01, speed: 2.3, color: "rgba(255, 225, 26, 0.42)", lw: 2 },
        ];
        ribbons.forEach((rb) => {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 14) {
            const y = h * 0.48 + rb.yOff + Math.sin(x * rb.freq + t * rb.speed) * rb.amp;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = rb.color;
          ctx.lineWidth = rb.lw;
          ctx.stroke();
        });
        ctx.restore();
      }
      break;
    }

    case "crt-phosphor-scanlines": {
      if (pass === "front") {
        ctx.save();
        // Horizontal CRT scanlines
        ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
        for (let y = 0; y < h; y += 4) {
          ctx.fillRect(0, y, w, 1.5);
        }
        // Subtle rolling CRT refresh beam
        const beamY = ((t * 95) % (h + 120)) - 60;
        const beam = ctx.createLinearGradient(0, beamY - 40, 0, beamY + 40);
        beam.addColorStop(0, "rgba(155, 125, 255, 0)");
        beam.addColorStop(0.5, "rgba(155, 125, 255, 0.09)");
        beam.addColorStop(1, "rgba(155, 125, 255, 0)");
        ctx.fillStyle = beam;
        ctx.fillRect(0, beamY - 40, w, 80);

        // CRT edge vignette
        const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        vig.addColorStop(0, "rgba(0, 0, 0, 0)");
        vig.addColorStop(1, "rgba(0, 0, 0, 0.55)");
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
      break;
    }

    case "arcade-wireframe-tunnel": {
      if (pass === "back") {
        ctx.save();
        const rings = 9;
        const cycle = (t * 0.65) % 1;
        for (let i = 0; i < rings; i++) {
          const z = (i + cycle) / rings;
          const scale = Math.pow(z, 1.85);
          const rw = w * scale * 1.15;
          const rh = h * scale * 1.15;
          ctx.strokeStyle =
            i % 3 === 0
              ? `rgba(255, 225, 26, ${z * 0.35})`
              : `rgba(155, 125, 255, ${z * 0.45})`;
          ctx.lineWidth = 1 + z * 1.2;
          ctx.strokeRect((w - rw) * 0.5, (h - rh) * 0.5, rw, rh);
        }
        ctx.restore();
      }
      break;
    }

    case "mtv-starfield-warp": {
      if (pass === "back") {
        ctx.save();
        const count = 90;
        const cx = w * 0.5;
        const cy = h * 0.48;
        const maxR = Math.hypot(w, h) * 0.6;
        for (let i = 0; i < count; i++) {
          const angle = hash(i * 13.7) * Math.PI * 2;
          const speed = 0.25 + hash(i * 29.3) * 0.75;
          const z = (hash(i * 7.1) + t * speed * 0.55) % 1;
          const r0 = z * z * maxR;
          const r1 = Math.min(maxR, r0 + 8 + z * 34);
          ctx.strokeStyle =
            i % 5 === 0
              ? `rgba(255, 225, 26, ${z * 0.85})`
              : `rgba(155, 125, 255, ${z * 0.75})`;
          ctx.lineWidth = 1 + z * 1.5;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * r0, cy + Math.sin(angle) * r0);
          ctx.lineTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    }

    case "dual-oscilloscope": {
      if (pass === "back") {
        ctx.save();
        const traces = [
          { color: "#ffe11a", amp: 34, freq: 0.02, speed: 6.2, lw: 2 },
          { color: "#9b7dff", amp: 48, freq: 0.014, speed: -4.4, lw: 2.5 },
        ];
        traces.forEach((tr) => {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 6) {
            const env = Math.sin((x / w) * Math.PI);
            const y =
              h * 0.48 +
              Math.sin(x * tr.freq + t * tr.speed) * tr.amp * env +
              Math.cos(x * tr.freq * 2.3 - t * tr.speed * 0.7) * (tr.amp * 0.35) * env;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = tr.color;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = tr.lw;
          ctx.stroke();
        });
        ctx.restore();
      }
      break;
    }

    case "chromatic-ghost-trails": {
      if (pass === "back") {
        ctx.save();
        const baseW = Math.min(640, w * 0.82, h * 0.66 * (962 / 636));
        const baseH = baseW * (636 / 962);
        const offsets = [
          { dx: -22 - Math.sin(t * 4) * 8, dy: -12, color: "rgba(91, 46, 230, 0.55)" },
          { dx: 22 + Math.sin(t * 4) * 8, dy: 12, color: "rgba(255, 225, 26, 0.45)" },
          { dx: -44, dy: -24, color: "rgba(155, 125, 255, 0.25)" },
        ];
        offsets.forEach((o) => {
          ctx.strokeStyle = o.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(
            w * 0.5 - baseW * 0.5 + o.dx,
            h * 0.48 - baseH * 0.5 + o.dy,
            baseW,
            baseH,
          );
        });
        ctx.restore();
      }
      break;
    }

    case "odometer-reel-strobe": {
      if (pass === "front") {
        ctx.save();
        // Mechanical 4-digit counter box top-center
        const counterVal = String(Math.round(p * 777)).padStart(4, "0");
        const boxW = 132;
        const boxH = 34;
        const bx = (w - boxW) * 0.5;
        const by = 28;
        ctx.fillStyle = "#16121f";
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = "rgba(155, 125, 255, 0.45)";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, boxW - 1, boxH - 1);

        ctx.font = "700 18px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffe11a";
        ctx.fillText(counterVal, w * 0.5, by + boxH * 0.5 + 1);

        // Subtle rotating dashed strobe rings behind reel zones
        const baseW = Math.min(640, w * 0.82, h * 0.66 * (962 / 636));
        const r = baseW * 0.11;
        [-baseW * 0.2, baseW * 0.2].forEach((rx) => {
          ctx.save();
          ctx.translate(w * 0.5 + rx, h * 0.47);
          ctx.rotate(t * 4.2);
          ctx.strokeStyle = "rgba(255, 225, 26, 0.35)";
          ctx.lineWidth = 1.5;
          ctx.setLineDash([6, 8]);
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });
        ctx.restore();
      }
      break;
    }

    case "retro-foil-stamps": {
      if (pass === "back") {
        drawScreenCover(ctx, getAsset("foil"), w, h, 0.72);
      } else {
        ctx.save();
        const pad = Math.max(20, Math.min(40, w * 0.035));
        ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textBaseline = "top";
        ctx.textAlign = "left";
        ctx.fillStyle = "#ffe11a";
        ctx.fillText("TYPE II // CHROME CrO2  70µs EQ", pad, pad);
        ctx.textAlign = "right";
        ctx.fillStyle = "rgba(246, 243, 252, 0.75)";
        ctx.fillText("7TH HEAVEN // ANALOG MASTER", w - pad, pad);
        ctx.restore();
      }
      break;
    }

    case "synthwave-sliced-sun": {
      if (pass === "back") {
        ctx.save();
        const sunR = Math.min(w, h) * 0.34;
        const cx = w * 0.5;
        const cy = h * 0.48;
        const sunGrad = ctx.createLinearGradient(cx, cy - sunR, cx, cy + sunR);
        sunGrad.addColorStop(0, "rgba(255, 225, 26, 0.55)");
        sunGrad.addColorStop(0.55, "rgba(155, 125, 255, 0.38)");
        sunGrad.addColorStop(1, "rgba(91, 46, 230, 0.18)");

        ctx.beginPath();
        ctx.arc(cx, cy, sunR, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = sunGrad;
        ctx.fillRect(cx - sunR, cy - sunR, sunR * 2, sunR * 2);

        // Classic 80s horizontal sun slices on lower half
        ctx.globalCompositeOperation = "destination-out";
        for (let s = 0; s < 6; s++) {
          const sy = cy + sunR * (0.08 + s * 0.15) + ((t * 16) % (sunR * 0.15));
          ctx.fillRect(cx - sunR, sy, sunR * 2, 3 + s * 2.2);
        }
        ctx.restore();
      }
      break;
    }

    case "arena-laser-fan": {
      if (pass === "back") {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const rays = 11;
        const originX = w * 0.5;
        const originY = -20;
        const sweep = Math.sin(t * 1.8) * 0.22;
        for (let i = 0; i < rays; i++) {
          const frac = i / (rays - 1) - 0.5;
          const angle = Math.PI * 0.5 + frac * 1.15 + sweep;
          const len = Math.hypot(w, h) * 1.2;
          ctx.strokeStyle =
            i % 3 === 0 ? "rgba(255, 225, 26, 0.38)" : "rgba(155, 125, 255, 0.32)";
          ctx.lineWidth = i % 3 === 0 ? 2 : 1.2;
          ctx.beginPath();
          ctx.moveTo(originX, originY);
          ctx.lineTo(originX + Math.cos(angle) * len, originY + Math.sin(angle) * len);
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    }

    case "halftone-gig-poster": {
      if (pass === "back") {
        ctx.save();
        const step = 28;
        const cx = w * 0.5;
        const cy = h * 0.48;
        const maxD = Math.hypot(cx, cy);
        for (let y = step * 0.5; y < h; y += step) {
          for (let x = step * 0.5; x < w; x += step) {
            const d = Math.hypot(x - cx, y - cy) / maxD;
            const pulse = 0.5 + 0.5 * Math.sin(d * 8 - t * 4);
            const r = (1.5 + d * 4.5) * (0.65 + pulse * 0.45);
            ctx.fillStyle =
              d > 0.62 ? "rgba(91, 46, 230, 0.32)" : "rgba(255, 225, 26, 0.16)";
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }
      break;
    }

    case "ultimate-80s-mashup": {
      if (pass === "back") {
        drawScreenCover(ctx, getAsset("grid"), w, h, 0.55);
        drawScreenCover(ctx, getAsset("flare"), w, h, 0.55);
        drawScrollingSynthGrid(ctx, w, h, t);
        drawSpectrumEq(ctx, w, h, t, p, eqSettings);
      } else {
        drawVcrOsd(ctx, w, h, t, p);
      }
      break;
    }
  }
}
