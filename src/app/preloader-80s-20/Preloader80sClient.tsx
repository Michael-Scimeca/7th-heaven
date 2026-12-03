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
  DEFAULT_SPECTRUM_EQ,
  PRELOADER_80S_VERSIONS,
  preload80sNanoBananaAssets,
  readSpectrumEqSettings,
  renderPreloader80sLayer,
  saveSpectrumEqSettings,
  type Preloader80sVersionId,
  type Preloader80sVersionMeta,
  type SpectrumEqColorMode,
  type SpectrumEqSettings,
} from "./preloader80sEffects";

const EQ_COLOR_MODES: { id: SpectrumEqColorMode; label: string }[] = [
  { id: "tri-band", label: "3-Band" },
  { id: "gradient", label: "Gradient" },
  { id: "solid", label: "Solid" },
];

let sharedBg1: HTMLImageElement | null = null;
let sharedBg2: HTMLImageElement | null = null;
let sharedTape: HTMLImageElement | null = null;

function ensureBaseAssets() {
  if (typeof window === "undefined") return;
  preload80sNanoBananaAssets();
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

interface VersionCardCanvasProps {
  version: Preloader80sVersionMeta;
  onExpand: (id: Preloader80sVersionId) => void;
}

function VersionCardCanvas({ version, onExpand }: VersionCardCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ensureBaseAssets();
    const settings: PreloaderGrainSettings = readPreloaderGrainSettings();
    const textCanvas = document.createElement("canvas");
    const maskCanvas = document.createElement("canvas");

    let w = container.clientWidth || 420;
    let h = container.clientHeight || 236;
    let dpr = Math.min(1.5, window.devicePixelRatio || 1);

    const drawText = () => {
      renderKaishouTextLayer(textCanvas, w, h, dpr, {
        blurPx: settings.textBlurPx,
        gradTop: settings.textGradTop,
        gradBottom: settings.textGradBottom,
        gradTopAlpha: settings.textGradTopAlpha,
        gradBottomAlpha: settings.textGradBottomAlpha,
        gradStop: settings.textGradStop,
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
        const cycleT = elapsed % CYCLE;
        const p = Math.min(1, cycleT / 2.2);

        ctx.clearRect(0, 0, w, h);
        // Base frame without cassette so we can sandwich the 80s back layer behind the cassette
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
          grainSettings: settings,
          useBrushMask: false,
          showSoundbars: false,
        });
        renderPreloader80sLayer(version.id, "back", ctx, w, h, p, elapsed);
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
          grainSettings: { ...settings, bgMode: "solid", bgColor: "transparent", bgOverlayOpacity: 0, textOpacity: 0 },
          useBrushMask: false,
          showSoundbars: false,
        });
        renderPreloader80sLayer(version.id, "front", ctx, w, h, p, elapsed);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [version.id]);

  return (
    <article className="flex flex-col border border-[#9B7DFF]/25 bg-[#16121F]">
      <div
        ref={containerRef}
        onClick={() => onExpand(version.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onExpand(version.id);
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
            <span className="font-mono text-xs font-bold text-[#FFE11A]">{version.index}</span>
            <h2 className="font-heading text-lg uppercase text-[#F6F3FC]">{version.title}</h2>
          </div>
          <p className="text-xs leading-relaxed text-[#F6F3FC]/70">{version.tagline}</p>
        </div>
        {version.isBrushTransition && (
          <span className="flex shrink-0 items-center gap-1 border border-[#9B7DFF]/50 bg-[#5B2EE6]/25 px-2 py-1 font-mono text-[10px] font-bold uppercase text-[#9B7DFF]">
            <span>Brush</span>
          </span>
        )}
        {version.usesNanoBanana && (
          <span className="flex shrink-0 items-center gap-1 border border-[#FFE11A]/40 bg-[#FFE11A]/10 px-2 py-1 font-mono text-[10px] font-bold uppercase text-[#FFE11A]">
            <Sparkles className="h-3 w-3" />
            <span>Nano</span>
          </span>
        )}
      </div>
    </article>
  );
}

export default function Preloader80sClient() {
  const [activeId, setActiveId] = useState<Preloader80sVersionId | null>(null);
  const [filter, setFilter] = useState<"all" | "80s" | "brush">("all");
  const [replayNonce, setReplayNonce] = useState(0);
  const [eqSettings, setEqSettings] = useState<SpectrumEqSettings>(DEFAULT_SPECTRUM_EQ);
  const [eqPanelOpen, setEqPanelOpen] = useState(true);
  const [copiedEq, setCopiedEq] = useState(false);
  const fullCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const eqRef = useRef<SpectrumEqSettings>(DEFAULT_SPECTRUM_EQ);

  useEffect(() => {
    const initial = readSpectrumEqSettings();
    eqRef.current = initial;
    setEqSettings(initial);
  }, []);

  const updateEq = <K extends keyof SpectrumEqSettings>(key: K, value: SpectrumEqSettings[K]) => {
    const next = { ...eqSettings, [key]: value };
    eqRef.current = next;
    saveSpectrumEqSettings(next);
    setEqSettings(next);
  };

  const resetEq = () => {
    eqRef.current = DEFAULT_SPECTRUM_EQ;
    saveSpectrumEqSettings(DEFAULT_SPECTRUM_EQ);
    setEqSettings(DEFAULT_SPECTRUM_EQ);
  };

  const copyEq = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(JSON.stringify(eqSettings, null, 2));
    }
    setCopiedEq(true);
    window.setTimeout(() => setCopiedEq(false), 1600);
  };

  useEffect(() => {
    if (!activeId) return;
    const canvas = fullCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ensureBaseAssets();
    const settings: PreloaderGrainSettings =
      typeof window !== "undefined" ? readPreloaderGrainSettings() : DEFAULT_PRELOADER_GRAIN;
    const textCanvas = document.createElement("canvas");
    const maskCanvas = document.createElement("canvas");

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const drawText = () => {
      renderKaishouTextLayer(textCanvas, w, h, dpr, {
        blurPx: settings.textBlurPx,
        gradTop: settings.textGradTop,
        gradBottom: settings.textGradBottom,
        gradTopAlpha: settings.textGradTopAlpha,
        gradBottomAlpha: settings.textGradBottomAlpha,
        gradStop: settings.textGradStop,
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
        grainSettings: settings,
        useBrushMask: false,
      });
      renderPreloader80sLayer(activeId, "back", ctx, w, h, p, elapsed, eqRef.current);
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
        grainSettings: { ...settings, bgMode: "solid", bgColor: "transparent", bgOverlayOpacity: 0, textOpacity: 0 },
        useBrushMask: false,
      });
      renderPreloader80sLayer(activeId, "front", ctx, w, h, p, elapsed, eqRef.current);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncSize);
    };
  }, [activeId, replayNonce]);

  const activeMeta = activeId
    ? PRELOADER_80S_VERSIONS.find((v) => v.id === activeId) ?? PRELOADER_80S_VERSIONS[0]
    : null;

  const stepActive = (delta: number) => {
    if (!activeId) return;
    const idx = PRELOADER_80S_VERSIONS.findIndex((v) => v.id === activeId);
    const nextIdx =
      (idx + delta + PRELOADER_80S_VERSIONS.length) % PRELOADER_80S_VERSIONS.length;
    setActiveId(PRELOADER_80S_VERSIONS[nextIdx].id);
    setReplayNonce((n) => n + 1);
  };

  const filteredVersions = PRELOADER_80S_VERSIONS.filter((v) => {
    if (filter === "brush") return Boolean(v.isBrushTransition);
    if (filter === "80s") return !v.isBrushTransition;
    return true;
  });

  return (
    <main className="relative min-h-screen w-full text-[#F6F3FC]">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-28">
        <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex flex-col gap-3">
            <h1 className="font-heading text-4xl tracking-tight uppercase md:text-6xl">
              30 80s &amp; Brush Preloader Versions
            </h1>
            <p className="max-w-2xl text-base text-[#F6F3FC]/75">
              Twenty HTML5 Canvas + Nano Banana 80s visual upgrades plus ten two-tone gold &amp;
              violet Canvas brush transition reveals. Click any card to preview it full-screen.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveId(filteredVersions[0]?.id ?? PRELOADER_80S_VERSIONS[0].id);
              setReplayNonce((n) => n + 1);
            }}
            className="flex w-fit cursor-pointer items-center gap-2 bg-[#FFE11A] px-6 py-3.5 text-sm font-bold tracking-wider uppercase text-[#0B0912] hover:opacity-90"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Tour Full-Screen</span>
          </button>
        </header>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: "All 30 Versions" },
              { id: "brush", label: "10 Brush Transitions (21–30)" },
              { id: "80s", label: "20 80s Visuals (01–20)" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`cursor-pointer px-4 py-2 text-xs font-bold tracking-wider uppercase transition-colors ${
                filter === tab.id
                  ? "bg-[#FFE11A] text-[#0B0912]"
                  : "border border-[#9B7DFF]/30 bg-[#16121F] text-[#F6F3FC]/80 hover:border-[#9B7DFF]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <section
          id="versions-grid"
          aria-labelledby="versions-grid-heading"
          className="flex flex-col gap-6"
        >
          <h2 id="versions-grid-heading" className="sr-only">
            30 80s and Brush Preloader Concepts
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredVersions.map((version) => (
              <VersionCardCanvas
                key={version.id}
                version={version}
                onExpand={(id) => {
                  setActiveId(id);
                  setReplayNonce((n) => n + 1);
                }}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Full-Screen Live Preview Modal — portaled to document.body so it is always exact 100vw x 100dvh */}
      {activeMeta &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[100000] h-dvh w-screen overflow-hidden bg-transparent">
            <canvas ref={fullCanvasRef} className="block h-full w-full" />

            <div className="fixed top-5 right-5 z-[100002] flex flex-wrap items-center gap-2 border border-[#9B7DFF]/35 bg-[#0B0912]/90 px-3 py-2 text-xs backdrop-blur-md">
              <button
                type="button"
                onClick={() => stepActive(-1)}
                title="Previous version"
                className="flex cursor-pointer items-center justify-center border border-[#9B7DFF]/30 bg-[#16121F] p-1.5 text-[#F6F3FC] hover:border-[#9B7DFF]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 font-mono text-xs font-bold uppercase text-[#FFE11A]">
                {activeMeta.index} / {PRELOADER_80S_VERSIONS.length} — {activeMeta.title}
              </span>
              <button
                type="button"
                onClick={() => stepActive(1)}
                title="Next version"
                className="flex cursor-pointer items-center justify-center border border-[#9B7DFF]/30 bg-[#16121F] p-1.5 text-[#F6F3FC] hover:border-[#9B7DFF]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {(activeMeta.id === "boombox-spectrum-eq" ||
                activeMeta.id === "ultimate-80s-mashup") && (
                <button
                  type="button"
                  onClick={() => setEqPanelOpen((prev) => !prev)}
                  className={`flex cursor-pointer items-center gap-1.5 px-3 py-1.5 font-bold uppercase ${
                    eqPanelOpen
                      ? "bg-[#FFE11A] text-[#0B0912]"
                      : "border border-[#9B7DFF]/35 bg-[#16121F] text-[#F6F3FC]"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>EQ Controls</span>
                </button>
              )}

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

            {/* Live Spectrum EQ Controls Drawer */}
            {eqPanelOpen &&
              (activeMeta.id === "boombox-spectrum-eq" ||
                activeMeta.id === "ultimate-80s-mashup") && (
                <div className="fixed top-20 right-5 z-[100002] flex w-[300px] max-w-[calc(100vw-2.5rem)] flex-col gap-3.5 border border-[#9B7DFF]/35 bg-[#0B0912]/92 p-4 text-xs text-[#F6F3FC] shadow-2xl backdrop-blur-xl">
                  <div className="flex items-center justify-between border-b border-[#F6F3FC]/10 pb-2">
                    <span className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#FFE11A]">
                      Spectrum EQ Controls
                    </span>
                    <button
                      type="button"
                      onClick={resetEq}
                      title="Reset EQ"
                      className="flex cursor-pointer items-center gap-1 border border-[#9B7DFF]/30 bg-[#16121F] px-2 py-1 text-[10px] font-bold uppercase text-[#F6F3FC]/80 hover:text-[#F6F3FC]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                  </div>

                  {/* Color Mode: 3-Band | Gradient | Solid */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] text-[#F6F3FC]/65">Color Style</span>
                    <div className="grid grid-cols-3 gap-1">
                      {EQ_COLOR_MODES.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updateEq("colorMode", m.id)}
                          className={`cursor-pointer py-1.5 text-[10px] font-bold uppercase transition-colors ${
                            eqSettings.colorMode === m.id
                              ? "bg-[#FFE11A] text-[#0B0912]"
                              : "border border-[#9B7DFF]/25 bg-[#16121F] text-[#F6F3FC]/80 hover:border-[#9B7DFF]"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Solid Color Picker */}
                  {eqSettings.colorMode === "solid" && (
                    <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/65">
                      <span>Solid Color</span>
                      <div className="flex items-center gap-2 border border-[#9B7DFF]/25 bg-[#16121F] px-2 py-1">
                        <input
                          type="color"
                          value={eqSettings.solidColor}
                          onChange={(e) => updateEq("solidColor", e.target.value)}
                          className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-[11px] text-[#F6F3FC]">
                          {eqSettings.solidColor}
                        </span>
                      </div>
                    </label>
                  )}

                  {/* Gradient Top & Bottom Color Pickers */}
                  {eqSettings.colorMode === "gradient" && (
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/65">
                        <span>Top Color</span>
                        <div className="flex items-center gap-2 border border-[#9B7DFF]/25 bg-[#16121F] px-2 py-1">
                          <input
                            type="color"
                            value={eqSettings.gradTop}
                            onChange={(e) => updateEq("gradTop", e.target.value)}
                            className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                          />
                          <span className="font-mono text-[11px] text-[#F6F3FC]">
                            {eqSettings.gradTop}
                          </span>
                        </div>
                      </label>
                      <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/65">
                        <span>Bottom Color</span>
                        <div className="flex items-center gap-2 border border-[#9B7DFF]/25 bg-[#16121F] px-2 py-1">
                          <input
                            type="color"
                            value={eqSettings.gradBottom}
                            onChange={(e) => updateEq("gradBottom", e.target.value)}
                            className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                          />
                          <span className="font-mono text-[11px] text-[#F6F3FC]">
                            {eqSettings.gradBottom}
                          </span>
                        </div>
                      </label>
                    </div>
                  )}

                  {/* Opacity */}
                  <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/75">
                    <div className="flex justify-between">
                      <span>Opacity</span>
                      <span className="font-mono text-[#FFE11A]">
                        {Math.round(eqSettings.opacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={eqSettings.opacity}
                      onChange={(e) => updateEq("opacity", Number(e.target.value))}
                      className="w-full accent-[#FFE11A]"
                    />
                  </label>

                  {/* Blur */}
                  <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/75">
                    <div className="flex justify-between">
                      <span>Blur</span>
                      <span className="font-mono text-[#FFE11A]">{eqSettings.blurPx}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={24}
                      step={1}
                      value={eqSettings.blurPx}
                      onChange={(e) => updateEq("blurPx", Number(e.target.value))}
                      className="w-full accent-[#FFE11A]"
                    />
                  </label>

                  {/* Bar Count */}
                  <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/75">
                    <div className="flex justify-between">
                      <span>Columns</span>
                      <span className="font-mono text-[#FFE11A]">{eqSettings.bars}</span>
                    </div>
                    <input
                      type="range"
                      min={12}
                      max={64}
                      step={2}
                      value={eqSettings.bars}
                      onChange={(e) => updateEq("bars", Number(e.target.value))}
                      className="w-full accent-[#FFE11A]"
                    />
                  </label>

                  {/* Max Height */}
                  <label className="flex flex-col gap-1 text-[11px] text-[#F6F3FC]/75">
                    <div className="flex justify-between">
                      <span>Height</span>
                      <span className="font-mono text-[#FFE11A]">
                        {Math.round(eqSettings.heightPct * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.25}
                      max={1}
                      step={0.02}
                      value={eqSettings.heightPct}
                      onChange={(e) => updateEq("heightPct", Number(e.target.value))}
                      className="w-full accent-[#FFE11A]"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={copyEq}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 bg-[#5B2EE6] py-2 text-xs font-bold uppercase text-[#F6F3FC] hover:opacity-90"
                  >
                    {copiedEq ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied EQ Settings</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy EQ Settings</span>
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

