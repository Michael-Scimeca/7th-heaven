import {
  CHICAGO_LABELS,
} from "./chicagoGeo";
import {
  HIGHWAY_PATHS,
  LAKE_MICHIGAN_SHORE,
  type CanvasRenderContext,
  type CanvasShowPin,
} from "./types";

function drawBaseBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#1c0830");
  bg.addColorStop(0.55, "#0e041b");
  bg.addColorStop(1, "#050209");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
}

function drawLake(ctx: CanvasRenderingContext2D, w: number, h: number, fill: string, stroke: string) {
  ctx.save();
  ctx.beginPath();
  LAKE_MICHIGAN_SHORE.forEach(([nx, ny], i) => {
    if (i === 0) ctx.moveTo(nx * w, ny * h);
    else ctx.lineTo(nx * w, ny * h);
  });
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.restore();
}

function drawPinMarker(
  ctx: CanvasRenderingContext2D,
  pin: CanvasShowPin,
  x: number,
  y: number,
  t: number,
  isHighlighted: boolean,
) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.2 + pin.nx * 9);
  const radius = pin.isNext ? 10 : isHighlighted ? 8.5 : 6;

  // Outer glow halo
  const haloR = radius * (pin.isNext ? 3.2 + pulse * 1.4 : isHighlighted ? 2.8 : 2.1);
  const grad = ctx.createRadialGradient(x, y, 0, x, y, haloR);
  grad.addColorStop(0, `${pin.color}aa`);
  grad.addColorStop(1, `${pin.color}00`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Solid pin core
  ctx.fillStyle = pin.color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = pin.isNext ? "#fff7ed" : "#ffffffcc";
  ctx.lineWidth = pin.isNext ? 2 : 1.25;
  ctx.stroke();

  // Letter initial
  ctx.fillStyle = "#0a0414";
  ctx.font = `700 ${pin.isNext ? 10 : 8}px Inter, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(pin.initial, x, y + 0.5);

  if (pin.isNext || isHighlighted) {
    const label = pin.isNext ? `UP NEXT • ${pin.venue.toUpperCase()}` : `${pin.venue} (${pin.dateLabel})`;
    ctx.font = "600 10px Inter, system-ui, sans-serif";
    const tw = ctx.measureText(label).width;
    const bx = Math.min(Math.max(x - tw / 2 - 8, 8), ctx.canvas.clientWidth - tw - 24);
    const by = y + radius + 8;
    ctx.fillStyle = "rgba(10, 4, 20, 0.88)";
    ctx.strokeStyle = pin.isNext ? "#e5a828" : `${pin.color}99`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw + 16, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pin.isNext ? "#fde68a" : "#f3e8ff";
    ctx.textAlign = "left";
    ctx.fillText(label, bx + 8, by + 10.5);
  }
}

/* ============================================================================
   01. NEON HIGHWAY VECTOR MAP
   ============================================================================ */
export function drawNeonHighway({ ctx, w, h, t, pins, hoveredId, selectedId }: CanvasRenderContext) {
  drawBaseBackdrop(ctx, w, h);

  // Subtle purple lat/lng grid
  ctx.strokeStyle = "rgba(168, 85, 247, 0.08)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo((w / 12) * i, 0);
    ctx.lineTo((w / 12) * i, h);
    ctx.stroke();
  }
  for (let j = 1; j < 7; j++) {
    ctx.beginPath();
    ctx.moveTo(0, (h / 7) * j);
    ctx.lineTo(w, (h / 7) * j);
    ctx.stroke();
  }

  drawLake(ctx, w, h, "rgba(18, 6, 38, 0.92)", "rgba(168, 85, 247, 0.35)");

  // Glowing highway arteries + animated light packets
  HIGHWAY_PATHS.forEach((path, idx) => {
    ctx.save();
    ctx.beginPath();
    path.forEach(([nx, ny], i) => {
      if (i === 0) ctx.moveTo(nx * w, ny * h);
      else ctx.lineTo(nx * w, ny * h);
    });
    ctx.strokeStyle = "rgba(168, 85, 247, 0.24)";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.strokeStyle = "rgba(216, 180, 254, 0.55)";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Animated light packet along path
    const segCount = path.length - 1;
    const progress = ((t * 0.22 + idx * 0.19) % 1) * segCount;
    const segIdx = Math.min(segCount - 1, Math.floor(progress));
    const localT = progress - segIdx;
    const [x1, y1] = path[segIdx];
    const [x2, y2] = path[segIdx + 1];
    const px = (x1 + (x2 - x1) * localT) * w;
    const py = (y1 + (y2 - y1) * localT) * h;

    const glow = ctx.createRadialGradient(px, py, 0, px, py, 14);
    glow.addColorStop(0, "rgba(233, 213, 255, 0.95)");
    glow.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Pins
  pins.forEach((pin) => {
    drawPinMarker(
      ctx,
      pin,
      pin.nx * w,
      pin.ny * h,
      t,
      pin.id === hoveredId || pin.id === selectedId,
    );
  });
}

/* ============================================================================
   02. CONCERT RADAR SONAR
   ============================================================================ */
export function drawRadarSweep({ ctx, w, h, t, pins, hoveredId, selectedId }: CanvasRenderContext) {
  drawBaseBackdrop(ctx, w, h);

  const cx = w * 0.56;
  const cy = h * 0.52;
  const maxR = Math.hypot(w, h) * 0.55;

  // Concentric range rings
  [0.18, 0.34, 0.52, 0.72, 0.94].forEach((ratio, idx) => {
    const r = maxR * ratio;
    ctx.strokeStyle = "rgba(188, 126, 252, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(216, 180, 254, 0.45)";
    ctx.font = "500 9px monospace";
    ctx.textAlign = "left";
    ctx.fillText(`${(idx + 1) * 25} MI`, cx + r * 0.72, cy - r * 0.72);
  });

  // Crosshair axes
  ctx.strokeStyle = "rgba(188, 126, 252, 0.14)";
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(w, cy);
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, h);
  ctx.stroke();

  // Rotating sonar sweep wedge
  const angle = (t * 0.85) % (Math.PI * 2);
  const wedge = 0.75;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const grad = ctx.createConicGradient(0, 0, 0);
  grad.addColorStop(0, "rgba(188, 126, 252, 0)");
  grad.addColorStop(0.84, "rgba(188, 126, 252, 0)");
  grad.addColorStop(0.98, "rgba(188, 126, 252, 0.24)");
  grad.addColorStop(1, "rgba(229, 168, 40, 0.48)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, maxR, -wedge, 0);
  ctx.closePath();
  ctx.fill();

  // Leading sweep beam
  ctx.strokeStyle = "rgba(253, 230, 138, 0.75)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(maxR, 0);
  ctx.stroke();
  ctx.restore();

  // Phosphor pings triggered as sweep passes each pin
  pins.forEach((pin) => {
    const px = pin.nx * w;
    const py = pin.ny * h;
    const pinAngle = (Math.atan2(py - cy, px - cx) + Math.PI * 2) % (Math.PI * 2);
    const delta = (angle - pinAngle + Math.PI * 2) % (Math.PI * 2);
    const pingStrength = Math.max(0, 1 - delta / 2.2);

    if (pingStrength > 0.02) {
      ctx.strokeStyle = `${pin.color}${Math.round(pingStrength * 180)
        .toString(16)
        .padStart(2, "0")}`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 8 + (1 - pingStrength) * 34, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawPinMarker(ctx, pin, px, py, t, pin.id === hoveredId || pin.id === selectedId);
  });
}

/* ============================================================================
   03. 3D ISOMETRIC LIGHT SPIRES (TRANSPARENT OVERLAY OVER GPU-FILTERED MAP)
   ============================================================================ */
export function drawIsometricPillars({
  ctx,
  w,
  h,
  t,
  pins,
  hoveredId,
  selectedId,
  pointer,
}: CanvasRenderContext) {
  // Keep canvas transparent so the hardware-accelerated CSS 3D Chicagoland map shines through cleanly
  ctx.clearRect(0, 0, w, h);

  const tiltX = pointer.active ? (pointer.x / w - 0.5) * 0.08 : 0;
  const project = (nx: number, ny: number) => {
    const dx = nx - 0.5;
    const dy = ny - 0.5;
    const depth = 0.68 + ny * 0.52;
    return {
      x: w * 0.5 + (dx + tiltX * dy) * w * 0.92 * depth,
      y: h * 0.24 + ny * h * 0.66,
      depth,
    };
  };

  // Subtle depth-scaled Chicagoland city labels
  CHICAGO_LABELS.forEach((lbl) => {
    const p = project(lbl.nx, lbl.ny);
    const fontSize =
      lbl.tier === "metro"
        ? Math.round(12 * p.depth)
        : lbl.tier === "water"
          ? Math.round(10 * p.depth)
          : Math.round(8.5 * p.depth);

    ctx.font = `${lbl.tier === "metro" ? "700" : "600"} ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle =
      lbl.tier === "metro"
        ? "rgba(253, 230, 138, 0.92)"
        : lbl.tier === "water"
          ? "rgba(192, 132, 252, 0.42)"
          : "rgba(243, 232, 255, 0.55)";
    ctx.fillText(lbl.name, p.x, p.y);
  });

  // Sort back-to-front by ny and draw vertical venue spires
  const sorted = [...pins].sort((a, b) => a.ny - b.ny);
  sorted.forEach((pin) => {
    const base = project(pin.nx, pin.ny);
    const isHi = pin.id === hoveredId || pin.id === selectedId;
    const pillarH = (pin.isNext ? 92 : isHi ? 74 : 46) + Math.sin(t * 2.4 + pin.nx * 8) * 6;

    // Base elliptical glow
    ctx.fillStyle = `${pin.color}66`;
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, 16 * base.depth, 6 * base.depth, 0, 0, Math.PI * 2);
    ctx.fill();

    // Vertical luminous spire
    const spireGrad = ctx.createLinearGradient(base.x, base.y, base.x, base.y - pillarH);
    spireGrad.addColorStop(0, `${pin.color}ff`);
    spireGrad.addColorStop(0.65, `${pin.color}77`);
    spireGrad.addColorStop(1, `${pin.color}00`);
    ctx.strokeStyle = spireGrad;
    ctx.lineWidth = pin.isNext ? 4.5 : isHi ? 3.5 : 2.2;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(base.x, base.y - pillarH);
    ctx.stroke();

    // Floating cap beacon
    drawPinMarker(ctx, pin, base.x, base.y - pillarH * 0.72, t, isHi);
  });
}

/* ============================================================================
   04. TOUR CONSTELLATION STAR-CHART
   ============================================================================ */
export function drawConstellation({ ctx, w, h, t, pins, hoveredId, selectedId }: CanvasRenderContext) {
  drawBaseBackdrop(ctx, w, h);

  // Soft purple nebula clouds
  const neb1 = ctx.createRadialGradient(w * 0.32, h * 0.38, 10, w * 0.32, h * 0.38, w * 0.42);
  neb1.addColorStop(0, "rgba(139, 92, 246, 0.22)");
  neb1.addColorStop(1, "rgba(139, 92, 246, 0)");
  ctx.fillStyle = neb1;
  ctx.fillRect(0, 0, w, h);

  const neb2 = ctx.createRadialGradient(w * 0.72, h * 0.62, 10, w * 0.72, h * 0.62, w * 0.36);
  neb2.addColorStop(0, "rgba(229, 168, 40, 0.12)");
  neb2.addColorStop(1, "rgba(229, 168, 40, 0)");
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 0, w, h);

  // Deterministic twinkling background stars
  for (let i = 0; i < 95; i++) {
    const sx = ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1;
    const sy = ((Math.sin(i * 311.7) * 43758.5453) % 1 + 1) % 1;
    const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 2 + i));
    ctx.fillStyle = `rgba(243, 232, 255, ${(twinkle * 0.55).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx * w, sy * h, i % 5 === 0 ? 1.5 : 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Constellation edges linking tour stops
  ctx.save();
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = "rgba(216, 180, 254, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  pins.forEach((pin, idx) => {
    const x = pin.nx * w;
    const y = pin.ny * h;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();

  // Four-point star sparkles on each show
  pins.forEach((pin) => {
    const x = pin.nx * w;
    const y = pin.ny * h;
    const isHi = pin.id === hoveredId || pin.id === selectedId;
    const arm = (pin.isNext ? 22 : isHi ? 18 : 12) + Math.sin(t * 3 + pin.nx * 7) * 3;
    ctx.strokeStyle = `${pin.color}99`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - arm, y);
    ctx.lineTo(x + arm, y);
    ctx.moveTo(x, y - arm);
    ctx.lineTo(x, y + arm);
    ctx.stroke();

    drawPinMarker(ctx, pin, x, y, t, isHi);
  });
}

/* ============================================================================
   05. TOPOGRAPHIC CONTOUR HEATMAP
   ============================================================================ */
export function drawTopographic({ ctx, w, h, t, pins, hoveredId, selectedId }: CanvasRenderContext) {
  drawBaseBackdrop(ctx, w, h);
  drawLake(ctx, w, h, "rgba(12, 4, 28, 0.85)", "rgba(188, 126, 252, 0.25)");

  // Multi-ring breathing elevation contours around each venue
  pins.forEach((pin, pIdx) => {
    const x = pin.nx * w;
    const y = pin.ny * h;
    const breathe = Math.sin(t * 1.4 + pIdx * 0.9) * 5;
    for (let ring = 1; ring <= 5; ring++) {
      const rx = ring * 26 + breathe;
      const ry = ring * 18 + breathe * 0.7;
      ctx.strokeStyle = `${pin.color}${Math.round((0.36 - ring * 0.055) * 255)
        .toString(16)
        .padStart(2, "0")}`;
      ctx.lineWidth = ring === 1 ? 1.5 : 1;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (pIdx % 3) * 0.35 - 0.35, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  pins.forEach((pin) => {
    drawPinMarker(
      ctx,
      pin,
      pin.nx * w,
      pin.ny * h,
      t,
      pin.id === hoveredId || pin.id === selectedId,
    );
  });
}

