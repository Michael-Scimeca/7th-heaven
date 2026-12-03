import { LAKE_MICHIGAN_SHORE, type CanvasRenderContext, type CanvasShowPin } from "./types";

function drawDarkVioletBase(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#1d0733");
  bg.addColorStop(0.6, "#0d0319");
  bg.addColorStop(1, "#040108");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
}

function drawSimplePin(
  ctx: CanvasRenderingContext2D,
  pin: CanvasShowPin,
  x: number,
  y: number,
  isHighlighted: boolean,
) {
  const r = pin.isNext ? 9.5 : isHighlighted ? 8 : 5.5;
  ctx.fillStyle = pin.color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffffdd";
  ctx.lineWidth = pin.isNext ? 2 : 1.1;
  ctx.stroke();

  ctx.fillStyle = "#0a0414";
  ctx.font = `700 ${pin.isNext ? 9 : 7.5}px Inter, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(pin.initial, x, y + 0.5);
}

/* ============================================================================
   06. KINETIC TOUR ROUTE ARCS (FLIGHT PATHS)
   ============================================================================ */
export function drawRouteArcs({ ctx, w, h, t, pins, hoveredId, selectedId }: CanvasRenderContext) {
  drawDarkVioletBase(ctx, w, h);

  // Subtle shoreline contour
  ctx.beginPath();
  LAKE_MICHIGAN_SHORE.forEach(([nx, ny], i) => {
    if (i === 0) ctx.moveTo(nx * w, ny * h);
    else ctx.lineTo(nx * w, ny * h);
  });
  ctx.strokeStyle = "rgba(188, 126, 252, 0.22)";
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Sequential parabolic arcs between consecutive tour dates
  for (let i = 0; i < pins.length - 1; i++) {
    const a = pins[i];
    const b = pins[i + 1];
    const x1 = a.nx * w;
    const y1 = a.ny * h;
    const x2 = b.nx * w;
    const y2 = b.ny * h;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * 0.28;

    ctx.strokeStyle = "rgba(188, 126, 252, 0.28)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();

    // Animated comet travelling along quadratic Bezier
    const u = (t * 0.45 + i * 0.17) % 1;
    const inv = 1 - u;
    const cx = inv * inv * x1 + 2 * inv * u * mx + u * u * x2;
    const cy = inv * inv * y1 + 2 * inv * u * my + u * u * y2;

    const comet = ctx.createRadialGradient(cx, cy, 0, cx, cy, 12);
    comet.addColorStop(0, "#fde68a");
    comet.addColorStop(0.5, `${b.color}aa`);
    comet.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = comet;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  pins.forEach((pin) => {
    drawSimplePin(ctx, pin, pin.nx * w, pin.ny * h, pin.id === hoveredId || pin.id === selectedId);
  });
}

/* ============================================================================
   07. ARENA SYNTHWAVE CRT GRID
   ============================================================================ */
export function drawSynthwaveGrid({ ctx, w, h, t, pins, hoveredId, selectedId }: CanvasRenderContext) {
  drawDarkVioletBase(ctx, w, h);

  const horizon = h * 0.28;

  // Glowing sunset-purple arena sun on the horizon
  const sun = ctx.createRadialGradient(w * 0.5, horizon, 6, w * 0.5, horizon, h * 0.34);
  sun.addColorStop(0, "rgba(229, 168, 40, 0.55)");
  sun.addColorStop(0.45, "rgba(168, 85, 247, 0.32)");
  sun.addColorStop(1, "rgba(168, 85, 247, 0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Perspective vanishing lines
  ctx.strokeStyle = "rgba(192, 132, 252, 0.26)";
  ctx.lineWidth = 1;
  for (let i = -10; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + i * 24, horizon);
    ctx.lineTo(w * 0.5 + i * (w * 0.14), h);
    ctx.stroke();
  }

  // Scrolling horizontal grid bars
  const scroll = (t * 0.45) % 1;
  for (let r = 0; r < 10; r++) {
    const frac = Math.pow((r + scroll) / 10, 1.85);
    const y = horizon + frac * (h - horizon);
    ctx.strokeStyle = `rgba(192, 132, 252, ${(0.08 + frac * 0.34).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Venue EQ columns + pins
  pins.forEach((pin, idx) => {
    const x = pin.nx * w;
    const y = Math.max(horizon + 18, pin.ny * h);
    const isHi = pin.id === hoveredId || pin.id === selectedId;
    for (let b = -1; b <= 1; b++) {
      const barH = 10 + Math.abs(Math.sin(t * 5 + idx * 1.4 + b)) * (pin.isNext ? 34 : 20);
      ctx.fillStyle = `${pin.color}aa`;
      ctx.fillRect(x + b * 6 - 2, y - barH - 8, 4, barH);
    }
    drawSimplePin(ctx, pin, x, y, isHi);
  });

  // Subtle CRT scanlines
  ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1.5);
  }
}

/* ============================================================================
   08. ACOUSTIC RIPPLE FIELD
   ============================================================================ */
export function drawSoundwaveField({ ctx, w, h, t, pins, hoveredId, selectedId }: CanvasRenderContext) {
  drawDarkVioletBase(ctx, w, h);

  pins.forEach((pin, idx) => {
    const x = pin.nx * w;
    const y = pin.ny * h;
    const waves = pin.isNext ? 5 : 3;
    for (let k = 0; k < waves; k++) {
      const phase = (t * 0.55 + idx * 0.23 + k / waves) % 1;
      const r = 8 + phase * (pin.isNext ? 140 : 95);
      const alpha = (1 - phase) * (pin.isNext ? 0.55 : 0.32);
      ctx.strokeStyle = `${pin.color}${Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0")}`;
      ctx.lineWidth = pin.isNext ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawSimplePin(ctx, pin, x, y, pin.id === hoveredId || pin.id === selectedId);
  });
}

/* ============================================================================
   09. HALFTONE DOT-MATRIX ATLAS
   ============================================================================ */
export function drawDotMatrix({
  ctx,
  w,
  h,
  t,
  pins,
  hoveredId,
  selectedId,
  pointer,
}: CanvasRenderContext) {
  drawDarkVioletBase(ctx, w, h);

  const step = Math.max(14, Math.round(w / 44));
  for (let gx = step / 2; gx < w; gx += step) {
    for (let gy = step / 2; gy < h; gy += step) {
      let influence = 0;
      let tint = "#7e22ce";

      for (const pin of pins) {
        const d = Math.hypot(gx - pin.nx * w, gy - pin.ny * h);
        const reach = pin.isNext ? 110 : 72;
        if (d < reach) {
          const score = 1 - d / reach;
          if (score > influence) {
            influence = score;
            tint = pin.color;
          }
        }
      }

      if (pointer.active) {
        const pd = Math.hypot(gx - pointer.x, gy - pointer.y);
        if (pd < 95) {
          influence = Math.max(influence, (1 - pd / 95) * 0.85);
        }
      }

      // Lake Michigan cut-out on right edge
      const nx = gx / w;
      const ny = gy / h;
      const inLake = nx > 0.67 + ny * 0.22 && ny < 0.76;
      const wave = 0.5 + 0.5 * Math.sin(t * 2 + nx * 6 + ny * 4);
      const radius = inLake ? 1.0 : 1.5 + influence * 4.4 + wave * 0.45;

      ctx.fillStyle = inLake
        ? "rgba(88, 28, 135, 0.25)"
        : influence > 0.15
          ? tint
          : "rgba(168, 85, 247, 0.28)";
      ctx.beginPath();
      ctx.arc(gx, gy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  pins.forEach((pin) => {
    drawSimplePin(ctx, pin, pin.nx * w, pin.ny * h, pin.id === hoveredId || pin.id === selectedId);
  });
}

/* ============================================================================
   10. TACTICAL TELEMETRY HUD (NEUROFORM-INSPIRED)
   ============================================================================ */
export function drawTacticalHud({ ctx, w, h, t, pins, hoveredId, selectedId }: CanvasRenderContext) {
  drawDarkVioletBase(ctx, w, h);

  // Corner brackets
  ctx.strokeStyle = "rgba(216, 180, 254, 0.35)";
  ctx.lineWidth = 1.25;
  const m = 14;
  const bl = 18;
  const corners: [number, number, number, number][] = [
    [m, m, 1, 1],
    [w - m, m, -1, 1],
    [m, h - m, 1, -1],
    [w - m, h - m, -1, -1],
  ];
  corners.forEach(([x, y, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + sy * bl);
    ctx.lineTo(x, y);
    ctx.lineTo(x + sx * bl, y);
    ctx.stroke();
  });

  // Target pin = hovered or selected or UP NEXT
  const target =
    pins.find((p) => p.id === hoveredId) ||
    pins.find((p) => p.id === selectedId) ||
    pins.find((p) => p.isNext) ||
    pins[0];

  // Distance vectors from Chicago hub to every venue
  const hubX = w * 0.65;
  const hubY = h * 0.51;
  ctx.strokeStyle = "rgba(188, 126, 252, 0.2)";
  ctx.lineWidth = 1;
  pins.forEach((pin) => {
    ctx.beginPath();
    ctx.moveTo(hubX, hubY);
    ctx.lineTo(pin.nx * w, pin.ny * h);
    ctx.stroke();
  });

  if (target) {
    const tx = target.nx * w;
    const ty = target.ny * h;
    const rot = t * 0.9;

    // Rotating target lock reticle
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(rot);
    ctx.strokeStyle = "#e5a828";
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(0, 0, 22, k * (Math.PI / 2) + 0.25, (k + 1) * (Math.PI / 2) - 0.25);
      ctx.stroke();
    }
    ctx.restore();

    // Crosshair lines to edges
    ctx.save();
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = "rgba(229, 168, 40, 0.38)";
    ctx.beginPath();
    ctx.moveTo(0, ty);
    ctx.lineTo(w, ty);
    ctx.moveTo(tx, 0);
    ctx.lineTo(tx, h);
    ctx.stroke();
    ctx.restore();

    // Telemetry readout box
    ctx.fillStyle = "rgba(243, 232, 255, 0.85)";
    ctx.font = "600 10px monospace";
    ctx.textAlign = "left";
    ctx.fillText(
      `LOCK: ${target.venue.toUpperCase()}  //  ${target.lat.toFixed(3)}°N ${Math.abs(target.lng).toFixed(3)}°W`,
      24,
      28,
    );
  }

  pins.forEach((pin) => {
    drawSimplePin(ctx, pin, pin.nx * w, pin.ny * h, pin.id === hoveredId || pin.id === selectedId);
  });
}

