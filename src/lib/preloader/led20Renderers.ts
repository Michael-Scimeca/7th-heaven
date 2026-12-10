export type Led20StyleId =
  | "frosted-acrylic-diffuser"
  | "anodized-rack-faceplate"
  | "crt-phosphor-halation"
  | "scratched-16mm-emulsion"
  | "noir-monochrome-silver"
  | "midnight-violet-haze"
  | "amber-tube-warmth"
  | "dual-blur-halation"
  | "recessed-dark-sockets"
  | "vfd-peak-decay"
  | "sliced-scanline-bricks"
  | "center-spotlight-falloff"
  | "edge-framed-vignette"
  | "chromatic-rgb-fringe"
  | "backlit-cassette-aura"
  | "micro-bevel-glass-tiles"
  | "analog-hiss-flicker"
  | "glossy-floor-reflection"
  | "cinematic-monolith-bars"
  | "studio-master-vfd-mashup";

export interface Led20StyleMeta {
  id: Led20StyleId;
  index: string;
  title: string;
  usesNanoBanana: boolean;
  tagline: string;
}

export const LED20_STYLES: Led20StyleMeta[] = [
  { id: "frosted-acrylic-diffuser", index: "01", title: "Frosted Acrylic Diffuser", usesNanoBanana: true, tagline: "Nano Banana smoked ribbed stereo glass diffusing the glowing LED bars" },
  { id: "anodized-rack-faceplate", index: "02", title: "Anodized Rack Faceplate", usesNanoBanana: true, tagline: "Nano Banana brushed black aluminum rack grain + recessed LED slots" },
  { id: "crt-phosphor-halation", index: "03", title: "CRT Phosphor Halation", usesNanoBanana: true, tagline: "Nano Banana CRT phosphor texture + fine horizontal scanlines across LEDs" },
  { id: "scratched-16mm-emulsion", index: "04", title: "16mm Scratched Emulsion", usesNanoBanana: true, tagline: "Nano Banana 16mm film scratches & sprocket leaks flickering over the bars" },
  { id: "noir-monochrome-silver", index: "05", title: "Noir Monochrome Silver", usesNanoBanana: false, tagline: "Smoky silver-white & charcoal LED bricks melting into black film grain" },
  { id: "midnight-violet-haze", index: "06", title: "Midnight Violet Haze", usesNanoBanana: false, tagline: "Pure ultra-deep #5B2EE6 & #9B7DFF spectral columns with soft bloom" },
  { id: "amber-tube-warmth", index: "07", title: "Amber-Gold Tube Warmth", usesNanoBanana: false, tagline: "Vintage vacuum-tube #FFE11A filament glow fading into dark espresso" },
  { id: "dual-blur-halation", index: "08", title: "Dual-Blur Neon Halation", usesNanoBanana: false, tagline: "Crisp dim inner LED cores layered over a wide 28px atmospheric bloom" },
  { id: "recessed-dark-sockets", index: "09", title: "Recessed Dark Grid Sockets", usesNanoBanana: false, tagline: "Unlit dark #16121F hardware matrix slots lighting up as bars climb" },
  { id: "vfd-peak-decay", index: "10", title: "VFD Peak-Decay Trails", usesNanoBanana: false, tagline: "80s vacuum fluorescent display persistence trails fading slowly behind peaks" },
  { id: "sliced-scanline-bricks", index: "11", title: "Sliced Scanline Bricks", usesNanoBanana: false, tagline: "Every LED brick carved into 3 razor-fine horizontal CRT slivers" },
  { id: "center-spotlight-falloff", index: "12", title: "Center-Spotlight Falloff", usesNanoBanana: false, tagline: "Bars glow brightest behind the cassette and fade to pitch black at edges" },
  { id: "edge-framed-vignette", index: "13", title: "Edge-Framed Cinema Pocket", usesNanoBanana: false, tagline: "Bars glow along left & right walls leaving a dark pocket behind the tape" },
  { id: "chromatic-rgb-fringe", index: "14", title: "Chromatic VHS Fringe Split", usesNanoBanana: false, tagline: "Subtle 80s VHS violet/gold horizontal channel offset on every LED brick" },
  { id: "backlit-cassette-aura", index: "15", title: "Backlit Cassette Bass Aura", usesNanoBanana: false, tagline: "Radial bass-reactive glow behind the cassette synced to the LED bars" },
  { id: "micro-bevel-glass-tiles", index: "16", title: "Micro-Bevel Glass Tiles", usesNanoBanana: false, tagline: "Razor-thin specular highlight edge on top of each dark-glowing LED tile" },
  { id: "analog-hiss-flicker", index: "17", title: "Analog Hardware Hiss Flicker", usesNanoBanana: false, tagline: "Per-brick 16mm luminance jitter like aged 1980s rack studio hardware" },
  { id: "glossy-floor-reflection", index: "18", title: "Glossy Black Desk Reflection", usesNanoBanana: false, tagline: "Dim vertical mirror reflection along the bottom edge over dark grain" },
  { id: "cinematic-monolith-bars", index: "19", title: "Cinematic Monolith Columns", usesNanoBanana: false, tagline: "8 monumental ultra-wide frosted LED pillars breathing through the grain" },
  { id: "studio-master-vfd-mashup", index: "20", title: "Studio Master VFD Mashup", usesNanoBanana: true, tagline: "Nano Banana smoked glass + CRT phosphor + recessed sockets + VFD trails" },
];

export type LedColorMode = "gradient" | "solid" | "tri-band";

export interface Led20Settings {
  colorMode: LedColorMode;
  solidColor: string;
  gradTop: string;
  gradBottom: string;
  opacity: number;
  blurPx: number;
  bars: number;
  heightPct: number;
  speed: number;
  textureOpacity: number;
}

export const LED20_STORAGE_KEY = "7h_preloader_led20_v2";

export const DEFAULT_LED20_SETTINGS: Led20Settings = {
  colorMode: "gradient",
  solidColor: "#5b2ee6",
  gradTop: "#ffe11a",
  gradBottom: "#5b2ee6",
  opacity: 0.02,
  blurPx: 28,
  bars: 16,
  heightPct: 0.87,
  speed: 1,
  textureOpacity: 0.35,
};

export function readLed20Settings(): Led20Settings {
  if (typeof window === "undefined") return DEFAULT_LED20_SETTINGS;
  try {
    const raw = window.localStorage.getItem(LED20_STORAGE_KEY);
    if (!raw) return DEFAULT_LED20_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Led20Settings>;
    return { ...DEFAULT_LED20_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_LED20_SETTINGS;
  }
}

export function saveLed20Settings(s: Led20Settings) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LED20_STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore storage errors
  }
}

type TextureKey = "glass" | "rack" | "crt" | "scratches";

const TEXTURE_URLS: Record<TextureKey, string> = {
  glass: "/images/preloader/led-glass-diffusion.jpg",
  rack: "/images/preloader/brushed-metal-rack.jpg",
  crt: "/images/preloader/crt-phosphor-bloom.jpg",
  scratches: "/images/preloader/analog-tape-scratches.jpg",
};

const texCache: Partial<Record<TextureKey, HTMLImageElement>> = {};

export function preloadLed20Textures() {
  if (typeof window === "undefined") return;
  (Object.keys(TEXTURE_URLS) as TextureKey[]).forEach((k) => {
    if (!texCache[k]) {
      const img = new Image();
      img.decoding = "async";
      img.src = TEXTURE_URLS[k];
      texCache[k] = img;
    }
  });
}

function getTex(k: TextureKey): HTMLImageElement | null {
  preloadLed20Textures();
  const img = texCache[k];
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

function drawScreenTex(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  w: number,
  h: number,
  alpha: number,
) {
  if (!img || alpha <= 0.002) return;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha *= alpha;
  ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
  ctx.restore();
}

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function barLevel(i: number, count: number, t: number, p: number): number {
  const norm = count > 1 ? i / (count - 1) : 0.5;
  const wave =
    0.38 +
    0.32 * Math.sin(t * 6.4 + i * 0.58) +
    0.22 * Math.cos(t * 9.8 - i * 0.91) +
    0.18 * Math.sin(norm * Math.PI);
  return Math.max(0.14, Math.min(1, wave * (0.45 + p * 0.6)));
}

function makeFill(
  ctx: CanvasRenderingContext2D,
  yTop: number,
  yBottom: number,
  s: Led20Settings,
  overrideTop?: string,
  overrideBottom?: string,
): string | CanvasGradient {
  if (!overrideTop && s.colorMode === "solid") return s.solidColor;
  const g = ctx.createLinearGradient(0, yTop, 0, yBottom);
  if (overrideTop && overrideBottom) {
    g.addColorStop(0, overrideTop);
    g.addColorStop(1, overrideBottom);
    return g;
  }
  if (s.colorMode === "tri-band") {
    g.addColorStop(0, "#ffe11a");
    g.addColorStop(0.45, "#9b7dff");
    g.addColorStop(1, "#5b2ee6");
  } else {
    g.addColorStop(0, s.gradTop);
    g.addColorStop(1, s.gradBottom);
  }
  return g;
}

function drawSegmentedBricks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  t: number,
  s: Led20Settings,
  opts?: {
    overrideBars?: number;
    overrideBlur?: number;
    overrideAlpha?: number;
    overrideTop?: string;
    overrideBottom?: string;
    showSockets?: boolean;
    peakDecay?: boolean;
    sliceScanlines?: boolean;
    centerMask?: "spotlight" | "edge-pocket";
    rgbFringe?: boolean;
    bevelTop?: boolean;
    hissJitter?: boolean;
    floorReflect?: boolean;
  },
) {
  const bars = Math.max(6, Math.min(64, Math.round(opts?.overrideBars ?? s.bars)));
  const maxH = h * Math.max(0.2, Math.min(1, s.heightPct));
  const gap = Math.max(4, Math.round(w * 0.008));
  const barW = (w - gap * (bars - 1)) / bars;
  const maxSegs = 16;
  const segGap = Math.max(4, Math.round(h * 0.008));
  const baseY = opts?.floorReflect ? h * 0.86 : h;
  const usableH = opts?.floorReflect ? maxH * 0.84 : maxH;
  const segH = (usableH - segGap * (maxSegs - 1)) / maxSegs;
  const blur = opts?.overrideBlur ?? s.blurPx;
  const baseAlpha = opts?.overrideAlpha ?? s.opacity;

  ctx.save();
  if (blur > 0.2) {
    ctx.filter = `blur(${blur}px)`;
  }

  const fill = makeFill(ctx, baseY - usableH, baseY, s, opts?.overrideTop, opts?.overrideBottom);

  for (let i = 0; i < bars; i++) {
    const norm = bars > 1 ? i / (bars - 1) : 0.5;
    const distFromCenter = Math.abs(norm - 0.5) * 2;
    let colWeight = 1;
    if (opts?.centerMask === "spotlight") {
      colWeight = Math.max(0.08, 1 - distFromCenter * 0.92);
    } else if (opts?.centerMask === "edge-pocket") {
      colWeight = 0.14 + distFromCenter * 0.86;
    }

    const lvl = barLevel(i, bars, t, p);
    const segs = Math.max(2, Math.round(lvl * maxSegs));
    const decaySegs = opts?.peakDecay
      ? Math.max(segs, Math.round(barLevel(i, bars, t - 0.35, p) * maxSegs))
      : segs;
    const x = i * (barW + gap);

    for (let k = 0; k < maxSegs; k++) {
      const y = baseY - (k + 1) * segH - k * segGap;
      const isLit = k < segs;
      const isDecay = !isLit && k < decaySegs;

      if (!isLit && !isDecay) {
        if (opts?.showSockets) {
          ctx.globalAlpha = baseAlpha * 0.38 * colWeight;
          ctx.fillStyle = "#16121f";
          ctx.fillRect(x, y, barW, segH);
        }
        continue;
      }

      let jitter = 1;
      if (opts?.hissJitter) {
        jitter = 0.65 + 0.55 * hash(Math.floor(t * 14) * 37 + i * 13 + k);
      }

      const brickAlpha = baseAlpha * colWeight * jitter * (isDecay ? 0.35 : 1);

      if (opts?.rgbFringe) {
        ctx.globalAlpha = brickAlpha * 0.65;
        ctx.fillStyle = "#5b2ee6";
        ctx.fillRect(x - 4, y, barW, segH);
        ctx.fillStyle = "#ffe11a";
        ctx.fillRect(x + 4, y, barW, segH);
      }

      ctx.globalAlpha = brickAlpha;
      ctx.fillStyle = fill;

      if (opts?.sliceScanlines) {
        const sliverH = Math.max(1.5, segH * 0.24);
        ctx.fillRect(x, y, barW, sliverH);
        ctx.fillRect(x, y + segH * 0.38, barW, sliverH);
        ctx.fillRect(x, y + segH * 0.76, barW, sliverH);
      } else {
        ctx.fillRect(x, y, barW, segH);
      }

      if (opts?.bevelTop && isLit) {
        ctx.globalAlpha = brickAlpha * 1.4;
        ctx.fillStyle = "#f6f3fc";
        ctx.fillRect(x, y, barW, Math.max(1.5, segH * 0.14));
      }
    }

    // Optional glossy black desk reflection below baseY
    if (opts?.floorReflect) {
      const reflSegs = Math.min(4, segs);
      for (let r = 0; r < reflSegs; r++) {
        const ry = baseY + 6 + r * (segH + segGap);
        ctx.globalAlpha = baseAlpha * 0.38 * (1 - r / reflSegs);
        ctx.fillStyle = fill;
        ctx.fillRect(x, ry, barW, segH * 0.85);
      }
    }
  }

  ctx.filter = "none";
  ctx.restore();
}

export function renderLed20Style(
  styleId: Led20StyleId,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  tRaw: number,
  s: Led20Settings = DEFAULT_LED20_SETTINGS,
) {
  const t = tRaw * Math.max(0.1, s.speed);

  switch (styleId) {
    case "frosted-acrylic-diffuser":
      drawSegmentedBricks(ctx, w, h, p, t, s);
      drawScreenTex(ctx, getTex("glass"), w, h, s.textureOpacity);
      break;

    case "anodized-rack-faceplate":
      drawScreenTex(ctx, getTex("rack"), w, h, s.textureOpacity);
      drawSegmentedBricks(ctx, w, h, p, t, s, { showSockets: true });
      break;

    case "crt-phosphor-halation":
      drawSegmentedBricks(ctx, w, h, p, t, s, { sliceScanlines: true });
      drawScreenTex(ctx, getTex("crt"), w, h, s.textureOpacity);
      break;

    case "scratched-16mm-emulsion":
      drawSegmentedBricks(ctx, w, h, p, t, s, { hissJitter: true });
      drawScreenTex(
        ctx,
        getTex("scratches"),
        w,
        h,
        s.textureOpacity * (0.75 + 0.25 * Math.sin(t * 16)),
      );
      break;

    case "noir-monochrome-silver":
      drawSegmentedBricks(ctx, w, h, p, t, s, {
        overrideTop: "#f6f3fc",
        overrideBottom: "#2a2538",
      });
      break;

    case "midnight-violet-haze":
      drawSegmentedBricks(ctx, w, h, p, t, s, {
        overrideTop: "#9b7dff",
        overrideBottom: "#240a66",
      });
      break;

    case "amber-tube-warmth":
      drawSegmentedBricks(ctx, w, h, p, t, s, {
        overrideTop: "#ffe11a",
        overrideBottom: "#3a2204",
      });
      break;

    case "dual-blur-halation":
      drawSegmentedBricks(ctx, w, h, p, t, s, {
        overrideBlur: Math.max(24, s.blurPx * 2.2),
        overrideAlpha: s.opacity * 1.15,
      });
      drawSegmentedBricks(ctx, w, h, p, t, s, {
        overrideBlur: Math.max(1, s.blurPx * 0.2),
        overrideAlpha: s.opacity * 0.65,
      });
      break;

    case "recessed-dark-sockets":
      drawSegmentedBricks(ctx, w, h, p, t, s, { showSockets: true });
      break;

    case "vfd-peak-decay":
      drawSegmentedBricks(ctx, w, h, p, t, s, { peakDecay: true });
      break;

    case "sliced-scanline-bricks":
      drawSegmentedBricks(ctx, w, h, p, t, s, { sliceScanlines: true });
      break;

    case "center-spotlight-falloff":
      drawSegmentedBricks(ctx, w, h, p, t, s, { centerMask: "spotlight" });
      break;

    case "edge-framed-vignette":
      drawSegmentedBricks(ctx, w, h, p, t, s, { centerMask: "edge-pocket" });
      break;

    case "chromatic-rgb-fringe":
      drawSegmentedBricks(ctx, w, h, p, t, s, { rgbFringe: true });
      break;

    case "backlit-cassette-aura": {
      const bass = barLevel(3, 16, t, p);
      ctx.save();
      const auraR = Math.min(w, h) * (0.34 + bass * 0.22);
      const aura = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.48, auraR);
      aura.addColorStop(0, s.gradTop);
      aura.addColorStop(0.5, s.gradBottom);
      aura.addColorStop(1, "rgba(11, 9, 18, 0)");
      ctx.globalAlpha = s.opacity * (0.8 + bass * 0.6);
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      drawSegmentedBricks(ctx, w, h, p, t, s);
      break;
    }

    case "micro-bevel-glass-tiles":
      drawSegmentedBricks(ctx, w, h, p, t, s, { bevelTop: true });
      break;

    case "analog-hiss-flicker":
      drawSegmentedBricks(ctx, w, h, p, t, s, { hissJitter: true });
      break;

    case "glossy-floor-reflection":
      drawSegmentedBricks(ctx, w, h, p, t, s, { floorReflect: true });
      break;

    case "cinematic-monolith-bars":
      drawSegmentedBricks(ctx, w, h, p, t, s, { overrideBars: 8 });
      break;

    case "studio-master-vfd-mashup":
      drawSegmentedBricks(ctx, w, h, p, t, s, {
        showSockets: true,
        peakDecay: true,
        sliceScanlines: true,
      });
      drawScreenTex(ctx, getTex("glass"), w, h, s.textureOpacity * 0.75);
      drawScreenTex(ctx, getTex("crt"), w, h, s.textureOpacity * 0.65);
      break;
  }
}

