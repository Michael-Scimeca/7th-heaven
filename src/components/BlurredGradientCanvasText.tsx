"use client";

import { useEffect, useRef } from "react";

interface BlurredGradientCanvasTextProps {
  text: string;
  hidden?: boolean;
  className?: string;
  fontVar?: string;
  fontFallback?: string;
  colorHex?: string;
  opacity?: number;
  blurPx?: number;
  widthPct?: number;
  verticalStretch?: number;
  offsetXPct?: number;
  offsetYPct?: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [91, 46, 230];
  const n = parseInt(clean, 16);
  if (Number.isNaN(n)) return [91, 46, 230];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Renders monumental, softly blurred dark-purple gradient typography onto an
 * HTML5 <canvas> behind section imagery (inspired by Neuroform's blurred
 * architectural background wordmarks).
 */
export function BlurredGradientCanvasText({
  text,
  hidden = false,
  className = "",
  fontVar,
  fontFallback,
  colorHex = "#5B2EE6",
  opacity = 1,
  blurPx,
  widthPct = 94,
  verticalStretch = 1.14,
  offsetXPct = 0,
  offsetYPct = 0,
}: BlurredGradientCanvasTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;

    const draw = () => {
      if (disposed) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 480;
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Resolve display font from CSS custom properties (optional override -> Godthem fallback)
      const rootStyle = getComputedStyle(document.documentElement);
      const customFamily = fontVar ? rootStyle.getPropertyValue(fontVar).trim() : "";
      const displayFamily =
        customFamily ||
        fontFallback ||
        rootStyle.getPropertyValue("--font-godthem").trim() ||
        '"Godthem", Impact, sans-serif';

      const upper = text.toUpperCase();

      // Measure at a reference size and scale to fill ~94% of viewport width,
      // while leaving generous vertical headroom so Gaussian blur never clips
      const refSize = 200;
      ctx.font = `800 ${refSize}px ${displayFamily}`;
      const measured = ctx.measureText(upper).width || refSize * upper.length * 0.55;
      const targetWidth = w * (widthPct / 100);
      const blurBase = blurPx !== undefined ? blurPx : Math.max(7, Math.min(16, w * 0.01));
      const blurPad = blurBase * 3.5;
      const maxHeightForGlyph = Math.max(80, (h * 0.78 - blurPad) / Math.max(0.5, verticalStretch));
      const fontSize = Math.min(maxHeightForGlyph, (targetWidth / measured) * refSize);

      const cx = w * (0.5 + offsetXPct / 100);
      const cy = h * (0.52 + offsetYPct / 100);
      const [r, g, b] = hexToRgb(colorHex);
      const alpha = Math.max(0, Math.min(1, opacity));

      // Pass 1: Deep obsidian-indigo soft trough shadow
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, verticalStretch);
      ctx.font = `800 ${fontSize}px ${displayFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.filter = `blur(${(blurBase * 1.65).toFixed(1)}px)`;
      ctx.fillStyle = `rgba(11, 9, 18, ${(0.88 * alpha).toFixed(3)})`;
      ctx.fillText(upper, 0, fontSize * 0.04);
      ctx.restore();

      // Pass 2: Softly blurred vertical gradient glyph body
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, verticalStretch);
      ctx.font = `800 ${fontSize}px ${displayFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.filter = `blur(${blurBase.toFixed(1)}px)`;

      const grad = ctx.createLinearGradient(0, -fontSize * 0.52, 0, fontSize * 0.52);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(0.58 * alpha).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(${Math.round(r * 0.6)}, ${Math.round(g * 0.55)}, ${Math.round(b * 0.65)}, ${(0.48 * alpha).toFixed(3)})`);
      grad.addColorStop(0.82, `rgba(22, 18, 31, ${(0.32 * alpha).toFixed(3)})`);
      grad.addColorStop(1, `rgba(11, 9, 18, ${(0.08 * alpha).toFixed(3)})`);

      ctx.fillStyle = grad;
      ctx.fillText(upper, 0, 0);
      ctx.restore();

      // Pass 3: Subtle inner atmospheric highlight near upper crown
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, verticalStretch);
      ctx.font = `800 ${fontSize}px ${displayFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.filter = `blur(${(blurBase * 0.65).toFixed(1)}px)`;

      const crownGrad = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.2);
      crownGrad.addColorStop(0, `rgba(${Math.min(255, r + 90)}, ${Math.min(255, g + 90)}, ${Math.min(255, b + 40)}, ${(0.24 * alpha).toFixed(3)})`);
      crownGrad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, ${(0.12 * alpha).toFixed(3)})`);
      crownGrad.addColorStop(1, "rgba(11, 9, 18, 0)");

      ctx.fillStyle = crownGrad;
      ctx.fillText(upper, 0, 0);
      ctx.restore();
    };

    draw();

    const ro = new ResizeObserver(draw);
    ro.observe(container);

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(draw);
      if (fontFallback) {
        void document.fonts.load(`800 120px ${fontFallback}`).then(draw);
      }
    }

    return () => {
      disposed = true;
      ro.disconnect();
    };
  }, [
    text,
    fontVar,
    fontFallback,
    colorHex,
    opacity,
    blurPx,
    widthPct,
    verticalStretch,
    offsetXPct,
    offsetYPct,
  ]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-hidden={hidden}
      className={className}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

