export type SoundbarStyleId =
  | "segmented-led"
  | "solid-pillars"
  | "mirrored-horizon"
  | "peak-hold-caps"
  | "twin-side-walls"
  | "top-bottom-curtain"
  | "slanted-kaishou"
  | "hollow-outlines"
  | "dot-matrix-led"
  | "hairline-needles"
  | "mountain-histogram"
  | "radial-sunburst"
  | "dual-reel-rings"
  | "diagonal-chevrons"
  | "pyramid-spires"
  | "horizontal-rack-vu"
  | "staggered-bricks"
  | "ghost-echo-bars"
  | "perspective-floor"
  | "ribbon-capped-columns";

export interface SoundbarStyleMeta {
  id: SoundbarStyleId;
  index: string;
  title: string;
  tagline: string;
}

export const SOUNDBAR_STYLES: SoundbarStyleMeta[] = [
  { id: "segmented-led", index: "01", title: "Classic Segmented LED", tagline: "Chunky 80s stacked LED blocks rising full-bleed from the bottom" },
  { id: "solid-pillars", index: "02", title: "Smooth Neon Pillars", tagline: "Continuous vertical gradient columns with dreamy studio bloom" },
  { id: "mirrored-horizon", index: "03", title: "Mirrored Center Horizon", tagline: "Symmetrical soundbars expanding up & down from the cassette midline" },
  { id: "peak-hold-caps", index: "04", title: "Floating Peak-Hold Caps", tagline: "Soft vertical columns with slow-falling gold peak indicators" },
  { id: "twin-side-walls", index: "05", title: "Twin Side-Wall Bars", tagline: "Horizontal soundbars pulsing inward from the left & right edges" },
  { id: "top-bottom-curtain", index: "06", title: "Top & Bottom Curtain", tagline: "Opposing equalizers hanging from top and rising from bottom" },
  { id: "slanted-kaishou", index: "07", title: "Slanted Kaishou (+20°)", tagline: "Soundbars sheared to match Kaishou's italic brush slant" },
  { id: "hollow-outlines", index: "08", title: "Hollow Wireframe Bars", tagline: "Crisp glowing hollow vertical frames instead of solid fills" },
  { id: "dot-matrix-led", index: "09", title: "Dot-Matrix Console LEDs", tagline: "Circular 80s studio mixing-board LED dots stacked in columns" },
  { id: "hairline-needles", index: "10", title: "Laser Hairline Needles", tagline: "High-density razor-thin vertical needles with bright gold tips" },
  { id: "mountain-histogram", index: "11", title: "Analog Wave Silhouette", tagline: "Continuous filled audio spectrum mountain across the viewport" },
  { id: "radial-sunburst", index: "12", title: "Radial 360° Sunburst", tagline: "Soundbars radiating outward in a full ring behind the cassette" },
  { id: "dual-reel-rings", index: "13", title: "Dual-Reel Circular EQ", tagline: "Twin circular equalizer rings pulsing around both spinning reels" },
  { id: "diagonal-chevrons", index: "14", title: "80s Chevron Stack", tagline: "V-shaped synthwave chevron slices climbing each column" },
  { id: "pyramid-spires", index: "15", title: "Tapered Pyramid Spires", tagline: "Sharp triangular equalizer spires peaking toward the top" },
  { id: "horizontal-rack-vu", index: "16", title: "Wide Rack VU Strips", tagline: "Full-width horizontal stereo meter strips stacked vertically" },
  { id: "staggered-bricks", index: "17", title: "Staggered Brick Wall", tagline: "Offset masonry-pattern glowing LED tiles climbing upward" },
  { id: "ghost-echo-bars", index: "18", title: "Dual-Layer Ghost Echo", tagline: "Foreground bars paired with slower, wider background echo bars" },
  { id: "perspective-floor", index: "19", title: "Outrun Perspective Bars", tagline: "3D-angled bars radiating from the horizon line toward the viewer" },
  { id: "ribbon-capped-columns", index: "20", title: "Ribbon-Capped Columns", tagline: "Vertical bars linked across their peaks by a glowing gold curve" },
];

export type SoundbarColorMode = "gradient" | "solid" | "tri-band";

export interface SoundbarSettings {
  colorMode: SoundbarColorMode;
  solidColor: string;
  gradTop: string;
  gradBottom: string;
  opacity: number;
  blurPx: number;
  bars: number;
  heightPct: number;
  speed: number;
}

export const SOUNDBAR_STORAGE_KEY = "7h_preloader_soundbar_v1";

export const DEFAULT_SOUNDBAR_SETTINGS: SoundbarSettings = {
  colorMode: "gradient",
  solidColor: "#5b2ee6",
  gradTop: "#ffe11a",
  gradBottom: "#5b2ee6",
  opacity: 0.07,
  blurPx: 12,
  bars: 16,
  heightPct: 0.87,
  speed: 1,
};

export function readSoundbarSettings(): SoundbarSettings {
  if (typeof window === "undefined") return DEFAULT_SOUNDBAR_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SOUNDBAR_STORAGE_KEY);
    if (!raw) return DEFAULT_SOUNDBAR_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SoundbarSettings>;
    return { ...DEFAULT_SOUNDBAR_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SOUNDBAR_SETTINGS;
  }
}

export function saveSoundbarSettings(s: SoundbarSettings) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUNDBAR_STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore storage errors
  }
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

function makeVerticalFill(
  ctx: CanvasRenderingContext2D,
  yTop: number,
  yBottom: number,
  s: SoundbarSettings,
): string | CanvasGradient {
  if (s.colorMode === "solid") return s.solidColor;
  const g = ctx.createLinearGradient(0, yTop, 0, yBottom);
  if (s.colorMode === "tri-band") {
    g.addColorStop(0, "#ffe11a");
    g.addColorStop(0.42, "#9b7dff");
    g.addColorStop(1, "#5b2ee6");
  } else {
    g.addColorStop(0, s.gradTop);
    g.addColorStop(1, s.gradBottom);
  }
  return g;
}

export function renderSoundbarStyle(
  styleId: SoundbarStyleId,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  tRaw: number,
  s: SoundbarSettings = DEFAULT_SOUNDBAR_SETTINGS,
) {
  const t = tRaw * Math.max(0.1, s.speed);
  const bars = Math.max(6, Math.min(64, Math.round(s.bars)));
  const maxH = h * Math.max(0.2, Math.min(1, s.heightPct));
  const gap = Math.max(4, Math.round(w * 0.008));
  const barW = (w - gap * (bars - 1)) / bars;

  ctx.save();
  ctx.globalAlpha *= Math.max(0, Math.min(1, s.opacity));
  if (s.blurPx > 0.2) {
    ctx.filter = `blur(${s.blurPx}px)`;
  }

  const fill = makeVerticalFill(ctx, h - maxH, h, s);
  ctx.fillStyle = fill;
  ctx.strokeStyle = fill;

  switch (styleId) {
    case "segmented-led": {
      const maxSegs = 16;
      const segGap = Math.max(4, Math.round(h * 0.008));
      const segH = (maxH - segGap * (maxSegs - 1)) / maxSegs;
      for (let i = 0; i < bars; i++) {
        const segs = Math.max(2, Math.round(barLevel(i, bars, t, p) * maxSegs));
        const x = i * (barW + gap);
        for (let k = 0; k < segs; k++) {
          const y = h - (k + 1) * segH - k * segGap;
          if (s.colorMode === "tri-band") {
            ctx.fillStyle =
              k >= maxSegs - 4 ? "#ffe11a" : k >= Math.floor(maxSegs * 0.5) ? "#9b7dff" : "#5b2ee6";
          }
          ctx.fillRect(x, y, barW, segH);
        }
      }
      break;
    }

    case "solid-pillars": {
      for (let i = 0; i < bars; i++) {
        const bh = barLevel(i, bars, t, p) * maxH;
        ctx.fillRect(i * (barW + gap), h - bh, barW, bh);
      }
      break;
    }

    case "mirrored-horizon": {
      const midY = h * 0.48;
      const halfMax = maxH * 0.5;
      ctx.fillStyle = makeVerticalFill(ctx, midY - halfMax, midY + halfMax, s);
      for (let i = 0; i < bars; i++) {
        const bh = barLevel(i, bars, t, p) * halfMax;
        ctx.fillRect(i * (barW + gap), midY - bh, barW, bh * 2);
      }
      break;
    }

    case "peak-hold-caps": {
      for (let i = 0; i < bars; i++) {
        const lvl = barLevel(i, bars, t, p);
        const peakLvl = Math.min(1, Math.max(lvl, barLevel(i, bars, t - 0.28, p) + 0.08));
        const x = i * (barW + gap);
        const bh = lvl * maxH;
        ctx.fillStyle = fill;
        ctx.fillRect(x, h - bh, barW, bh);
        ctx.fillStyle = s.colorMode === "solid" ? s.solidColor : s.gradTop;
        ctx.fillRect(x, h - peakLvl * maxH - 8, barW, 6);
      }
      break;
    }

    case "twin-side-walls": {
      const rows = Math.max(6, Math.round(bars * 0.75));
      const rowGap = Math.max(4, Math.round(h * 0.01));
      const rowH = (h - rowGap * (rows - 1)) / rows;
      const maxReach = w * 0.48 * Math.max(0.25, s.heightPct);
      const gradL = ctx.createLinearGradient(0, 0, maxReach, 0);
      gradL.addColorStop(0, s.colorMode === "solid" ? s.solidColor : s.gradBottom);
      gradL.addColorStop(1, s.colorMode === "solid" ? s.solidColor : s.gradTop);
      const gradR = ctx.createLinearGradient(w, 0, w - maxReach, 0);
      gradR.addColorStop(0, s.colorMode === "solid" ? s.solidColor : s.gradBottom);
      gradR.addColorStop(1, s.colorMode === "solid" ? s.solidColor : s.gradTop);

      for (let r = 0; r < rows; r++) {
        const reach = barLevel(r, rows, t, p) * maxReach;
        const y = r * (rowH + rowGap);
        ctx.fillStyle = gradL;
        ctx.fillRect(0, y, reach, rowH);
        ctx.fillStyle = gradR;
        ctx.fillRect(w - reach, y, reach, rowH);
      }
      break;
    }

    case "top-bottom-curtain": {
      const halfMax = maxH * 0.52;
      const botFill = makeVerticalFill(ctx, h - halfMax, h, s);
      const topFill = makeVerticalFill(ctx, halfMax, 0, s);
      for (let i = 0; i < bars; i++) {
        const bh = barLevel(i, bars, t, p) * halfMax;
        const x = i * (barW + gap);
        ctx.fillStyle = botFill;
        ctx.fillRect(x, h - bh, barW, bh);
        ctx.fillStyle = topFill;
        ctx.fillRect(x, 0, barW, bh * 0.82);
      }
      break;
    }

    case "slanted-kaishou": {
      ctx.translate(w * 0.12, 0);
      ctx.transform(1, 0, -0.35, 1, 0, 0);
      const wideW = w * 1.35;
      const sBarW = (wideW - gap * (bars - 1)) / bars;
      for (let i = 0; i < bars; i++) {
        const bh = barLevel(i, bars, t, p) * maxH;
        ctx.fillRect(-w * 0.1 + i * (sBarW + gap), h - bh, sBarW, bh);
      }
      break;
    }

    case "hollow-outlines": {
      ctx.lineWidth = Math.max(2, Math.min(5, barW * 0.1));
      for (let i = 0; i < bars; i++) {
        const bh = barLevel(i, bars, t, p) * maxH;
        ctx.strokeRect(i * (barW + gap) + 1, h - bh + 1, Math.max(2, barW - 2), bh);
      }
      break;
    }

    case "dot-matrix-led": {
      const maxDots = 14;
      const r = Math.max(4, Math.min(barW * 0.42, (maxH / maxDots) * 0.38));
      const stepY = maxH / maxDots;
      for (let i = 0; i < bars; i++) {
        const dots = Math.max(2, Math.round(barLevel(i, bars, t, p) * maxDots));
        const cx = i * (barW + gap) + barW * 0.5;
        for (let d = 0; d < dots; d++) {
          const cy = h - (d + 0.5) * stepY;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case "hairline-needles": {
      const needleCount = Math.max(24, bars * 3);
      const stepX = w / needleCount;
      ctx.lineWidth = 2;
      for (let i = 0; i < needleCount; i++) {
        const bh = barLevel(i, needleCount, t, p) * maxH;
        const x = (i + 0.5) * stepX;
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.lineTo(x, h - bh);
        ctx.stroke();
        ctx.fillStyle = s.colorMode === "solid" ? s.solidColor : s.gradTop;
        ctx.fillRect(x - 2, h - bh - 4, 4, 4);
      }
      break;
    }

    case "mountain-histogram": {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < bars; i++) {
        const x = (i / (bars - 1)) * w;
        const y = h - barLevel(i, bars, t, p) * maxH;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "radial-sunburst": {
      const cx = w * 0.5;
      const cy = h * 0.48;
      const innerR = Math.min(w, h) * 0.18;
      const maxLen = Math.min(w, h) * 0.46 * s.heightPct;
      const rays = Math.max(16, bars * 2);
      ctx.lineWidth = Math.max(4, (Math.PI * 2 * innerR) / rays - 4);
      for (let i = 0; i < rays; i++) {
        const ang = (i / rays) * Math.PI * 2 + t * 0.15;
        const len = barLevel(i, rays, t, p) * maxLen;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
        ctx.lineTo(cx + Math.cos(ang) * (innerR + len), cy + Math.sin(ang) * (innerR + len));
        ctx.stroke();
      }
      break;
    }

    case "dual-reel-rings": {
      const centers = [w * 0.34, w * 0.66];
      const cy = h * 0.48;
      const innerR = Math.min(w, h) * 0.08;
      const maxLen = Math.min(w, h) * 0.3 * s.heightPct;
      const rays = Math.max(16, bars * 2);
      ctx.lineWidth = 5;
      centers.forEach((cx, side) => {
        for (let i = 0; i < rays; i++) {
          const ang = (i / rays) * Math.PI * 2 + (side === 0 ? t * 0.4 : -t * 0.4);
          const len = barLevel(i + side * 7, rays, t, p) * maxLen;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
          ctx.lineTo(cx + Math.cos(ang) * (innerR + len), cy + Math.sin(ang) * (innerR + len));
          ctx.stroke();
        }
      });
      break;
    }

    case "diagonal-chevrons": {
      const maxSegs = 14;
      const segStep = maxH / maxSegs;
      ctx.lineWidth = Math.max(4, segStep * 0.45);
      for (let i = 0; i < bars; i++) {
        const segs = Math.max(2, Math.round(barLevel(i, bars, t, p) * maxSegs));
        const x = i * (barW + gap);
        for (let k = 0; k < segs; k++) {
          const y = h - k * segStep;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + barW * 0.5, y - segStep * 0.65);
          ctx.lineTo(x + barW, y);
          ctx.stroke();
        }
      }
      break;
    }

    case "pyramid-spires": {
      for (let i = 0; i < bars; i++) {
        const bh = barLevel(i, bars, t, p) * maxH;
        const x = i * (barW + gap);
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.lineTo(x + barW * 0.5, h - bh);
        ctx.lineTo(x + barW, h);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case "horizontal-rack-vu": {
      const rows = Math.max(6, Math.round(bars * 0.8));
      const rowGap = Math.max(6, Math.round(h * 0.015));
      const rowH = (maxH - rowGap * (rows - 1)) / rows;
      const topY = (h - maxH) * 0.5;
      const hGrad = ctx.createLinearGradient(0, 0, w, 0);
      hGrad.addColorStop(0, s.colorMode === "solid" ? s.solidColor : s.gradBottom);
      hGrad.addColorStop(0.5, s.colorMode === "solid" ? s.solidColor : s.gradTop);
      hGrad.addColorStop(1, s.colorMode === "solid" ? s.solidColor : s.gradBottom);
      ctx.fillStyle = hGrad;
      for (let r = 0; r < rows; r++) {
        const bw = barLevel(r, rows, t, p) * w;
        ctx.fillRect((w - bw) * 0.5, topY + r * (rowH + rowGap), bw, rowH);
      }
      break;
    }

    case "staggered-bricks": {
      const maxSegs = 16;
      const segGap = Math.max(4, Math.round(h * 0.008));
      const segH = (maxH - segGap * (maxSegs - 1)) / maxSegs;
      for (let i = 0; i < bars; i++) {
        const segs = Math.max(2, Math.round(barLevel(i, bars, t, p) * maxSegs));
        const baseX = i * (barW + gap);
        for (let k = 0; k < segs; k++) {
          const stagger = k % 2 === 1 ? barW * 0.35 : 0;
          const y = h - (k + 1) * segH - k * segGap;
          ctx.fillRect(baseX + stagger, y, barW, segH);
        }
      }
      break;
    }

    case "ghost-echo-bars": {
      // Back ghost echo layer (slower + wider)
      ctx.save();
      ctx.globalAlpha *= 0.45;
      for (let i = 0; i < bars; i++) {
        const bh = barLevel(i, bars, t * 0.55 - 0.4, p) * maxH;
        ctx.fillRect(i * (barW + gap) - gap * 0.5, h - bh, barW + gap, bh);
      }
      ctx.restore();
      // Sharp front bars
      for (let i = 0; i < bars; i++) {
        const bh = barLevel(i, bars, t, p) * maxH * 0.85;
        ctx.fillRect(i * (barW + gap), h - bh, barW, bh);
      }
      break;
    }

    case "perspective-floor": {
      const cx = w * 0.5;
      const horizonY = h * 0.35;
      for (let i = 0; i < bars; i++) {
        const norm = i / (bars - 1) - 0.5;
        const lvl = barLevel(i, bars, t, p);
        const x0 = cx + norm * w * 0.35;
        const x1 = cx + norm * w * 1.45;
        const yEnd = horizonY + (h - horizonY) * (0.25 + lvl * 0.75);
        ctx.lineWidth = Math.max(4, barW * 0.65);
        ctx.beginPath();
        ctx.moveTo(x0, horizonY);
        ctx.lineTo(x1, yEnd);
        ctx.stroke();
      }
      break;
    }

    case "ribbon-capped-columns": {
      const pts: [number, number][] = [];
      for (let i = 0; i < bars; i++) {
        const bh = barLevel(i, bars, t, p) * maxH;
        const x = i * (barW + gap);
        ctx.fillRect(x, h - bh, barW, bh);
        pts.push([x + barW * 0.5, h - bh]);
      }
      if (pts.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          const prev = pts[i - 1];
          const curr = pts[i];
          const mx = (prev[0] + curr[0]) * 0.5;
          const my = (prev[1] + curr[1]) * 0.5;
          ctx.quadraticCurveTo(prev[0], prev[1], mx, my);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last[0], last[1]);
        ctx.strokeStyle = s.colorMode === "solid" ? s.solidColor : s.gradTop;
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      break;
    }
  }

  ctx.filter = "none";
  ctx.restore();
}

