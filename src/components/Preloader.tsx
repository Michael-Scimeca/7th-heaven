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
  resolvePreloaderFontFamily,
  type PreloaderGrainSettings,
} from "@/lib/preloader/brushRenderers";
import {
  BRUSH_WIPE_DEFAULTS,
  brushWipeTotal,
  createBrushWipe,
  type BrushWipeOptions,
} from "@/lib/brushWipeEngine";

const PRELOADER_WIPE_OPTS: BrushWipeOptions = {
  ...BRUSH_WIPE_DEFAULTS,
  paintFillMode: "canvas",
};

// Preserved export for PageTransition.tsx compatibility
export const CURTAIN_BG = "rgb(11, 9, 18)";

let cachedBgImg1: HTMLImageElement | null = null;
let cachedBgImg2: HTMLImageElement | null = null;

function ensurePreloaderImages() {
  if (typeof window === "undefined") return;
  if (!cachedBgImg1) {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/preloader/grain-bg-1.webp";
    cachedBgImg1 = img;
  }
  if (!cachedBgImg2) {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/preloader/grain-bg-2.webp";
    cachedBgImg2 = img;
  }
}

const PRELOADER_SEEN_KEY = "7h_preloader_seen";

function shouldSkipPreloader(pathname: string | null): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.sessionStorage.getItem(PRELOADER_SEEN_KEY) === "1") return true;
  } catch {
    // ignore storage errors
  }
  if (window.location.search.includes("bypass=true")) return true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  if (
    pathname?.startsWith("/studio") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/preloader-editor")
  ) {
    return true;
  }
  return false;
}

export default function Preloader() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wipeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const topGrainRef = useRef<HTMLDivElement | null>(null);
  const grainRef = useRef<PreloaderGrainSettings>(DEFAULT_PRELOADER_GRAIN);
  const [done, setDone] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [topGrainUi, setTopGrainUi] = useState<{
    mode: PreloaderGrainSettings["topGrainMode"];
    opacity: number;
  }>({
    mode: DEFAULT_PRELOADER_GRAIN.topGrainMode,
    opacity: DEFAULT_PRELOADER_GRAIN.topGrainOpacity,
  });

  // Listen for live tuner preview / replay commands even after the preloader finishes
  useEffect(() => {
    grainRef.current = readPreloaderGrainSettings();

    const onPreview = (ev: Event) => {
      const action = (ev as CustomEvent<{ action?: "pin" | "unpin" | "replay" }>).detail?.action;
      if (action === "pin") {
        document.documentElement.classList.remove("skip-preloader");
        setPinned(true);
        setDone(false);
      } else if (action === "unpin") {
        setPinned(false);
        setDone(true);
      } else if (action === "replay") {
        document.documentElement.classList.remove("skip-preloader");
        setPinned(false);
        setDone(false);
        setReplayNonce((n) => n + 1);
      }
    };

    window.addEventListener(PRELOADER_PREVIEW_EVENT, onPreview);
    return () => window.removeEventListener(PRELOADER_PREVIEW_EVENT, onPreview);
  }, []);

  useEffect(() => {
    if (done) {
      document.documentElement.classList.remove("is-preloading");
      return;
    }

    if (!pinned && replayNonce === 0 && shouldSkipPreloader(pathname)) {
      document.documentElement.classList.remove("is-preloading");
      const id = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(id);
    }

    document.documentElement.classList.remove("skip-preloader");
    document.documentElement.classList.add("is-preloading");
    if (rootRef.current) {
      rootRef.current.dataset.exiting = "false";
    }

    const markSeen = () => {
      try {
        window.sessionStorage.setItem(PRELOADER_SEEN_KEY, "1");
      } catch {
        // ignore storage errors
      }
    };

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const wipeCanvas = wipeCanvasRef.current;
    const wipe = wipeCanvas ? createBrushWipe(wipeCanvas) : null;
    const wipeTotalSec = Math.max(0.05, brushWipeTotal(PRELOADER_WIPE_OPTS));

    grainRef.current = readPreloaderGrainSettings();

    const textCanvas = document.createElement("canvas");
    const maskCanvas = document.createElement("canvas");

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const drawTextLayer = (s: PreloaderGrainSettings) => {
      renderKaishouTextLayer(textCanvas, w, h, dpr, {
        text: s.textContent,
        font: s.textFont,
        sizeScale: s.textSizeScale,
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
      wipe?.resize();
      drawTextLayer(grainRef.current);
    };

    syncSize();
    window.addEventListener("resize", syncSize);

    const onGrainChange = (ev: Event) => {
      const next = (ev as CustomEvent<PreloaderGrainSettings>).detail;
      if (!next) return;
      const prev = grainRef.current;
      const textLayerChanged =
        next.textContent !== prev.textContent ||
        next.textFont !== prev.textFont ||
        next.textSizeScale !== prev.textSizeScale ||
        next.textBlurPx !== prev.textBlurPx ||
        next.textGradTop !== prev.textGradTop ||
        next.textGradBottom !== prev.textGradBottom ||
        next.textGradTopAlpha !== prev.textGradTopAlpha ||
        next.textGradBottomAlpha !== prev.textGradBottomAlpha ||
        next.textGradStop !== prev.textGradStop;
      grainRef.current = next;
      setTopGrainUi({ mode: next.topGrainMode, opacity: next.topGrainOpacity });
      if (textLayerChanged) {
        drawTextLayer(next);
      }
    };
    window.addEventListener(PRELOADER_GRAIN_EVENT, onGrainChange);

    if (document.fonts) {
      const { family, weight } = resolvePreloaderFontFamily(grainRef.current.textFont);
      void document.fonts
        .load(`${weight} 120px ${family}`)
        .then(() => {
          drawTextLayer(grainRef.current);
        })
        .catch(() => {});
      void document.fonts.ready.then(() => {
        drawTextLayer(grainRef.current);
      });
    }

    ensurePreloaderImages();

    const drawMs = Math.max(300, Math.min(8000, grainRef.current.drawMs ?? DEFAULT_PRELOADER_GRAIN.drawMs));
    const holdMs = Math.max(0, Math.min(4000, grainRef.current.holdMs ?? DEFAULT_PRELOADER_GRAIN.holdMs));
    const exitMs = Math.max(100, Math.min(4000, grainRef.current.exitMs ?? DEFAULT_PRELOADER_GRAIN.exitMs));
    const totalMs = drawMs + holdMs + exitMs;

    const start = performance.now();
    let rafId = 0;

    // Hard watchdog ceiling so the preloader can never stall (ignored while pinned live)
    const ceilingId = window.setTimeout(() => {
      if (pinned) return;
      cancelAnimationFrame(rafId);
      markSeen();
      setDone(true);
    }, totalMs + 800);

    const tick = (now: number) => {
      const elapsedMs = now - start;
      const curDrawMs = Math.max(300, Math.min(8000, grainRef.current.drawMs ?? drawMs));
      const curHoldMs = Math.max(0, Math.min(4000, grainRef.current.holdMs ?? holdMs));
      const curExitMs = Math.max(100, Math.min(4000, grainRef.current.exitMs ?? exitMs));
      const curTotalMs = curDrawMs + curHoldMs + curExitMs;

      if (!pinned && elapsedMs >= curTotalMs) {
        window.clearTimeout(ceilingId);
        markSeen();
        setDone(true);
        return;
      }

      const p = pinned ? 1 : Math.min(1, elapsedMs / curDrawMs);
      const exitP =
        !pinned && elapsedMs > curDrawMs + curHoldMs
          ? Math.min(1, (elapsedMs - curDrawMs - curHoldMs) / curExitMs)
          : 0;
      if (exitP > 0) {
        document.documentElement.classList.remove("is-preloading");
        if (rootRef.current) {
          rootRef.current.dataset.exiting = "true";
        }
      }

      const useBrushWipe =
        grainRef.current.exitBrushWipe ?? DEFAULT_PRELOADER_GRAIN.exitBrushWipe;
      if (wipe && wipeCanvas) {
        if (exitP > 0 && useBrushWipe) {
          const wipeProgress = Math.max(0, Math.min(1, (exitP - 0.12) / 0.88));
          wipe.draw(PRELOADER_WIPE_OPTS, wipeProgress * wipeTotalSec, "reveal");
        } else {
          const wctx = wipeCanvas.getContext("2d");
          wctx?.clearRect(0, 0, wipeCanvas.width, wipeCanvas.height);
        }
      }

      if (topGrainRef.current) {
        const baseTopOpacity =
          grainRef.current.topGrainOpacity ?? DEFAULT_PRELOADER_GRAIN.topGrainOpacity;
        const topFade = exitP > 0 ? Math.max(0, 1 - exitP / 0.35) : 1;
        topGrainRef.current.style.setProperty(
          "--preloader-top-grain-opacity",
          String(baseTopOpacity * topFade),
        );
      }

      ctx.save();
      ctx.clearRect(0, 0, w, h);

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
        cassetteImg: null,
        bgImgs: readyBgImgs,
        grainSettings: grainRef.current,
        useBrushMask: false,
        showSoundbars: false,
        exitP,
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
      document.documentElement.classList.remove("is-preloading");
    };
  }, [pathname, done, pinned, replayNonce]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      id="site-cassette-preloader"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[200000] overflow-hidden"
    >
      <canvas
        ref={wipeCanvasRef}
        className="absolute inset-0 block h-full w-full"
      />
      <canvas ref={canvasRef} className="relative z-10 block h-full w-full" />
      {(topGrainUi.mode === "css-svg-dust" ||
        topGrainUi.mode === "css-webp-grain") && (
        <div
          ref={topGrainRef}
          aria-hidden="true"
          className={`preloader-top-grain ${
            topGrainUi.mode === "css-svg-dust"
              ? "preloader-top-grain--svg"
              : "preloader-top-grain--webp"
          }`}
          style={
            {
              "--preloader-top-grain-opacity": topGrainUi.opacity,
            } as React.CSSProperties
          }
        />
      )}
    </div>
  );
}
