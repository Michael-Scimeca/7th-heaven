"use client";

import { useEffect, useRef, useState } from "react";
import {
  SVG_BRUSH_RENDERERS,
  SVG_BRUSH_SETUPS,
  prepareWordmark,
  type PreparedWordmark,
  type SvgBrushSetupId,
  type WordmarkData,
} from "./svgBrushRenderers";

let wordmarkPromise: Promise<PreparedWordmark> | null = null;

function loadWordmark(): Promise<PreparedWordmark> {
  if (!wordmarkPromise) {
    wordmarkPromise = fetch("/data/kaishou-wordmark.json")
      .then((res) => {
        if (!res.ok) throw new Error(`Wordmark data failed to load (${res.status})`);
        return res.json() as Promise<WordmarkData>;
      })
      .then(prepareWordmark)
      .catch((err) => {
        wordmarkPromise = null;
        throw err;
      });
  }
  return wordmarkPromise;
}

const WRITE_SECONDS = 3.4;
const HOLD_SECONDS = 1.3;
const FADE_SECONDS = 0.5;
const CYCLE_SECONDS = WRITE_SECONDS + HOLD_SECONDS + FADE_SECONDS;

function BrushStage({ setupId, replayNonce }: { setupId: SvgBrushSetupId; replayNonce: number }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let visible = true;
    let rafId = 0;
    let cancelled = false;

    const syncSize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = container.clientWidth || 640;
      height = container.clientHeight || 300;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(container);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = SVG_BRUSH_RENDERERS[setupId];

    loadWordmark()
      .then((wm) => {
        if (cancelled) return;
        const start = performance.now();
        const tick = (now: number) => {
          if (visible) {
            const t = ((now - start) / 1000) % CYCLE_SECONDS;
            const p = reduceMotion ? 1 : Math.min(1, t / WRITE_SECONDS);
            const fade = reduceMotion
              ? 0
              : Math.max(0, (t - WRITE_SECONDS - HOLD_SECONDS) / FADE_SECONDS);
            ctx.clearRect(0, 0, width, height);
            ctx.save();
            draw({ ctx, w: width, h: height, p, t, wm });
            ctx.restore();
            if (fade > 0) {
              ctx.fillStyle = `rgba(11, 9, 18, ${Math.min(1, fade)})`;
              ctx.fillRect(0, 0, width, height);
            }
          }
          if (!reduceMotion) rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      })
      .catch(() => setFailed(true));

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [setupId, replayNonce]);

  return (
    <div
      ref={containerRef}
      className="relative h-[220px] w-full overflow-hidden border border-[#2a2338] bg-[#0b0912] sm:h-[280px]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
      {failed ? (
        <p className="absolute inset-0 flex items-center justify-center text-sm text-[#f6f3fc]/75">
          Couldn&rsquo;t load the wordmark data. Reload the page to try again.
        </p>
      ) : null}
    </div>
  );
}

export default function KaishouSvgBrushClient() {
  const [replayNonce, setReplayNonce] = useState(0);

  return (
    <main className="site-container flex flex-col gap-8 pt-28 pb-28">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <span className="cas-eyebrow">Kaishou wordmark · SVG strokes</span>
          <h1>Brushed-on 7th Heaven: 10 canvas setups</h1>
          <p className="max-w-2xl text-[#f6f3fc]/75">
            The Kaishou lettering is converted to SVG outlines and split into brush
            strokes, so each setup paints the letters along the path a brush would take.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setReplayNonce((n) => n + 1)}
          className="cas-key cas-key--play self-start px-6"
        >
          <span>Replay all</span>
        </button>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {SVG_BRUSH_SETUPS.map((setup) => (
          <article key={setup.id} className="flex flex-col gap-3 border border-[#2a2338] bg-[#16121f] p-4">
            <div>
              <h2>
                <span className="mr-2 text-[#ffe11a]">{setup.index}</span>
                {setup.title}
              </h2>
              <p className="text-sm text-[#f6f3fc]/75">{setup.tagline}</p>
            </div>
            <BrushStage setupId={setup.id} replayNonce={replayNonce} />
          </article>
        ))}
      </div>
    </main>
  );
}
