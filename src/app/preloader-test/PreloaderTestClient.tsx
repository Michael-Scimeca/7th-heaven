"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, Check, Copy, Maximize2, Pause, Play, RotateCcw, X } from "lucide-react";
import {
  DEFAULT_PRELOADER_GRAIN,
  PRELOADER_GRAIN_EVENT,
  readPreloaderGrainSettings,
  renderBrushPreloaderFrame,
  renderKaishouTextLayer,
  savePreloaderGrainSettings,
  type GlideEaseMode,
  type PreloaderGrainSettings,
} from "@/app/kaishou-brush-demo/brushRenderers";

const GLIDE_EASES: { id: GlideEaseMode; label: string }[] = [
  { id: "expo", label: "Silk Expo" },
  { id: "quart", label: "Quart Out" },
  { id: "cubic", label: "Cubic Out" },
  { id: "back", label: "Spring Overshoot" },
  { id: "linear", label: "Linear" },
];

const DURATION_PRESETS = [
  { label: "Fast (1.2s)", ms: 1200 },
  { label: "Standard (1.75s)", ms: 1750 },
  { label: "Cinematic (2.8s)", ms: 2800 },
  { label: "Slow-Mo (4.5s)", ms: 4500 },
];

const LIVE_ROUTES = [
  { label: "Home Page", href: "/" },
  { label: "Music", href: "/music" },
  { label: "Band", href: "/about" },
  { label: "Merch", href: "/merch" },
];

let cachedBg1: HTMLImageElement | null = null;
let cachedBg2: HTMLImageElement | null = null;
let cachedTape: HTMLImageElement | null = null;

function ensureAssets() {
  if (typeof window === "undefined") return;
  if (!cachedBg1) {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/bg1.png";
    cachedBg1 = img;
  }
  if (!cachedBg2) {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/bg2.png";
    cachedBg2 = img;
  }
  if (!cachedTape) {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/preloader/cassette-tape-hero.jpg";
    cachedTape = img;
  }
}

export default function PreloaderTestClient() {
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [settings, setSettings] = useState<PreloaderGrainSettings>(DEFAULT_PRELOADER_GRAIN);
  const [copiedGlide, setCopiedGlide] = useState(false);
  const [durationMs, setDurationMs] = useState(1750);
  const [paused, setPaused] = useState(false);
  const [scrubProgress, setScrubProgress] = useState<number | null>(null);
  const [runNonce, setRunNonce] = useState(0);
  const [livePercent, setLivePercent] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const grainRef = useRef<PreloaderGrainSettings>(DEFAULT_PRELOADER_GRAIN);
  const pausedRef = useRef(paused);
  const scrubRef = useRef<number | null>(scrubProgress);
  const durationRef = useRef(durationMs);

  useEffect(() => {
    const initial = readPreloaderGrainSettings();
    grainRef.current = initial;
    setSettings(initial);
  }, []);

  const updateGlide = <K extends keyof PreloaderGrainSettings>(
    key: K,
    value: PreloaderGrainSettings[K],
  ) => {
    const next = { ...settings, [key]: value };
    grainRef.current = next;
    savePreloaderGrainSettings(next);
    setSettings(next);
  };

  const resetGlide = () => {
    const next: PreloaderGrainSettings = {
      ...settings,
      glideFromX: DEFAULT_PRELOADER_GRAIN.glideFromX,
      glideFromY: DEFAULT_PRELOADER_GRAIN.glideFromY,
      glideAngleDeg: DEFAULT_PRELOADER_GRAIN.glideAngleDeg,
      glideStartScale: DEFAULT_PRELOADER_GRAIN.glideStartScale,
      glideDelay: DEFAULT_PRELOADER_GRAIN.glideDelay,
      glideDuration: DEFAULT_PRELOADER_GRAIN.glideDuration,
      glideEase: DEFAULT_PRELOADER_GRAIN.glideEase,
    };
    grainRef.current = next;
    savePreloaderGrainSettings(next);
    setSettings(next);
  };

  const handleCopyGlide = () => {
    const payload = {
      glideFromX: settings.glideFromX,
      glideFromY: settings.glideFromY,
      glideAngleDeg: settings.glideAngleDeg,
      glideStartScale: settings.glideStartScale,
      glideDelay: settings.glideDelay,
      glideDuration: settings.glideDuration,
      glideEase: settings.glideEase,
    };
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    }
    setCopiedGlide(true);
    window.setTimeout(() => setCopiedGlide(false), 1600);
  };

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    scrubRef.current = scrubProgress;
  }, [scrubProgress]);

  useEffect(() => {
    durationRef.current = durationMs;
  }, [durationMs]);

  useEffect(() => {
    if (!overlayOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ensureAssets();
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
      const textChanged =
        next.textBlurPx !== prev.textBlurPx ||
        next.textGradTop !== prev.textGradTop ||
        next.textGradBottom !== prev.textGradBottom ||
        next.textGradTopAlpha !== prev.textGradTopAlpha ||
        next.textGradBottomAlpha !== prev.textGradBottomAlpha ||
        next.textGradStop !== prev.textGradStop;
      grainRef.current = next;
      if (textChanged) drawTextLayer(next);
    };
    window.addEventListener(PRELOADER_GRAIN_EVENT, onGrainChange);

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        drawTextLayer(grainRef.current);
      });
    }

    const HOLD_MS = 280;
    const EXIT_MS = 480;
    let lastTs = performance.now();
    let elapsedMs = 0;
    let clockSeconds = 0;
    let rafId = 0;
    let lastReportedPct = -1;

    const tick = (now: number) => {
      const dtMs = Math.min(64, now - lastTs);
      lastTs = now;
      clockSeconds += dtMs / 1000;

      const activeDuration = durationRef.current;
      const manualP = scrubRef.current;

      let p = 0;
      let exitP = 0;

      if (manualP !== null) {
        p = manualP;
        exitP = 0;
      } else {
        if (!pausedRef.current) {
          elapsedMs += dtMs;
        }
        const totalMs = activeDuration + HOLD_MS + EXIT_MS;
        if (elapsedMs >= totalMs) {
          setLivePercent(100);
          setOverlayOpen(false);
          return;
        }
        p = Math.min(1, elapsedMs / activeDuration);
        exitP =
          elapsedMs > activeDuration + HOLD_MS
            ? Math.min(1, (elapsedMs - activeDuration - HOLD_MS) / EXIT_MS)
            : 0;
      }

      const pct = Math.round(p * 100);
      if (pct !== lastReportedPct) {
        lastReportedPct = pct;
        setLivePercent(pct);
      }

      const easeExit = exitP < 0.5 ? 2 * exitP * exitP : 1 - Math.pow(-2 * exitP + 2, 2) / 2;

      ctx.save();
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 1 - easeExit;

      const readyBgs: HTMLImageElement[] = [];
      if (cachedBg1 && cachedBg1.complete && cachedBg1.naturalWidth > 0) readyBgs.push(cachedBg1);
      if (cachedBg2 && cachedBg2.complete && cachedBg2.naturalWidth > 0) readyBgs.push(cachedBg2);

      renderBrushPreloaderFrame({
        ctx,
        textCanvas,
        maskCanvas,
        w,
        h,
        p,
        t: clockSeconds,
        conceptId: "letter-calligraphy",
        showCassette: true,
        cassetteImg:
          cachedTape && cachedTape.complete && cachedTape.naturalWidth > 0 ? cachedTape : null,
        bgImgs: readyBgs,
        grainSettings: grainRef.current,
        useBrushMask: false,
      });

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncSize);
      window.removeEventListener(PRELOADER_GRAIN_EVENT, onGrainChange);
    };
  }, [overlayOpen, runNonce]);

  const launchFullScreen = () => {
    setScrubProgress(null);
    setPaused(false);
    setLivePercent(0);
    setOverlayOpen(true);
    setRunNonce((n) => n + 1);
  };

  const launchScrubInspect = () => {
    setScrubProgress(0.5);
    setPaused(true);
    setLivePercent(50);
    setOverlayOpen(true);
    setRunNonce((n) => n + 1);
  };

  return (
    <main className="relative min-h-screen w-full text-[#F6F3FC]">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-28">
        <header className="flex flex-col gap-4">
          <h1 className="font-heading text-4xl tracking-tight uppercase md:text-6xl">
            Live Preloader Test
          </h1>
          <p className="max-w-2xl text-base text-[#F6F3FC]/75">
            Run the full-viewport 7th Heaven cassette preloader directly over this page to test
            real-world timing, film grain, cassette slide-in, and exit reveal — or scrub any frame
            live.
          </p>
        </header>

        {/* Primary Launch Controls */}
        <section
          id="preloader-launcher"
          aria-labelledby="preloader-launcher-heading"
          className="flex flex-col gap-6 border border-[#9B7DFF]/25 bg-[#16121F] p-6 md:p-8"
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex flex-col gap-1">
              <h2
                id="preloader-launcher-heading"
                className="font-heading text-2xl uppercase text-[#9B7DFF]"
              >
                Full-Viewport Playback
              </h2>
              <p className="text-sm text-[#F6F3FC]/70">
                Launches at 100vw × 100vh with your locked-in grain, gradient, spinning reels, and
                loading bar, then reveals this page underneath.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={launchFullScreen}
                className="flex cursor-pointer items-center gap-2 bg-[#FFE11A] px-6 py-3.5 text-sm font-bold tracking-wider uppercase text-[#0B0912] transition-opacity hover:opacity-90"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Run Full-Screen Preloader</span>
              </button>
              <button
                type="button"
                onClick={launchScrubInspect}
                className="flex cursor-pointer items-center gap-2 bg-[#5B2EE6] px-5 py-3.5 text-sm font-bold tracking-wider uppercase text-[#F6F3FC] transition-opacity hover:opacity-90"
              >
                <Maximize2 className="h-4 w-4" />
                <span>Inspect &amp; Scrub Live</span>
              </button>
              <Link
                href="/preloader-80s-20"
                className="flex items-center gap-2 border border-[#FFE11A] bg-[#0B0912] px-5 py-3.5 text-sm font-bold tracking-wider uppercase text-[#FFE11A] transition-colors hover:bg-[#FFE11A] hover:text-[#0B0912]"
              >
                <span>Open All 20 80s Versions</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Speed Presets */}
          <div className="flex flex-col gap-2 border-t border-[#F6F3FC]/10 pt-6">
            <span className="text-xs font-bold tracking-wider uppercase text-[#F6F3FC]/65">
              Load Duration
            </span>
            <div className="flex flex-wrap gap-2">
              {DURATION_PRESETS.map((preset) => (
                <button
                  key={preset.ms}
                  type="button"
                  onClick={() => setDurationMs(preset.ms)}
                  className={`cursor-pointer px-4 py-2 text-xs font-bold tracking-wider uppercase transition-colors ${
                    durationMs === preset.ms
                      ? "bg-[#FFE11A] text-[#0B0912]"
                      : "border border-[#9B7DFF]/30 bg-[#0B0912] text-[#F6F3FC]/80 hover:border-[#9B7DFF]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Cassette Glide Controls */}
        <section
          id="glide-controls"
          aria-labelledby="glide-controls-heading"
          className="flex flex-col gap-6 border border-[#9B7DFF]/25 bg-[#16121F] p-6 md:p-8"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <h2
                id="glide-controls-heading"
                className="font-heading text-2xl uppercase text-[#9B7DFF]"
              >
                Cassette Glide Controls
              </h2>
              <p className="text-sm text-[#F6F3FC]/70">
                Dial in the exact starting position, tilt angle, scale, timing, and easing curve.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={resetGlide}
                className="flex cursor-pointer items-center gap-1.5 border border-[#9B7DFF]/30 bg-[#0B0912] px-4 py-2 text-xs font-bold uppercase text-[#F6F3FC]/85 hover:border-[#9B7DFF]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Glide</span>
              </button>
              <button
                type="button"
                onClick={handleCopyGlide}
                className="flex cursor-pointer items-center gap-1.5 bg-[#5B2EE6] px-4 py-2 text-xs font-bold uppercase text-[#F6F3FC] hover:opacity-90"
              >
                {copiedGlide ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedGlide ? "Copied Glide JSON" : "Copy Glide Settings"}</span>
              </button>
            </div>
          </div>

          {/* Easing Curve Selector */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold tracking-wider uppercase text-[#F6F3FC]/65">
              Easing Curve
            </span>
            <div className="flex flex-wrap gap-2">
              {GLIDE_EASES.map((ease) => (
                <button
                  key={ease.id}
                  type="button"
                  onClick={() => updateGlide("glideEase", ease.id)}
                  className={`cursor-pointer px-4 py-2 text-xs font-bold uppercase transition-colors ${
                    settings.glideEase === ease.id
                      ? "bg-[#FFE11A] text-[#0B0912]"
                      : "border border-[#9B7DFF]/30 bg-[#0B0912] text-[#F6F3FC]/80 hover:border-[#9B7DFF]"
                  }`}
                >
                  {ease.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders Grid */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            <label className="flex flex-col gap-1.5 text-xs text-[#F6F3FC]/75">
              <div className="flex justify-between">
                <span>Start X Offset (Left ↔ Right)</span>
                <span className="font-mono text-[#FFE11A]">
                  {Math.round(settings.glideFromX * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.02}
                value={settings.glideFromX}
                onChange={(e) => updateGlide("glideFromX", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#F6F3FC]/75">
              <div className="flex justify-between">
                <span>Start Y Offset (Top ↔ Bottom)</span>
                <span className="font-mono text-[#FFE11A]">
                  {Math.round(settings.glideFromY * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.02}
                value={settings.glideFromY}
                onChange={(e) => updateGlide("glideFromY", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#F6F3FC]/75">
              <div className="flex justify-between">
                <span>Start Tilt Angle</span>
                <span className="font-mono text-[#FFE11A]">{settings.glideAngleDeg}°</span>
              </div>
              <input
                type="range"
                min={-60}
                max={60}
                step={1}
                value={settings.glideAngleDeg}
                onChange={(e) => updateGlide("glideAngleDeg", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#F6F3FC]/75">
              <div className="flex justify-between">
                <span>Start Scale</span>
                <span className="font-mono text-[#FFE11A]">
                  {settings.glideStartScale.toFixed(2)}×
                </span>
              </div>
              <input
                type="range"
                min={0.3}
                max={1.8}
                step={0.05}
                value={settings.glideStartScale}
                onChange={(e) => updateGlide("glideStartScale", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#F6F3FC]/75">
              <div className="flex justify-between">
                <span>Glide Start Delay</span>
                <span className="font-mono text-[#FFE11A]">
                  {Math.round(settings.glideDelay * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={0.5}
                step={0.02}
                value={settings.glideDelay}
                onChange={(e) => updateGlide("glideDelay", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs text-[#F6F3FC]/75">
              <div className="flex justify-between">
                <span>Glide Duration</span>
                <span className="font-mono text-[#FFE11A]">
                  {Math.round(settings.glideDuration * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.15}
                max={0.85}
                step={0.02}
                value={settings.glideDuration}
                onChange={(e) => updateGlide("glideDuration", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </label>
          </div>
        </section>

        {/* Simulated Site Landing Content Underneath (revealed when preloader exits) */}
        <section
          id="reveal-target"
          aria-labelledby="reveal-target-heading"
          className="flex flex-col gap-6 border border-[#9B7DFF]/20 bg-[#16121F]/70 p-6 md:p-8"
        >
          <h2
            id="reveal-target-heading"
            className="font-heading text-2xl uppercase text-[#F6F3FC]"
          >
            Test Full Reload on Live Site Pages
          </h2>
          <p className="text-sm text-[#F6F3FC]/70">
            Click any link below to trigger a full page load and watch the real site preloader play
            into that route.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {LIVE_ROUTES.map((route) => (
              <a
                key={route.href}
                href={route.href}
                className="flex items-center justify-between bg-[#5B2EE6] px-5 py-4 text-sm font-bold tracking-wider uppercase text-[#F6F3FC] transition-opacity hover:opacity-90"
              >
                <span>{route.label}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            ))}
          </div>
        </section>
      </div>

      {/* Full-Screen Live Test Overlay — portaled to document.body for exact 100vw x 100dvh */}
      {overlayOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[100000] h-dvh w-screen overflow-hidden bg-[#0B0912]">
            <canvas ref={canvasRef} className="block h-full w-full" />

            {/* Floating Minimal Playback / Scrub Bar (top-right, stays out of the way) */}
            <div className="fixed top-5 right-5 z-[100002] flex flex-wrap items-center gap-2 border border-[#9B7DFF]/30 bg-[#0B0912]/90 px-3 py-2 text-xs backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  if (scrubProgress !== null) {
                    launchFullScreen();
                  } else {
                    setPaused((p) => !p);
                  }
                }}
                className="flex cursor-pointer items-center gap-1.5 bg-[#5B2EE6] px-3 py-1.5 font-bold uppercase text-[#F6F3FC]"
              >
                {paused || scrubProgress !== null ? (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Play</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={launchFullScreen}
                className="flex cursor-pointer items-center gap-1.5 bg-[#FFE11A] px-3 py-1.5 font-bold uppercase text-[#0B0912]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay</span>
              </button>

              <label className="flex items-center gap-2 px-2 text-[#F6F3FC]/80">
                <span className="font-mono text-[11px] uppercase">Scrub</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={scrubProgress ?? livePercent / 100}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setScrubProgress(val);
                    setPaused(true);
                  }}
                  className="w-28 accent-[#FFE11A]"
                />
                <span className="w-9 font-mono text-[11px] text-[#FFE11A]">{livePercent}%</span>
              </label>

              <button
                type="button"
                onClick={() => setOverlayOpen(false)}
                title="Close full-screen test"
                className="flex cursor-pointer items-center justify-center border border-[#9B7DFF]/30 bg-[#16121F] p-1.5 text-[#F6F3FC]/80 hover:text-[#F6F3FC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </main>
  );
}

