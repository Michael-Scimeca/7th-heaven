"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  DEFAULT_PRELOADER_GRAIN,
  PRELOADER_GRAIN_EVENT,
  PRELOADER_PREVIEW_EVENT,
  readPreloaderGrainSettings,
  renderBrushPreloaderFrame,
  renderKaishouTextLayer,
  type PreloaderGrainSettings,
} from "@/app/kaishou-brush-demo/brushRenderers";

// Preserved export for PageTransition.tsx compatibility
export const CURTAIN_BG = "rgb(11, 9, 18)";

const DRAW_MS = 1750;
const HOLD_MS = 280;
const EXIT_MS = 480;
const TOTAL_MS = DRAW_MS + HOLD_MS + EXIT_MS;

let cachedTapeImg: HTMLImageElement | null = null;
let cachedBgImg1: HTMLImageElement | null = null;
let cachedBgImg2: HTMLImageElement | null = null;

function ensurePreloaderImages() {
  if (typeof window === "undefined") return;
  if (!cachedTapeImg) {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/preloader/cassette-tape-hero.jpg";
    cachedTapeImg = img;
  }
  if (!cachedBgImg1) {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/bg1.png";
    cachedBgImg1 = img;
  }
  if (!cachedBgImg2) {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/bg2.png";
    cachedBgImg2 = img;
  }
}

function shouldSkipPreloader(pathname: string | null): boolean {
  if (typeof window === "undefined") return false;
  if (window.location.search.includes("bypass=true")) return true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  if (pathname?.startsWith("/studio") || pathname?.startsWith("/admin")) return true;
  return false;
}

export default function Preloader() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const grainRef = useRef<PreloaderGrainSettings>(DEFAULT_PRELOADER_GRAIN);
  const [done, setDone] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  // Listen for live tuner preview / replay commands even after the preloader finishes
  useEffect(() => {
    grainRef.current = readPreloaderGrainSettings();

    const onPreview = (ev: Event) => {
      const action = (ev as CustomEvent<{ action?: "pin" | "unpin" | "replay" }>).detail?.action;
      if (action === "pin") {
        setPinned(true);
        setDone(false);
      } else if (action === "unpin") {
        setPinned(false);
        setDone(true);
      } else if (action === "replay") {
        setPinned(false);
        setDone(false);
        setReplayNonce((n) => n + 1);
      }
    };

    window.addEventListener(PRELOADER_PREVIEW_EVENT, onPreview);
    return () => window.removeEventListener(PRELOADER_PREVIEW_EVENT, onPreview);
  }, []);

  useEffect(() => {
    document.documentElement.classList.remove("is-preloading");

    if (done) return;

    if (!pinned && replayNonce === 0 && shouldSkipPreloader(pathname)) {
      const id = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(id);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    grainRef.current = readPreloaderGrainSettings();

    const textCanvas = document.createElement("canvas");
    const maskCanvas = document.createElement("canvas");

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const drawTextLayer = (s: PreloaderGrainSettings) => {
      renderKaishouTextLayer(textCanvas, w, h, dpr, {
        blurPx: s.textBlurPx,
        gradTop: s.textGradTop,
        gradBottom: s.textGradBottom,
        gradTopAlpha: s.textGradTopAlpha,
        gradBottomAlpha: s.textGradBottomAlpha,
        gradStop: s.textGradStop,
      });
    };

    const syncSize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      maskCanvas.width = Math.round(w * dpr);
      maskCanvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawTextLayer(grainRef.current);
    };

    syncSize();
    window.addEventListener("resize", syncSize);

    const onGrainChange = (ev: Event) => {
      const next = (ev as CustomEvent<PreloaderGrainSettings>).detail;
      if (!next) return;
      const prev = grainRef.current;
      const textLayerChanged =
        next.textBlurPx !== prev.textBlurPx ||
        next.textGradTop !== prev.textGradTop ||
        next.textGradBottom !== prev.textGradBottom ||
        next.textGradTopAlpha !== prev.textGradTopAlpha ||
        next.textGradBottomAlpha !== prev.textGradBottomAlpha ||
        next.textGradStop !== prev.textGradStop;
      grainRef.current = next;
      if (textLayerChanged) {
        drawTextLayer(next);
      }
    };
    window.addEventListener(PRELOADER_GRAIN_EVENT, onGrainChange);

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        drawTextLayer(grainRef.current);
      });
    }

    ensurePreloaderImages();

    const start = performance.now();
    let rafId = 0;

    // Hard watchdog ceiling so the preloader can never stall (ignored while pinned live)
    const ceilingId = window.setTimeout(() => {
      if (pinned) return;
      cancelAnimationFrame(rafId);
      setDone(true);
    }, TOTAL_MS + 600);

    const tick = (now: number) => {
      const elapsedMs = now - start;
      if (!pinned && elapsedMs >= TOTAL_MS) {
        window.clearTimeout(ceilingId);
        setDone(true);
        return;
      }

      const p = pinned ? 1 : Math.min(1, elapsedMs / DRAW_MS);
      const exitP =
        !pinned && elapsedMs > DRAW_MS + HOLD_MS
          ? Math.min(1, (elapsedMs - DRAW_MS - HOLD_MS) / EXIT_MS)
          : 0;
      const easeExit = exitP < 0.5 ? 2 * exitP * exitP : 1 - Math.pow(-2 * exitP + 2, 2) / 2;

      ctx.save();
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 1 - easeExit;

      const readyBgImgs: HTMLImageElement[] = [];
      if (cachedBgImg1 && cachedBgImg1.complete && cachedBgImg1.naturalWidth > 0) {
        readyBgImgs.push(cachedBgImg1);
      }
      if (cachedBgImg2 && cachedBgImg2.complete && cachedBgImg2.naturalWidth > 0) {
        readyBgImgs.push(cachedBgImg2);
      }

      renderBrushPreloaderFrame({
        ctx,
        textCanvas,
        maskCanvas,
        w,
        h,
        p,
        t: elapsedMs / 1000,
        conceptId: "letter-calligraphy",
        showCassette: true,
        cassetteImg:
          cachedTapeImg && cachedTapeImg.complete && cachedTapeImg.naturalWidth > 0
            ? cachedTapeImg
            : null,
        bgImgs: readyBgImgs,
        grainSettings: grainRef.current,
        useBrushMask: false,
      });

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(ceilingId);
      window.removeEventListener("resize", syncSize);
      window.removeEventListener(PRELOADER_GRAIN_EVENT, onGrainChange);
    };
  }, [pathname, done, pinned, replayNonce]);

  if (done) return null;

  return (
    <div
      id="site-cassette-preloader"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100000] overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
