"use client";

import { useEffect, useRef } from "react";

interface BlurredGradientCanvasTextProps {
  text: string;
  hidden?: boolean;
  className?: string;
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

      // Resolve display font from CSS custom properties (Godthem -> Anton fallback)
      const rootStyle = getComputedStyle(document.documentElement);
      const displayFamily =
        rootStyle.getPropertyValue("--font-godthem").trim() ||
        rootStyle.getPropertyValue("--font-anton").trim() ||
        '"Godthem", "Anton", Impact, sans-serif';

      const upper = text.toUpperCase();

      // Measure at a reference size and scale to fill ~94% of viewport width,
      // while leaving generous vertical headroom so Gaussian blur never clips
      const refSize = 200;
      ctx.font = `800 ${refSize}px ${displayFamily}`;
      const measured = ctx.measureText(upper).width || refSize * upper.length * 0.55;
      const targetWidth = w * 0.94;
      const blurBase = Math.max(7, Math.min(16, w * 0.01));
      const verticalStretch = 1.14;
      const blurPad = blurBase * 3.5;
      const maxHeightForGlyph = Math.max(80, (h * 0.72 - blurPad) / verticalStretch);
      const fontSize = Math.min(maxHeightForGlyph, (targetWidth / measured) * refSize);

      const cx = w * 0.5;
      const cy = h * 0.52;

      // Pass 1: Deep obsidian-indigo soft trough shadow (creates the moody dark depth between strokes)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, verticalStretch);
      ctx.font = `800 ${fontSize}px ${displayFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.filter = `blur(${(blurBase * 1.65).toFixed(1)}px)`;
      ctx.fillStyle = "rgba(11, 9, 18, 0.88)";
      ctx.fillText(upper, 0, fontSize * 0.04);
      ctx.restore();

      // Pass 2: Softly blurred vertical dark-purple gradient glyph body
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, verticalStretch);
      ctx.font = `800 ${fontSize}px ${displayFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.filter = `blur(${blurBase.toFixed(1)}px)`;

      const grad = ctx.createLinearGradient(0, -fontSize * 0.52, 0, fontSize * 0.52);
      grad.addColorStop(0, "rgba(91, 46, 230, 0.54)");
      grad.addColorStop(0.45, "rgba(49, 23, 135, 0.48)");
      grad.addColorStop(0.82, "rgba(22, 18, 31, 0.32)");
      grad.addColorStop(1, "rgba(11, 9, 18, 0.08)");

      ctx.fillStyle = grad;
      ctx.fillText(upper, 0, 0);
      ctx.restore();

      // Pass 3: Subtle inner atmospheric violet haze highlight near upper crown
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, verticalStretch);
      ctx.font = `800 ${fontSize}px ${displayFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.filter = `blur(${(blurBase * 0.65).toFixed(1)}px)`;

      const crownGrad = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.2);
      crownGrad.addColorStop(0, "rgba(181, 160, 255, 0.24)");
      crownGrad.addColorStop(0.6, "rgba(69, 32, 184, 0.12)");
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
    }

    return () => {
      disposed = true;
      ro.disconnect();
    };
  }, [text]);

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

