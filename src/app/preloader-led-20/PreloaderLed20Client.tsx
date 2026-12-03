"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Maximize2,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  DEFAULT_PRELOADER_GRAIN,
  readPreloaderGrainSettings,
  renderBrushPreloaderFrame,
  renderKaishouTextLayer,
  type PreloaderGrainSettings,
} from "@/app/kaishou-brush-demo/brushRenderers";
import {
  DEFAULT_LED20_SETTINGS,
  LED20_STYLES,
  preloadLed20Textures,
  readLed20Settings,
  renderLed20Style,
  saveLed20Settings,
  type Led20Settings,
  type Led20StyleId,
  type Led20StyleMeta,
  type LedColorMode,
} from "./led20Renderers";

const COLOR_MODES: { id: LedColorMode; label: string }[] = [
  { id: "gradient", label: "Gradient" },
  { id: "solid", label: "Solid" },
  { id: "tri-band", label: "3-Band" },
];

let sharedBg1: HTMLImageElement | null = null;
let sharedBg2: HTMLImageElement | null = null;
let sharedTape: HTMLImageElement | null = null;

function ensureAssets() {
  if (typeof window === "undefined") return;
  preloadLed20Textures();
  if (!sharedBg1) {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/bg1.png";
    sharedBg1 = img;
  }
  if (!sharedBg2) {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/bg2.png";
    sharedBg2 = img;
  }
  if (!sharedTape) {
    const img = new Image();
    img.decoding = "async";
    img.src = "/images/preloader/cassette-tape-hero.jpg";
    sharedTape = img;
  }
}

function getReadyBgs(): HTMLImageElement[] {
  const list: HTMLImageElement[] = [];
  if (sharedBg1 && sharedBg1.complete && sharedBg1.naturalWidth > 0) list.push(sharedBg1);
  if (sharedBg2 && sharedBg2.complete && sharedBg2.naturalWidth > 0) list.push(sharedBg2);
  return list;
}

function getReadyTape(): HTMLImageElement | null {
  return sharedTape && sharedTape.complete && sharedTape.naturalWidth > 0 ? sharedTape : null;
}

interface LedCardProps {
  styleMeta: Led20StyleMeta;
  ledRef: React.RefObject<Led20Settings>;
  onExpand: (id: Led20StyleId) => void;
}

function LedCard({ styleMeta, ledRef, onExpand }: LedCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ensureAssets();
    const grain: PreloaderGrainSettings = readPreloaderGrainSettings();
    const textCanvas = document.createElement("canvas");
    const maskCanvas = document.createElement("canvas");

    let w = container.clientWidth || 420;
    let h = container.clientHeight || 236;
    let dpr = Math.min(1.5, window.devicePixelRatio || 1);

    const drawText = () => {
      renderKaishouTextLayer(textCanvas, w, h, dpr, {
        blurPx: grain.textBlurPx,
        gradTop: grain.textGradTop,
        gradBottom: grain.textGradBottom,
        gradTopAlpha: grain.textGradTopAlpha,
        gradBottomAlpha: grain.textGradBottomAlpha,
        gradStop: grain.textGradStop,
      });
    };

    const syncSize = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = container.clientWidth || 420;
      h = container.clientHeight || 236;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      maskCanvas.width = Math.round(w * dpr);
      maskCanvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawText();
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(drawText);
    }

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    const start = performance.now();
    const CYCLE = 3.2;
    let rafId = 0;

    const tick = (now: number) => {
      if (visibleRef.current) {
        const elapsed = (now - start) / 1000;
        const p = Math.min(1, (elapsed % CYCLE) / 2.2);

        ctx.clearRect(0, 0, w, h);
        renderBrushPreloaderFrame({
          ctx,
          textCanvas,
          maskCanvas,
          w,
          h,
          p,
          t: elapsed,
          conceptId: "letter-calligraphy",
          showCassette: false,
          cassetteImg: null,
          bgImgs: getReadyBgs(),
          grainSettings: grain,
          useBrushMask: false,
          showSoundbars: false,
        });
        renderLed20Style(styleMeta.id, ctx, w, h, p, elapsed, ledRef.current);
        renderBrushPreloaderFrame({
          ctx,
          textCanvas,
          maskCanvas,
          w,
          h,
          p,
          t: elapsed,
          conceptId: "letter-calligraphy",
          showCassette: true,
          cassetteImg: getReadyTape(),
          bgImgs: [],
          grainSettings: {
            ...grain,
            bgMode: "solid",
            bgColor: "transparent",
            bgOverlayOpacity: 0,
            textOpacity: 0,
          },
          useBrushMask: false,
          showSoundbars: false,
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
  }, [styleMeta.id, ledRef]);

  return (
    <article className="flex flex-col border border-[#9B7DFF]/25 bg-[#16121F]">
      <div
        ref={containerRef}
        onClick={() => onExpand(styleMeta.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onExpand(styleMeta.id);
          }
        }}
        className="relative aspect-video w-full cursor-pointer overflow-hidden bg-[#0B0912]"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
        <div className="pointer-events-none absolute top-2.5 right-2.5 flex items-center gap-1.5 bg-[#0B0912]/80 px-2 py-1 text-[10px] font-bold uppercase text-[#FFE11A]">
          <Maximize2 className="h-3 w-3" />
          <span>Full Screen</span>
        </div>
      </div>

      <div className="flex items-start justify-between gap-3 p-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#FFE11A]">{styleMeta.index}</span>
            <h2 className="font-heading text-lg uppercase text-[#F6F3FC]">{styleMeta.title}</h2>
          </div>
          <p className="text-xs leading-relaxed text-[#F6F3FC]/70">{styleMeta.tagline}</p>
        </div>
        {styleMeta.usesNanoBanana && (
          <span className="flex shrink-0 items-center gap-1 border border-[#FFE11A]/40 bg-[#FFE11A]/10 px-2 py-1 font-mono text-[10px] font-bold uppercase text-[#FFE11A]">
            <Sparkles className="h-3 w-3" />
            <span>Nano</span>
          </span>
        )}
      </div>
    </article>
  );
}

export default function PreloaderLed20Client() {
  const [activeId, setActiveId] = useState<Led20StyleId | null>(null);
  const [replayNonce, setReplayNonce] = useState(0);
  const [settings, setSettings] = useState<Led20Settings>(DEFAULT_LED20_SETTINGS);
  const [panelOpen, setPanelOpen] = useState(true);
  const [copied, setCopied] = useState(false);

  const fullCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ledRef = useRef<Led20Settings>(DEFAULT_LED20_SETTINGS);

  useEffect(() => {
    const initial = readLed20Settings();
    ledRef.current = initial;
    setSettings(initial);
  }, []);

  const updateSetting = <K extends keyof Led20Settings>(key: K, value: Led20Settings[K]) => {
    const next = { ...settings, [key]: value };
    ledRef.current = next;
    saveLed20Settings(next);
    setSettings(next);
  };

  const resetSettings = () => {
    ledRef.current = DEFAULT_LED20_SETTINGS;
    saveLed20Settings(DEFAULT_LED20_SETTINGS);
    setSettings(DEFAULT_LED20_SETTINGS);
  };

  const copySettings = () => {
    const payload = { style: activeId ?? "frosted-acrylic-diffuser", ...settings };
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  useEffect(() => {
    if (!activeId) return;
    const canvas = fullCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ensureAssets();
    const grain: PreloaderGrainSettings =
      typeof window !== "undefined" ? readPreloaderGrainSettings() : DEFAULT_PRELOADER_GRAIN;
    const textCanvas = document.createElement("canvas");
    const maskCanvas = document.createElement("canvas");

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const drawText = () => {
      renderKaishouTextLayer(textCanvas, w, h, dpr, {
        blurPx: grain.textBlurPx,
        gradTop: grain.textGradTop,
        gradBottom: grain.textGradBottom,
        gradTopAlpha: grain.textGradTopAlpha,
        gradBottomAlpha: grain.textGradBottomAlpha,
        gradStop: grain.textGradStop,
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
      drawText();
    };

    syncSize();
    window.addEventListener("resize", syncSize);
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(drawText);
    }

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      const p = Math.min(1, elapsed / 2.0);

      ctx.clearRect(0, 0, w, h);
      renderBrushPreloaderFrame({
        ctx,
        textCanvas,
        maskCanvas,
        w,
        h,
        p,
        t: elapsed,
        conceptId: "letter-calligraphy",
        showCassette: false,
        cassetteImg: null,
        bgImgs: getReadyBgs(),
        grainSettings: grain,
        useBrushMask: false,
        showSoundbars: false,
      });
      renderLed20Style(activeId, ctx, w, h, p, elapsed, ledRef.current);
      renderBrushPreloaderFrame({
        ctx,
        textCanvas,
        maskCanvas,
        w,
        h,
        p,
        t: elapsed,
        conceptId: "letter-calligraphy",
        showCassette: true,
        cassetteImg: getReadyTape(),
        bgImgs: [],
        grainSettings: {
          ...grain,
          bgMode: "solid",
          bgColor: "transparent",
          bgOverlayOpacity: 0,
          textOpacity: 0,
        },
        useBrushMask: false,
        showSoundbars: false,
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncSize);
    };
  }, [activeId, replayNonce]);

  const activeMeta = activeId
    ? LED20_STYLES.find((v) => v.id === activeId) ?? LED20_STYLES[0]
    : null;

  const stepActive = (delta: number) => {
    if (!activeId) return;
    const idx = LED20_STYLES.findIndex((v) => v.id === activeId);
    const nextIdx = (idx + delta + LED20_STYLES.length) % LED20_STYLES.length;
    setActiveId(LED20_STYLES[nextIdx].id);
    setReplayNonce((n) => n + 1);
  };

  return (
    <main className="relative min-h-screen w-full text-[#F6F3FC]">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-28">
        <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex flex-col gap-3">
            <h1 className="font-heading text-4xl tracking-tight uppercase md:text-6xl">
              20 Dark-Grain 80s LED Bar Styles
            </h1>
            <p className="max-w-2xl text-base text-[#F6F3FC]/75">
              Twenty moody 1980s stylings of your segmented LED soundbars tailored for black film
              grain — combining Nano Banana smoked glass, brushed rack metal, CRT phosphor, and
              16mm scratches with full live UI controls.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveId(LED20_STYLES[0].id);
              setReplayNonce((n) => n + 1);
            }}
            className="flex w-fit cursor-pointer items-center gap-2 bg-[#FFE11A] px-6 py-3.5 text-sm font-bold tracking-wider uppercase text-[#0B0912] hover:opacity-90"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Tour All 20 Full-Screen</span>
          </button>
        </header>

        <section
          id="led20-grid"
          aria-labelledby="led20-grid-heading"
          className="flex flex-col gap-6"
        >
          <h2 id="led20-grid-heading" className="sr-only">
            20 Dark-Grain 80s LED Bar Treatments
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {LED20_STYLES.map((styleMeta) => (
              <LedCard
                key={styleMeta.id}
                styleMeta={styleMeta}
                ledRef={ledRef}
                onExpand={(id) => {
                  setActiveId(id);
                  setReplayNonce((n) => n + 1);
                }}
              />
            ))}
          </div>
        </section>
      </div>

      {activeMeta &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[100000] h-dvh w-screen overflow-hidden bg-[#0B0912]">
            <canvas ref={fullCanvasRef} className="block h-full w-full" />

            <div className="fixed top-5 right-5 z-[100002] flex flex-wrap items-center gap-2 border border-[#9B7DFF]/35 bg-[#0B0912]/90 px-3 py-2 text-xs backdrop-blur-md">
              <button
                type="button"
                onClick={() => stepActive(-1)}
                title="Previous style"
                className="flex cursor-pointer items-center justify-center border border-[#9B7DFF]/30 bg-[#16121F] p-1.5 text-[#F6F3FC] hover:border-[#9B7DFF]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 font-mono text-xs font-bold uppercase text-[#FFE11A]">
                {activeMeta.index} / 20 — {activeMeta.title}
              </span>
              <button
                type="button"
                onClick={() => stepActive(1)}
                title="Next style"
                className="flex cursor-pointer items-center justify-center border border-[#9B7DFF]/30 bg-[#16121F] p-1.5 text-[#F6F3FC] hover:border-[#9B7DFF]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setPanelOpen((prev) => !prev)}
                className={`flex cursor-pointer items-center gap-1.5 px-3 py-1.5 font-bold uppercase ${
                  panelOpen
                    ? "bg-[#FFE11A] text-[#0B0912]"
                    : "border border-[#9B7DFF]/35 bg-[#16121F] text-[#F6F3FC]"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Controls</span>
              </button>

              <button
                type="button"
                onClick={() => setReplayNonce((n) => n + 1)}
                className="flex cursor-pointer items-center gap-1.5 bg-[#5B2EE6] px-3 py-1.5 font-bold uppercase text-[#F6F3FC]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveId(null)}
                title="Close full-screen"
                className="flex cursor-pointer items-center justify-center border border-[#9B7DFF]/30 bg-[#16121F] p-1.5 text-[#F6F3FC]/80 hover:text-[#F6F3FC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {panelOpen && (
              <div className="fixed top-20 right-5 z-[100002] flex max-h-[calc(100vh-6rem)] w-[300px] max-w-[calc(100vw-2.5rem)] flex-col gap-3.5 overflow-y-auto border border-[#9B7DFF]/35 bg-[#0B0912]/92 p-4 text-xs text-[#F6F3FC] shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-[#F6F3FC]/10 pb-2">
                  <span className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#FFE11A]">
                    80s LED Bar Controls
                  </span>
                  <button
                    type="button"
                    onClick={resetSettings}
                    className="flex cursor-pointer items-center gap-1 border border-[#9B7DFF]/30 bg-[#16121F] px-2 py-1 text-[10px] font-bold uppercase text-[#F6F3FC]/80 hover:text-[#F6F3FC]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-[#F6F3FC]/65">Color Style</span>
                  <div className="grid grid-cols-3 gap-1">
                    {COLOR_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updateSetting("colorMode", m.id)}
                        className={`cursor-pointer py-1.5 text-[10px] font-bold uppercase transition-colors ${
                          settings.colorMode === m.id
                            ? "bg-[#FFE11A] text-[#0B0912]"
                            : "border border-[#9B7DFF]/25 bg-[#16121F] text-[#F6F3FC]/80 hover:border-[#9B7DFF]"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {settings.colorMode === "solid" && (
                  <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/65">
                    <span>Solid Color</span>
                    <div className="flex items-center gap-2 border border-[#9B7DFF]/25 bg-[#16121F] px-2 py-1">
                      <input
                        type="color"
                        value={settings.solidColor}
                        onChange={(e) => updateSetting("solidColor", e.target.value)}
                        className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                      />
                      <span className="font-mono text-[11px] text-[#F6F3FC]">
                        {settings.solidColor}
                      </span>
                    </div>
                  </label>
                )}

                {settings.colorMode === "gradient" && (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/65">
                      <span>Top Color</span>
                      <div className="flex items-center gap-2 border border-[#9B7DFF]/25 bg-[#16121F] px-2 py-1">
                        <input
                          type="color"
                          value={settings.gradTop}
                          onChange={(e) => updateSetting("gradTop", e.target.value)}
                          className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-[11px] text-[#F6F3FC]">
                          {settings.gradTop}
                        </span>
                      </div>
                    </label>
                    <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/65">
                      <span>Bottom Color</span>
                      <div className="flex items-center gap-2 border border-[#9B7DFF]/25 bg-[#16121F] px-2 py-1">
                        <input
                          type="color"
                          value={settings.gradBottom}
                          onChange={(e) => updateSetting("gradBottom", e.target.value)}
                          className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-[11px] text-[#F6F3FC]">
                          {settings.gradBottom}
                        </span>
                      </div>
                    </label>
                  </div>
                )}

                <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/75">
                  <div className="flex justify-between">
                    <span>Bar Opacity</span>
                    <span className="font-mono text-[#FFE11A]">
                      {Math.round(settings.opacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.6}
                    step={0.01}
                    value={settings.opacity}
                    onChange={(e) => updateSetting("opacity", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/75">
                  <div className="flex justify-between">
                    <span>Blur</span>
                    <span className="font-mono text-[#FFE11A]">{settings.blurPx}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={28}
                    step={1}
                    value={settings.blurPx}
                    onChange={(e) => updateSetting("blurPx", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/75">
                  <div className="flex justify-between">
                    <span>Nano Texture Intensity</span>
                    <span className="font-mono text-[#FFE11A]">
                      {Math.round(settings.textureOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={settings.textureOpacity}
                    onChange={(e) => updateSetting("textureOpacity", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/75">
                  <div className="flex justify-between">
                    <span>Columns</span>
                    <span className="font-mono text-[#FFE11A]">{settings.bars}</span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={48}
                    step={2}
                    value={settings.bars}
                    onChange={(e) => updateSetting("bars", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/75">
                  <div className="flex justify-between">
                    <span>Height</span>
                    <span className="font-mono text-[#FFE11A]">
                      {Math.round(settings.heightPct * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.25}
                    max={1}
                    step={0.01}
                    value={settings.heightPct}
                    onChange={(e) => updateSetting("heightPct", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/75">
                  <div className="flex justify-between">
                    <span>Pulse Speed</span>
                    <span className="font-mono text-[#FFE11A]">{settings.speed.toFixed(1)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={2.5}
                    step={0.1}
                    value={settings.speed}
                    onChange={(e) => updateSetting("speed", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <button
                  type="button"
                  onClick={copySettings}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 bg-[#5B2EE6] py-2 text-xs font-bold uppercase text-[#F6F3FC] hover:opacity-90"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied LED Settings</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy LED Settings</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>,
          document.body,
        )}
    </main>
  );
}

