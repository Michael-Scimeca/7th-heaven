"use client";

import React, { useEffect, useRef, useState } from "react";
import { LayoutGrid, Maximize2, RotateCcw } from "lucide-react";
import {
  PRELOADER_CONCEPTS,
  PRELOADER_RENDERERS,
  type PreloaderConceptId,
} from "./renderers";

let sharedCassetteImg: HTMLImageElement | null = null;
let sharedCassetteReady = false;

function getCassetteImage(): HTMLImageElement | null {
  if (typeof window === "undefined") return null;
  if (!sharedCassetteImg) {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      sharedCassetteReady = true;
    };
    img.src = "/images/preloader/cassette-tape-hero.jpg";
    sharedCassetteImg = img;
  }
  return sharedCassetteReady ? sharedCassetteImg : null;
}

interface PreloaderCanvasStageProps {
  conceptId: PreloaderConceptId;
  replayNonce: number;
  size?: "hero" | "card";
}

function PreloaderCanvasStage({
  conceptId,
  replayNonce,
  size = "hero",
}: PreloaderCanvasStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef(true);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = container.clientWidth || 640;
    let height = container.clientHeight || 380;

    const syncSize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = container.clientWidth || 640;
      height = container.clientHeight || 380;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    const draw = PRELOADER_RENDERERS[conceptId];
    const start = performance.now();
    const CYCLE_SECONDS = 4.6;
    let rafId = 0;

    const tick = (now: number) => {
      if (visibleRef.current) {
        const elapsed = ((now - start) / 1000) % CYCLE_SECONDS;
        const progress = Math.min(1, elapsed / 2.75);
        const exit = elapsed > 3.15 ? Math.min(1, (elapsed - 3.15) / 0.95) : 0;

        ctx.clearRect(0, 0, width, height);
        draw({
          ctx,
          w: width,
          h: height,
          t: elapsed,
          progress,
          exit,
          img: getCassetteImage(),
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
  }, [conceptId, replayNonce]);

  const heightClass = size === "hero" ? "h-[460px] md:h-[560px]" : "h-[280px] sm:h-[320px]";

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-[var(--radius-box)] border border-[#9b7dff]/30 bg-[#0b0912] ${heightClass}`}
    >
      {/* Underlying mock site hero revealed when the preloader exits */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0b0912] text-center"
      >
        <span className="font-mono text-xs tracking-widest text-[#9b7dff] uppercase">
          Page Revealed
        </span>
        <span className="font-heading text-4xl font-extrabold text-[#f6f3fc] uppercase md:text-5xl">
          7TH HEAVEN LIVE
        </span>
      </div>

      <canvas
        ref={canvasRef}
        className="relative z-10 block h-full w-full"
        aria-label={`Canvas preloader preview: ${conceptId}`}
      />
    </div>
  );
}

export default function CassettePreloaderDemoClient() {
  const [viewMode, setViewMode] = useState<"spotlight" | "grid">("spotlight");
  const [selectedId, setSelectedId] = useState<PreloaderConceptId>("deck-slot-glide");
  const [replayNonce, setReplayNonce] = useState(0);

  const activeMeta =
    PRELOADER_CONCEPTS.find((c) => c.id === selectedId) || PRELOADER_CONCEPTS[0];

  return (
    <main className="site-container flex flex-col gap-8 pt-28 pb-28">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-4xl font-extrabold tracking-tight text-[#f6f3fc] uppercase md:text-5xl">
            80s Cassette Preloader — 10 Canvas 2D Versions
          </h1>
          <p className="max-w-2xl text-base text-[#f6f3fc]/75">
            Ten HTML5 2D Canvas glide-in preloader animations featuring the giant Kaishou
            &ldquo;7th Heaven&rdquo; brush backdrop, your cassette tape photo, and the 6-color
            base palette.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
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
              <span>All 10 Grid</span>
            </button>
          </div>
        </div>
      </header>

      {viewMode === "spotlight" ? (
        <section aria-labelledby="spotlight-preloader-heading" className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2
              id="spotlight-preloader-heading"
              className="font-heading text-2xl font-bold text-[#9b7dff] uppercase"
            >
              {activeMeta.index}. {activeMeta.title}
            </h2>
            <p className="text-sm text-[#f6f3fc]/75">{activeMeta.description}</p>
          </div>

          <PreloaderCanvasStage
            conceptId={selectedId}
            replayNonce={replayNonce}
            size="hero"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {PRELOADER_CONCEPTS.map((concept) => {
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
        <section aria-labelledby="grid-preloader-heading" className="flex flex-col gap-6">
          <h2 id="grid-preloader-heading" className="sr-only">
            All 5 Cassette Preloader Canvas Options
          </h2>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {PRELOADER_CONCEPTS.map((concept) => (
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
                <PreloaderCanvasStage
                  conceptId={concept.id}
                  replayNonce={replayNonce}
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

