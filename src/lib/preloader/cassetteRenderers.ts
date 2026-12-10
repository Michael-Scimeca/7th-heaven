/* ── 6-Era Cassette Sequence + Twin Spinning Reel Wheels ── */
const CASSETTE_ERA_SRCS = [
  "/images/cassette/cassette-era-6-2020s-teal.webp",
  "/images/cassette/cassette-era-5-2010s-smoke.webp",
  "/images/cassette/cassette-era-4-2000s-chrome.webp",
  "/images/cassette/cassette-era-3-90s-wave.webp",
  "/images/cassette/cassette-era-2-80s-neon.webp",
  "/images/cassette/cassette-era-1-80s-grid.webp",
] as const;

interface CassetteEraPack {
  eras: HTMLImageElement[];
  left: HTMLImageElement;
  right: HTMLImageElement;
}

let cassettePack: CassetteEraPack | null = null;

function getCassettePack(): CassetteEraPack | null {
  if (typeof window === "undefined") return null;
  if (!cassettePack) {
    const make = (src: string) => {
      const im = new Image();
      im.decoding = "async";
      im.src = src;
      return im;
    };
    cassettePack = {
      eras: CASSETTE_ERA_SRCS.map(make),
      left: make("/images/cassette/reel-left.webp"),
      right: make("/images/cassette/reel-right.webp"),
    };
  }
  return cassettePack;
}

/** Exact measured reel hole centers & diameters on the 1024x680 era cassettes */
const CASSETTE_REELS = [
  { key: "left" as const, cx: 309.5 / 1024, cy: 299.5 / 680, size: 116 / 1024 },
  { key: "right" as const, cx: 720.0 / 1024, cy: 315.0 / 680, size: 116 / 1024 },
];

/**
 * Draws the era cassette tape centered in place (cycling through all 6 era tapes
 * from 1985 -> 2026 as `eraProgress` advances 0 -> 1) with spinning reel wheels.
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
  eraProgress = 0,
  swapSpeed = 1,
  swapCrossfade = 0,
  swapStart = 0,
) {
  ctx.save();
  ctx.globalAlpha *= Math.max(0, Math.min(1, alpha));
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  if (blurPx > 0.2) {
    ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
  }

  // Soft ambient shadow beneath cassette
  ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;

  const pack = getCassettePack();
  if (pack) {
    const count = pack.eras.length;
    const clampedEra = Math.max(0, Math.min(1, eraProgress));
    const startAt = Math.max(0, Math.min(0.85, swapStart));
    const swapNorm =
      clampedEra <= startAt
        ? 0
        : Math.max(0, Math.min(1, (clampedEra - startAt) / Math.max(0.05, 0.96 - startAt)));
    const speed = Math.max(0.2, Math.min(8, swapSpeed));
    const rawPos = swapNorm * count * speed;

    // Hold on tape #1 before swapStart, then cycle and land cleanly on the final 2026 teal tape
    const desiredIdx =
      clampedEra <= startAt
        ? 0
        : clampedEra >= 0.96
          ? count - 1
          : Math.floor(rawPos) % count;
    const nextIdx =
      clampedEra <= startAt
        ? 0
        : clampedEra >= 0.96
          ? count - 1
          : (desiredIdx + 1) % count;
    const frac = rawPos - Math.floor(rawPos);
    const blendAlpha =
      swapCrossfade > 0.01 && desiredIdx !== nextIdx
        ? Math.max(0, Math.min(1, (frac - (1 - swapCrossfade)) / Math.max(0.01, swapCrossfade)))
        : 0;

    // Pick desired era image, falling back to any already-loaded era image if still decoding
    let activeImg: HTMLImageElement | null = pack.eras[desiredIdx];
    if (!activeImg || !activeImg.complete || activeImg.naturalWidth <= 0) {
      activeImg =
        pack.eras.find((im) => im.complete && im.naturalWidth > 0) ?? null;
    }
    const nextImg = pack.eras[nextIdx];

    if (activeImg) {
      const x0 = -drawW / 2;
      const y0 = -drawH / 2;

      ctx.drawImage(activeImg, x0, y0, drawW, drawH);
      ctx.shadowColor = "transparent";

      if (blendAlpha > 0.01 && nextImg && nextImg.complete && nextImg.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha *= blendAlpha;
        ctx.drawImage(nextImg, x0, y0, drawW, drawH);
        ctx.restore();
      }

      // Draw spinning reel wheels cleanly inside both circular hub holes
      for (const reel of CASSETTE_REELS) {
        const reelImg = pack[reel.key];
        const diameter = reel.size * drawW;
        const rx = x0 + reel.cx * drawW;
        const ry = y0 + reel.cy * drawH;

        ctx.save();
        ctx.beginPath();
        ctx.arc(rx, ry, diameter * 0.52, 0, Math.PI * 2);
        ctx.clip();

        ctx.translate(rx, ry);
        ctx.rotate(spinAngle);

        if (reelImg && reelImg.complete && reelImg.naturalWidth > 0) {
          const spriteSize = diameter * 1.06;
          ctx.drawImage(
            reelImg,
            -spriteSize / 2,
            -spriteSize / 2,
            spriteSize,
            spriteSize,
          );
        } else {
          // Crisp fallback 6-tooth cassette hub while wheel image decodes
          ctx.strokeStyle = "rgba(246, 243, 252, 0.75)";
          ctx.lineWidth = Math.max(2, diameter * 0.08);
          ctx.beginPath();
          ctx.arc(0, 0, diameter * 0.36, 0, Math.PI * 2);
          ctx.stroke();
          for (let tooth = 0; tooth < 6; tooth++) {
            const a = (tooth * Math.PI) / 3;
            ctx.fillStyle = "rgba(246, 243, 252, 0.85)";
            ctx.save();
            ctx.rotate(a);
            ctx.fillRect(
              -diameter * 0.05,
              -diameter * 0.34,
              diameter * 0.1,
              diameter * 0.14,
            );
            ctx.restore();
          }
        }
        ctx.restore();
      }

      ctx.filter = "none";
      ctx.restore();
      return;
    }
  }

  if (img && img.naturalWidth > 0) {
    const sw = img.naturalWidth * 0.48;
    const sh = img.naturalHeight * 0.96;
    const sx = (img.naturalWidth - sw) * 0.5;
    const sy = (img.naturalHeight - sh) * 0.5;

    ctx.beginPath();
    ctx.roundRect(-drawW / 2, -drawH / 2, drawW, drawH, 12);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH);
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
  ctx.restore();
}
