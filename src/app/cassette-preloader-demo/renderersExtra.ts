import {
  drawCassetteSprite,
  drawCounterHud,
  drawKaishouBackdropWordmark,
  drawPreloaderGround,
  easeInOutCubic,
  easeOutQuart,
  type PreloaderFrameCtx,
} from "./renderers";

/* ============================================================================
   06. KAISHOU BRUSH-STROKE WIPE
   ============================================================================ */
export function renderBrushStrokeWipe({ ctx, w, h, t, progress, exit, img }: PreloaderFrameCtx) {
  const exitEase = easeInOutCubic(exit);
  const alpha = 1 - exitEase;
  drawPreloaderGround(ctx, w, h, alpha);

  // Left-to-right brush reveal mask for the giant Kaishou wordmark
  const wipe = easeOutQuart(t / 1.35);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w * wipe, h);
  ctx.clip();
  drawKaishouBackdropWordmark(ctx, w, h, alpha * 1.15, t);
  ctx.restore();

  // Leading gold-violet brush edge streak
  if (wipe < 0.99) {
    const edgeX = w * wipe;
    const edgeGrad = ctx.createLinearGradient(edgeX - 40, 0, edgeX + 12, 0);
    edgeGrad.addColorStop(0, "rgba(91, 46, 230, 0)");
    edgeGrad.addColorStop(0.75, "rgba(155, 125, 255, 0.35)");
    edgeGrad.addColorStop(1, "rgba(255, 225, 26, 0.7)");
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(edgeX - 40, h * 0.2, 52, h * 0.6);
  }

  // Cassette glides smoothly up over the freshly revealed Kaishou ink
  const enter = easeOutQuart(Math.max(0, (t - 0.22) / 1.1));
  const drawW = Math.min(430, w * 0.66);
  const drawH = drawW * 0.62;
  const cy = h * 0.48 + (1 - enter) * (h * 0.34) - exitEase * (h * 0.3);
  drawCassetteSprite(ctx, img, w * 0.5, cy, drawW, drawH, (1 - enter) * -0.09, enter * alpha, 0, t * 2.5);
  drawCounterHud(ctx, w, h, progress, enter * alpha, "INK WIPE // KAISHOU 85");
}

/* ============================================================================
   07. CASSETTE SPOOL ZOOM TUNNEL
   ============================================================================ */
export function renderSpoolTunnel({ ctx, w, h, t, progress, exit, img }: PreloaderFrameCtx) {
  const exitEase = easeInOutCubic(exit);
  const alpha = 1 - exitEase;
  drawPreloaderGround(ctx, w, h, alpha);
  drawKaishouBackdropWordmark(ctx, w, h, easeOutQuart(t / 1.1) * alpha, t);

  // Rotating concentric cassette-hub rings radiating from center
  ctx.save();
  ctx.globalAlpha = alpha * 0.65;
  ctx.translate(w * 0.5, h * 0.48);
  for (let i = 0; i < 6; i++) {
    const phase = ((t * 0.42 + i / 6) % 1);
    const radius = 60 + phase * Math.max(w, h) * 0.48;
    const ringAlpha = (1 - phase) * 0.55;
    ctx.save();
    ctx.rotate((i % 2 === 0 ? 1 : -1) * t * 0.5 + i);
    ctx.strokeStyle =
      i % 3 === 0
        ? `rgba(255, 225, 26, ${ringAlpha.toFixed(2)})`
        : `rgba(155, 125, 255, ${ringAlpha.toFixed(2)})`;
    ctx.lineWidth = i % 3 === 0 ? 1.6 : 1.1;
    ctx.setLineDash([14, 18]);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  const enter = easeOutQuart(t / 1.2);
  const scale = 0.72 + enter * 0.28 + exitEase * 0.24;
  const drawW = Math.min(430, w * 0.66) * scale;
  const drawH = drawW * 0.62;
  drawCassetteSprite(ctx, img, w * 0.5, h * 0.48, drawW, drawH, (1 - enter) * 0.14, enter * alpha, (1 - enter) * 6, t * 3.4);
  drawCounterHud(ctx, w, h, progress, enter * alpha, "SPOOL LOCK // HI-FI");
}

/* ============================================================================
   08. DUAL-REEL OSCILLOSCOPE WAVE
   ============================================================================ */
export function renderOscilloscopeWave({ ctx, w, h, t, progress, exit, img }: PreloaderFrameCtx) {
  const exitEase = easeInOutCubic(exit);
  const alpha = 1 - exitEase;
  drawPreloaderGround(ctx, w, h, alpha);
  drawKaishouBackdropWordmark(ctx, w, h, easeOutQuart(t / 1.0) * alpha, t);

  // Live dual-channel analog oscilloscope waveform
  const midY = h * 0.48;
  const env = (1 - exitEase) * (0.35 + 0.65 * Math.sin(Math.min(1, progress) * Math.PI));
  ctx.save();
  ctx.globalAlpha = alpha * 0.9;
  [
    { color: "#9b7dff", freq: 0.018, speed: 5.5, amp: 38, width: 2.2 },
    { color: "#ffe11a", freq: 0.028, speed: -7.2, amp: 22, width: 1.5 },
  ].forEach((ch) => {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const distCenter = Math.abs(x / w - 0.5) * 2;
      const windowFn = Math.max(0, 1 - distCenter * distCenter);
      const y =
        midY +
        Math.sin(x * ch.freq + t * ch.speed) *
          Math.cos(x * 0.007 - t * 2.1) *
          ch.amp *
          windowFn *
          env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = ch.color;
    ctx.lineWidth = ch.width;
    ctx.stroke();
  });
  ctx.restore();

  const enter = easeOutQuart(t / 1.15);
  const drawW = Math.min(420, w * 0.65);
  const drawH = drawW * 0.62;
  const cy = midY + (1 - enter) * (h * 0.28) - exitEase * (h * 0.28);
  drawCassetteSprite(ctx, img, w * 0.5, cy, drawW, drawH, Math.sin(t * 1.8) * 0.015, enter * alpha, 0, t * 3.0);
  drawCounterHud(ctx, w, h, progress, enter * alpha, "ANALOG SIGNAL // 44.1 kHz");
}

/* ============================================================================
   09. BOOMBOX DOOR EJECT GLIDE
   ============================================================================ */
export function renderBoomboxDoor({ ctx, w, h, t, progress, exit, img }: PreloaderFrameCtx) {
  const exitEase = easeInOutCubic(exit);
  const alpha = 1 - exitEase;
  drawPreloaderGround(ctx, w, h, alpha);
  drawKaishouBackdropWordmark(ctx, w, h, easeOutQuart(t / 1.0) * alpha, t);

  const enter = easeOutQuart(t / 1.15);
  const drawW = Math.min(430, w * 0.66);
  const drawH = drawW * 0.62;
  const trayW = drawW + 46;
  const trayH = drawH + 42;
  const cx = w * 0.5;
  const cy = h * 0.48;

  // Smoked-glass boombox deck door frame with corner brackets
  ctx.save();
  ctx.globalAlpha = alpha * enter;
  ctx.translate(cx, cy + (1 - enter) * 40 + exitEase * 60);
  ctx.fillStyle = "rgba(22, 18, 31, 0.55)";
  ctx.strokeStyle = "rgba(155, 125, 255, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-trayW / 2, -trayH / 2, trayW, trayH, 10);
  ctx.fill();
  ctx.stroke();

  // Gold corner latch ticks
  ctx.strokeStyle = "#ffe11a";
  ctx.lineWidth = 2;
  const bx = trayW / 2 - 14;
  const by = trayH / 2 - 14;
  [
    [-bx, -by, 1, 1],
    [bx, -by, -1, 1],
    [-bx, by, 1, -1],
    [bx, by, -1, -1],
  ].forEach(([x, y, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + sy * 12);
    ctx.lineTo(x, y);
    ctx.lineTo(x + sx * 12, y);
    ctx.stroke();
  });
  ctx.restore();

  // Cassette glides cleanly down into the tray
  const tapeY = cy - (1 - enter) * (h * 0.36) + exitEase * (h * 0.34);
  drawCassetteSprite(ctx, img, cx, tapeY, drawW, drawH, 0, enter * alpha, 0, t * 2.4);
  drawCounterHud(ctx, w, h, progress, enter * alpha, "DECK TRAY // EJECT READY");
}

/* ============================================================================
   10. NEON CHROMATIC ECHO DRIFT
   ============================================================================ */
export function renderChromaticEcho({ ctx, w, h, t, progress, exit, img }: PreloaderFrameCtx) {
  const exitEase = easeInOutCubic(exit);
  const alpha = 1 - exitEase;
  drawPreloaderGround(ctx, w, h, alpha);

  // Three chromatic Kaishou "7th Heaven" echoes gliding horizontally into lock
  const lock = easeOutQuart(t / 1.35);
  const spread = (1 - lock) * (w * 0.18) + exitEase * (w * 0.14);
  const rootStyle = getComputedStyle(document.documentElement);
  const kaishouFamily =
    rootStyle.getPropertyValue("--font-kaishou").trim() || '"Kaishou", cursive, sans-serif';

  const label = "7th Heaven";
  const refSize = 200;
  ctx.save();
  ctx.font = `400 ${refSize}px ${kaishouFamily}`;
  const measured = ctx.measureText(label).width || refSize * 5.2;
  const fontSize = Math.min(h * 0.78, ((w * 0.94) / measured) * refSize);
  ctx.font = `400 ${fontSize}px ${kaishouFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.globalAlpha = alpha;

  const layers = [
    { dx: -spread, color: "rgba(91, 46, 230, 0.34)", blur: 6 },
    { dx: spread, color: "rgba(255, 225, 26, 0.24)", blur: 6 },
    { dx: 0, color: "rgba(155, 125, 255, 0.26)", blur: 2 },
  ];
  layers.forEach((l) => {
    ctx.save();
    ctx.filter = `blur(${l.blur}px)`;
    ctx.fillStyle = l.color;
    ctx.fillText(label, w * 0.5 + l.dx, h * 0.5);
    ctx.restore();
  });
  ctx.restore();

  // Cassette glides smoothly in from left with subtle tilt lock
  const enter = easeOutQuart(t / 1.15);
  const drawW = Math.min(430, w * 0.66);
  const drawH = drawW * 0.62;
  const cx = w * 0.5 - (1 - enter) * (w * 0.32) + exitEase * (w * 0.36);
  drawCassetteSprite(ctx, img, cx, h * 0.48, drawW, drawH, (1 - enter) * -0.1, enter * alpha, 0, t * 2.9);
  drawCounterHud(ctx, w, h, progress, enter * alpha, "STEREO ECHO // LOCKED");
}

