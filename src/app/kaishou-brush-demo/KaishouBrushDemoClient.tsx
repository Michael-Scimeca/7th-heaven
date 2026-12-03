"use client";

import React, { useEffect, useRef, useState } from "react";
import { Disc3, LayoutGrid, Maximize2, RotateCcw } from "lucide-react";
import {
  BRUSH_CONCEPTS,
  renderBrushPreloaderFrame,
  renderKaishouTextLayer,
  type BrushConceptId,
} from "./brushRenderers";

let sharedTapeImg: HTMLImageElement | null = null;
let sharedTapeReady = false;
let sharedBgImg1: HTMLImageElement | null = null;
let sharedBg1Ready = false;
let sharedBgImg2: HTMLImageElement | null = null;
let sharedBg2Ready = false;

function getTapeImage(): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  if (!sharedTapeImg) {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      sharedTapeReady = true;
    };
    img.src = "/images/preloader/cassette-tape-hero.jpg";
    sharedTapeImg = img;
  }
  return sharedTapeReady ? sharedTapeImg : null;
}

function getBgImages(): HTMLImageElement[] {
  if (typeof window === "undefined") return [];
  if (!sharedBgImg1) {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      sharedBg1Ready = true;
    };
    img.src = "/images/bg1.png";
    sharedBgImg1 = img;
  }
  if (!sharedBgImg2) {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      sharedBg2Ready = true;
    };
    img.src = "/images/bg2.png";
    sharedBgImg2 = img;
  }
  const list: HTMLImageElement[] = [];
  if (sharedBg1Ready && sharedBgImg1) list.push(sharedBgImg1);
  if (sharedBg2Ready && sharedBgImg2) list.push(sharedBgImg2);
  return list;
}

interface BrushCanvasStageProps {
  conceptId: BrushConceptId;
  replayNonce: number;
  showCassette: boolean;
  size?: "hero" | "card";
}

function BrushCanvasStage({
  conceptId,
  replayNonce,
  showCassette,
  size = "hero",
}: BrushCanvasStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef(true);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const textCanvas = document.createElement("canvas");
    const maskCanvas = document.createElement("canvas");

    let width = container.clientWidth || 640;
    let height = container.clientHeight || 360;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const syncSize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = container.clientWidth || 640;
      height = container.clientHeight || 360;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      maskCanvas.width = Math.round(width * dpr);
      maskCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderKaishouTextLayer(textCanvas, width, height, dpr);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        renderKaishouTextLayer(textCanvas, width, height, dpr);
      });
    }

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    const start = performance.now();
    const DRAW_SECONDS = 2.6;
    const HOLD_SECONDS = 1.4;
    const CYCLE = DRAW_SECONDS + HOLD_SECONDS;
    let rafId = 0;

    const tick = (now: number) => {
      if (visibleRef.current) {
        const elapsed = ((now - start) / 1000) % CYCLE;
        const p = Math.min(1, elapsed / DRAW_SECONDS);
        renderBrushPreloaderFrame({
          ctx,
          textCanvas,
          maskCanvas,
          w: width,
          h: height,
          p,
          t: elapsed,
          conceptId,
          showCassette,
          cassetteImg: getTapeImage(),
          bgImgs: getBgImages(),
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [conceptId, replayNonce, showCassette]);

  const heightClass = size === "hero" ? "h-[460px] md:h-[540px]" : "h-[260px] sm:h-[300px]";

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-[var(--radius-box)] border border-[#9b7dff]/30 bg-[#0b0912] ${heightClass}`}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label={`Kaishou brush-in canvas animation: ${conceptId}`}
      />
    </div>
  );
}

export default function KaishouBrushDemoClient() {
  const [viewMode, setViewMode] = useState<"spotlight" | "grid">("grid");
  const [selectedId, setSelectedId] = useState<BrushConceptId>("sumi-wet-sweep");
  const [showCassette, setShowCassette] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);

  const activeMeta =
    BRUSH_CONCEPTS.find((c) => c.id === selectedId) || BRUSH_CONCEPTS[0];

  return (
    <main className="site-container flex flex-col gap-8 pt-28 pb-28">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-4xl font-extrabold tracking-tight text-[#f6f3fc] uppercase md:text-5xl">
            Kaishou Brush-In Canvas — 8 Concepts
          </h1>
          <p className="max-w-2xl text-base text-[#f6f3fc]/75">
            Eight real-time HTML5 2D Canvas compositing animations that physically brush,
            scrape, bleed, spray, and drip the Kaishou &ldquo;7th Heaven&rdquo; calligraphy
            onto the screen behind the gliding 80s cassette tape.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={() => setShowCassette((prev) => !prev)}
            className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase transition-colors ${
              showCassette
                ? "border-[#9b7dff] bg-[#5b2ee6] text-[#f6f3fc]"
                : "border-[#9b7dff]/40 bg-[#16121f] text-[#f6f3fc]/75 hover:text-[#f6f3fc]"
            }`}
          >
            <Disc3 className="h-3.5 w-3.5" />
            <span>{showCassette ? "Cassette: ON" : "Cassette: OFF"}</span>
          </button>

          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            className="flex cursor-pointer items-center gap-2 rounded-full bg-[#ffe11a] px-4 py-2 text-xs font-bold text-[#0b0912] uppercase transition-opacity hover:opacity-90"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>

          <div className="flex items-center gap-1 rounded-full border border-[#9b7dff]/30 bg-[#16121f] p-1">
            <button
              type="button"
              onClick={() => setViewMode("spotlight")}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase transition-colors ${
                viewMode === "spotlight"
                  ? "bg-[#5b2ee6] text-[#f6f3fc]"
                  : "text-[#f6f3fc]/70 hover:text-[#f6f3fc]"
              }`}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Spotlight</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase transition-colors ${
                viewMode === "grid"
                  ? "bg-[#5b2ee6] text-[#f6f3fc]"
                  : "text-[#f6f3fc]/70 hover:text-[#f6f3fc]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>All 8 Grid</span>
            </button>
          </div>
        </div>
      </header>

      {viewMode === "spotlight" ? (
        <section aria-labelledby="brush-spotlight-heading" className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2
              id="brush-spotlight-heading"
              className="font-heading text-2xl font-bold text-[#9b7dff] uppercase"
            >
              {activeMeta.index}. {activeMeta.title}
            </h2>
            <p className="text-sm text-[#f6f3fc]/75">{activeMeta.description}</p>
          </div>

          <BrushCanvasStage
            conceptId={selectedId}
            replayNonce={replayNonce}
            showCassette={showCassette}
            size="hero"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {BRUSH_CONCEPTS.map((concept) => {
              const isSelected = concept.id === selectedId;
              return (
                <button
                  key={concept.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(concept.id);
                    setReplayNonce((n) => n + 1);
                  }}
                  className={`flex cursor-pointer flex-col gap-1 rounded-[var(--radius-box)] border p-4 text-left transition-all ${
                    isSelected
                      ? "border-[#ffe11a] bg-[#16121f] text-[#f6f3fc]"
                      : "border-[#f6f3fc]/12 bg-[#16121f]/65 text-[#f6f3fc]/80 hover:border-[#9b7dff]"
                  }`}
                >
                  <span className="font-mono text-xs text-[#ffe11a]">{concept.index}</span>
                  <span className="font-heading text-base font-bold text-[#f6f3fc] uppercase">
                    {concept.title}
                  </span>
                  <span className="line-clamp-2 text-xs text-[#f6f3fc]/65">
                    {concept.tagline}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <section aria-labelledby="brush-grid-heading" className="flex flex-col gap-6">
          <h2 id="brush-grid-heading" className="sr-only">
            All 8 Kaishou Brush-In Canvas Animations
          </h2>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {BRUSH_CONCEPTS.map((concept) => (
              <article
                key={concept.id}
                className="flex flex-col gap-3 rounded-[var(--radius-box)] border border-[#f6f3fc]/12 bg-[#16121f]/75 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#f6f3fc] uppercase">
                      <span className="mr-2 text-[#9b7dff]">{concept.index}</span>
                      {concept.title}
                    </h3>
                    <p className="text-xs text-[#f6f3fc]/70">{concept.tagline}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(concept.id);
                      setViewMode("spotlight");
                      setReplayNonce((n) => n + 1);
                    }}
                    className="shrink-0 cursor-pointer rounded-full bg-[#5b2ee6] px-3 py-1 text-xs font-bold text-[#f6f3fc] uppercase hover:bg-[#9b7dff] hover:text-[#0b0912]"
                  >
                    Expand
                  </button>
                </div>
                <BrushCanvasStage
                  conceptId={concept.id}
                  replayNonce={replayNonce}
                  showCassette={showCassette}
                  size="card"
                />
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

