"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  drawConstellation,
  drawIsometricPillars,
  drawNeonHighway,
  drawRadarSweep,
  drawTopographic,
} from "./renderersA";
import {
  drawDotMatrix,
  drawRouteArcs,
  drawSoundwaveField,
  drawSynthwaveGrid,
  drawTacticalHud,
} from "./renderersB";
import type { CanvasConceptId, CanvasRenderContext, CanvasShowPin } from "./types";

const RENDERERS: Record<CanvasConceptId, (rc: CanvasRenderContext) => void> = {
  "neon-highway": drawNeonHighway,
  "radar-sweep": drawRadarSweep,
  "isometric-pillars": drawIsometricPillars,
  constellation: drawConstellation,
  topographic: drawTopographic,
  "route-arcs": drawRouteArcs,
  "synthwave-grid": drawSynthwaveGrid,
  "soundwave-field": drawSoundwaveField,
  "dot-matrix": drawDotMatrix,
  "tactical-hud": drawTacticalHud,
};

interface TourCanvasStageProps {
  conceptId: CanvasConceptId;
  pins: CanvasShowPin[];
  size?: "hero" | "card";
}

export function TourCanvasStage({
  conceptId,
  pins,
  size = "hero",
}: TourCanvasStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isoPlaneRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const hoveredRef = useRef<string | null>(null);
  const selectedRef = useRef<string | null>(null);
  const visibleRef = useRef(true);

  const [activePin, setActivePin] = useState<CanvasShowPin | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = container.clientWidth || 640;
    let height = container.clientHeight || 360;

    const syncSize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = container.clientWidth || 640;
      height = container.clientHeight || 360;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();

    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = RENDERERS[conceptId];
    let rafId = 0;
    const start = performance.now();

    const renderFrame = (now: number) => {
      if (visibleRef.current) {
        const t = reducedMotion ? 1.2 : (now - start) / 1000;
        draw({
          ctx,
          w: width,
          h: height,
          t,
          pins,
          hoveredId: hoveredRef.current,
          selectedId: selectedRef.current,
          pointer: pointerRef.current,
        });
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [conceptId, pins]);

  const findNearestPin = (x: number, y: number): CanvasShowPin | null => {
    const container = containerRef.current;
    if (!container) return null;
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    const tiltX = pointerRef.current.active ? (pointerRef.current.x / w - 0.5) * 0.08 : 0;
    let best: CanvasShowPin | null = null;
    let bestDist = 30;
    for (const pin of pins) {
      let px = pin.nx * w;
      let py = pin.ny * h;
      if (conceptId === "isometric-pillars") {
        const dx = pin.nx - 0.5;
        const dy = pin.ny - 0.5;
        const depth = 0.68 + pin.ny * 0.52;
        px = w * 0.5 + (dx + tiltX * dy) * w * 0.92 * depth;
        const baseY = h * 0.24 + pin.ny * h * 0.66;
        py = baseY - (pin.isNext ? 66 : 34);
      }
      const d = Math.hypot(px - x, py - y);
      if (d < bestDist) {
        bestDist = d;
        best = pin;
      }
    }
    return best;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerRef.current = { x, y, active: true };
    if (isoPlaneRef.current && rect.width > 0) {
      const deg = ((x / rect.width) - 0.5) * -4.5;
      isoPlaneRef.current.style.setProperty("--iso-tilt-deg", `${deg.toFixed(2)}deg`);
    }
    const hit = findNearestPin(x, y);
    hoveredRef.current = hit ? hit.id : null;
    setActivePin(hit);
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0, active: false };
    if (isoPlaneRef.current) {
      isoPlaneRef.current.style.setProperty("--iso-tilt-deg", "0deg");
    }
    hoveredRef.current = null;
    setActivePin(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const hit = findNearestPin(e.clientX - rect.left, e.clientY - rect.top);
    selectedRef.current = hit ? hit.id : null;
    setActivePin(hit);
  };

  const heightClass = size === "hero" ? "h-[460px] md:h-[560px]" : "h-[280px] sm:h-[320px]";

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-[var(--radius-box)] border border-white/15 bg-gradient-to-b from-[#1c0830] via-[#0e041b] to-[#050209] ${heightClass}`}
    >
      {conceptId === "isometric-pillars" && (
        <div
          aria-hidden="true"
          className="iso-map-stage pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div
            ref={isoPlaneRef}
            className="iso-map-plane relative h-[84%] w-[88%] overflow-hidden rounded-lg"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/tour/chicago-purple-map.jpg"
              alt=""
              className="h-full w-full object-cover brightness-110 contrast-105"
            />
          </div>
          <div className="iso-map-horizon-fade pointer-events-none absolute inset-0" />
        </div>
      )}

      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        className="relative z-10 block h-full w-full cursor-crosshair"
        aria-label={`Interactive tour map canvas: ${conceptId}`}
      />

      {activePin && (
        <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex items-center justify-between gap-4 rounded-xl border border-white/15 bg-black/80 px-4 py-2.5 backdrop-blur-md sm:left-auto sm:min-w-[260px]">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{activePin.venue}</p>
            <p className="truncate text-xs text-purple-200/80">
              {activePin.city}, {activePin.state} • {activePin.dateLabel}
              {activePin.time ? ` • ${activePin.time}` : ""}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs font-semibold uppercase text-amber-200">
            {activePin.type}
          </span>
        </div>
      )}
    </div>
  );
}

