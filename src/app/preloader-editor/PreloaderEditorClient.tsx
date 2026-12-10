"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Play, Pause, RotateCcw, Copy, Check, Maximize2, RefreshCw } from "lucide-react";
import { Toggle } from "@/components/Toggle";
import {
  DEFAULT_PRELOADER_GRAIN,
  PRELOADER_ERA_STYLES,
  PRELOADER_PREVIEW_EVENT,
  PRELOADER_TEXT_FONTS,
  PRELOADER_TOP_GRAIN_MODES,
  readPreloaderGrainSettings,
  renderBrushPreloaderFrame,
  renderKaishouTextLayer,
  resolvePreloaderFontFamily,
  savePreloaderGrainSettings,
  type ExitEaseMode,
  type GlideEaseMode,
  type PreloaderBgMode,
  type PreloaderGrainSettings,
  type PreloaderOverlayBlend,
} from "@/lib/preloader/brushRenderers";
import {
  BRUSH_WIPE_DEFAULTS,
  brushWipeTotal,
  createBrushWipe,
  type BrushWipeOptions,
} from "@/lib/brushWipeEngine";

const EDITOR_WIPE_OPTS: BrushWipeOptions = {
  ...BRUSH_WIPE_DEFAULTS,
  paintFillMode: "canvas",
};

type EditorTab = "years" | "timing" | "cassette" | "text" | "grain";
type ViewportPreset = "desktop" | "tablet" | "mobile";

const VIEWPORT_CLASSES: Record<ViewportPreset, string> = {
  desktop: "w-full aspect-video",
  tablet: "w-full max-w-[768px] aspect-[4/3] mx-auto",
  mobile: "w-full max-w-[390px] aspect-[9/16] mx-auto",
};

const GLIDE_EASES: GlideEaseMode[] = ["expo", "quart", "cubic", "back", "linear"];
const EXIT_EASES: ExitEaseMode[] = ["quad", "cubic", "expo", "linear"];
const BG_MODES: PreloaderBgMode[] = ["both", "bg1", "bg2", "solid"];
const BLEND_MODES: PreloaderOverlayBlend[] = [
  "overlay",
  "soft-light",
  "multiply",
  "screen",
  "color",
  "source-over",
];

const emptySubscribe = () => () => {};

interface SliderRowProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  decimals?: number;
  onChange: (value: number) => void;
}

function SliderRow({
  id,
  label,
  value,
  min,
  max,
  step,
  unit = "",
  decimals = 0,
  onChange,
}: SliderRowProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-[#F6F3FC]/80">
          {label}
        </label>
        <span className="font-mono text-xs font-semibold text-[#FFE11A]">
          {value.toFixed(decimals)}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#0B0912] accent-[#FFE11A]"
      />
    </div>
  );
}

interface ColorRowProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorRow({ id, label, value, onChange }: ColorRowProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label htmlFor={id} className="text-xs font-medium text-[#F6F3FC]/80">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs uppercase text-[#9B7DFF]">{value}</span>
        <input
          id={id}
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 w-9 cursor-pointer rounded border border-[#9B7DFF]/30 bg-transparent p-0.5"
        />
      </div>
    </div>
  );
}

export default function PreloaderEditorClient() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  if (!isClient) {
    return <main className="min-h-screen bg-[#0B0912]" />;
  }
  return <PreloaderEditorInner />;
}

function PreloaderEditorInner() {
  const [settings, setSettings] = useState<PreloaderGrainSettings>(() =>
    readPreloaderGrainSettings(),
  );
  const [activeTab, setActiveTab] = useState<EditorTab>("grain");
  const [viewport, setViewport] = useState<ViewportPreset>("desktop");
  const [isPlaying, setIsPlaying] = useState(true);
  const [loopPlayback, setLoopPlayback] = useState(true);
  const [playheadMs, setPlayheadMs] = useState(0);
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wipeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const textCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const settingsRef = useRef<PreloaderGrainSettings>(settings);
  const playheadRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(true);
  const loopRef = useRef<boolean>(true);
  const imgsRef = useRef<{
    bg1: HTMLImageElement | null;
    bg2: HTMLImageElement | null;
  }>({ bg1: null, bg2: null });

  const totalMs = settings.drawMs + settings.holdMs + settings.exitMs;

  useEffect(() => {
    settingsRef.current = settings;
    savePreloaderGrainSettings(settings);
  }, [settings]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    loopRef.current = loopPlayback;
  }, [loopPlayback]);

  const updateSetting = useCallback(
    <K extends keyof PreloaderGrainSettings>(key: K, value: PreloaderGrainSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const rebuildTextLayer = useCallback((w: number, h: number, dpr: number) => {
    if (!textCanvasRef.current) {
      textCanvasRef.current = document.createElement("canvas");
    }
    const s = settingsRef.current;
    renderKaishouTextLayer(textCanvasRef.current, w, h, dpr, {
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
  }, []);

  useEffect(() => {
    const bg1 = new Image();
    bg1.decoding = "async";
    bg1.src = "/images/preloader/grain-bg-1.webp";

    const bg2 = new Image();
    bg2.decoding = "async";
    bg2.src = "/images/preloader/grain-bg-2.webp";

    imgsRef.current = { bg1, bg2 };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    rebuildTextLayer(rect.width, rect.height, dpr);

    if (document.fonts) {
      const { family, weight } = resolvePreloaderFontFamily(settings.textFont);
      void document.fonts
        .load(`${weight} 120px ${family}`)
        .then(() => {
          rebuildTextLayer(rect.width, rect.height, dpr);
        })
        .catch(() => {});
    }
  }, [
    settings.textContent,
    settings.textFont,
    settings.textSizeScale,
    settings.textBlurPx,
    settings.textGradTop,
    settings.textGradBottom,
    settings.textGradTopAlpha,
    settings.textGradBottomAlpha,
    settings.textGradStop,
    viewport,
    rebuildTextLayer,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const wipeCanvas = wipeCanvasRef.current;
    const wipe = wipeCanvas ? createBrushWipe(wipeCanvas) : null;
    const wipeTotalSec = Math.max(0.05, brushWipeTotal(EDITOR_WIPE_OPTS));

    if (!textCanvasRef.current) {
      textCanvasRef.current = document.createElement("canvas");
    }
    if (!maskCanvasRef.current) {
      maskCanvasRef.current = document.createElement("canvas");
    }

    let w = 1;
    let h = 1;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (maskCanvasRef.current) {
        maskCanvasRef.current.width = Math.round(w * dpr);
        maskCanvasRef.current.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wipe?.resize();
      rebuildTextLayer(w, h, dpr);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        if (w > 1 && h > 1) rebuildTextLayer(w, h, dpr);
      });
    }

    let rafId = 0;
    let lastNow = performance.now();
    let lastUiSync = 0;

    const tick = (now: number) => {
      const dt = Math.min(80, Math.max(0, now - lastNow));
      lastNow = now;

      const s = settingsRef.current;
      const curTotal = s.drawMs + s.holdMs + s.exitMs;

      if (isPlayingRef.current) {
        let nextMs = playheadRef.current + dt;
        if (nextMs >= curTotal) {
          if (loopRef.current) {
            nextMs = nextMs % Math.max(1, curTotal);
          } else {
            nextMs = curTotal;
            isPlayingRef.current = false;
            setIsPlaying(false);
          }
        }
        playheadRef.current = nextMs;
        if (now - lastUiSync > 32) {
          lastUiSync = now;
          setPlayheadMs(nextMs);
        }
      } else if (playheadRef.current > curTotal) {
        playheadRef.current = curTotal;
        setPlayheadMs(curTotal);
      }

      const elapsed = playheadRef.current;
      const p = Math.max(0, Math.min(1, elapsed / Math.max(1, s.drawMs)));
      const exitP =
        elapsed > s.drawMs + s.holdMs
          ? Math.max(0, Math.min(1, (elapsed - s.drawMs - s.holdMs) / Math.max(1, s.exitMs)))
          : 0;

      if (wipe && wipeCanvas) {
        if (exitP > 0 && s.exitBrushWipe) {
          const wipeProgress = Math.max(0, Math.min(1, (exitP - 0.12) / 0.88));
          wipe.draw(EDITOR_WIPE_OPTS, wipeProgress * wipeTotalSec, "reveal");
        } else {
          const wctx = wipeCanvas.getContext("2d");
          wctx?.clearRect(0, 0, wipeCanvas.width, wipeCanvas.height);
        }
      }

      ctx.save();
      ctx.clearRect(0, 0, w, h);

      const { bg1, bg2 } = imgsRef.current;
      const readyBgImgs: HTMLImageElement[] = [];
      if (bg1 && bg1.complete && bg1.naturalWidth > 0) readyBgImgs.push(bg1);
      if (bg2 && bg2.complete && bg2.naturalWidth > 0) readyBgImgs.push(bg2);

      if (textCanvasRef.current && maskCanvasRef.current) {
        renderBrushPreloaderFrame({
          ctx,
          textCanvas: textCanvasRef.current,
          maskCanvas: maskCanvasRef.current,
          w,
          h,
          p,
          t: elapsed / 1000,
          conceptId: "letter-calligraphy",
          showCassette: true,
          cassetteImg: null,
          bgImgs: readyBgImgs,
          grainSettings: s,
          useBrushMask: false,
          showSoundbars: false,
          exitP,
        });
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [viewport, rebuildTextLayer]);

  const handleScrub = (ms: number) => {
    setIsPlaying(false);
    isPlayingRef.current = false;
    playheadRef.current = ms;
    setPlayheadMs(ms);
  };

  const handleReplay = () => {
    playheadRef.current = 0;
    setPlayheadMs(0);
    isPlayingRef.current = true;
    setIsPlaying(true);
  };

  const handleTestFullscreen = () => {
    savePreloaderGrainSettings(settings);
    window.dispatchEvent(
      new CustomEvent(PRELOADER_PREVIEW_EVENT, { detail: { action: "replay" } }),
    );
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(settings, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleReset = () => {
    setSettings(DEFAULT_PRELOADER_GRAIN);
    savePreloaderGrainSettings(DEFAULT_PRELOADER_GRAIN);
  };

  const clampedMs = Math.min(totalMs, Math.max(0, playheadMs));
  const phaseLabel =
    clampedMs <= settings.drawMs
      ? "DRAW"
      : clampedMs <= settings.drawMs + settings.holdMs
        ? "HOLD"
        : "EXIT";

  const drawPct = totalMs > 0 ? (settings.drawMs / totalMs) * 100 : 70;
  const holdPct = totalMs > 0 ? (settings.holdMs / totalMs) * 100 : 10;
  const exitPct = totalMs > 0 ? (settings.exitMs / totalMs) * 100 : 20;

  return (
    <main className="min-h-screen bg-[#0B0912] px-4 pb-24 pt-28 text-[#F6F3FC] sm:px-8">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#9B7DFF]/20 pb-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-heading text-3xl font-extrabold uppercase tracking-wide text-[#F6F3FC] sm:text-4xl">
              Preloader Editor
            </h1>
            <p className="text-sm text-[#F6F3FC]/70">
              Scrub the timeline, dial in transition speed, cassette glide, years, and grain.
              Changes save live to the site preloader.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTestFullscreen}
              className="inline-flex items-center gap-2 rounded-lg bg-[#FFE11A] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0912] transition hover:brightness-95"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Test Live Fullscreen
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-2 rounded-lg bg-[#5B2EE6] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F6F3FC] transition hover:brightness-110"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied JSON" : "Copy JSON"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg border border-[#9B7DFF]/30 bg-[#16121F] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#F6F3FC]/80 transition hover:border-[#9B7DFF] hover:text-[#F6F3FC]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section aria-labelledby="preloader-stage-heading" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="preloader-stage-heading"
                className="text-xs font-bold uppercase tracking-widest text-[#9B7DFF]"
              >
                Live Preview Stage
              </h2>
              <div className="flex items-center gap-1 rounded-lg bg-[#16121F] p-1">
                {(["desktop", "tablet", "mobile"] as ViewportPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setViewport(preset)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold uppercase tracking-wider transition ${
                      viewport === preset
                        ? "bg-[#5B2EE6] text-[#F6F3FC]"
                        : "text-[#F6F3FC]/65 hover:text-[#F6F3FC]"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`relative overflow-hidden rounded-[var(--radius-box)] border border-[#9B7DFF]/25 bg-[#0B0912] ${VIEWPORT_CLASSES[viewport]}`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_center,rgba(91,46,230,0.35),rgba(11,9,18,1)_70%)] p-6 text-center"
              >
                <span className="font-mono text-xs uppercase tracking-widest text-[#FFE11A]">
                  Site Revealed Underneath
                </span>
                <span className="font-heading text-3xl font-black uppercase tracking-wider text-[#F6F3FC]/80">
                  7th Heaven Home
                </span>
                <span className="text-xs text-[#F6F3FC]/55">
                  Scrub into the EXIT zone to inspect gravity drop &amp; fade-out
                </span>
              </div>

              <canvas
                ref={wipeCanvasRef}
                className="pointer-events-none absolute inset-0 z-10 block h-full w-full"
              />
              <canvas ref={canvasRef} className="relative z-20 block h-full w-full" />
              {(settings.topGrainMode === "css-svg-dust" ||
                settings.topGrainMode === "css-webp-grain") && (
                <div
                  aria-hidden="true"
                  className={`preloader-top-grain ${
                    settings.topGrainMode === "css-svg-dust"
                      ? "preloader-top-grain--svg"
                      : "preloader-top-grain--webp"
                  }`}
                  style={
                    {
                      "--preloader-top-grain-opacity": settings.topGrainOpacity,
                    } as React.CSSProperties
                  }
                />
              )}
            </div>

            <div className="flex flex-col gap-3 rounded-[var(--radius-box)] border border-[#9B7DFF]/20 bg-[#16121F] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isPlaying && playheadRef.current >= totalMs) {
                        playheadRef.current = 0;
                        setPlayheadMs(0);
                      }
                      setIsPlaying((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFE11A] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#0B0912]"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isPlaying ? "Pause" : "Play"}
                  </button>
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#5B2EE6] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#F6F3FC]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Replay
                  </button>
                  <Toggle
                    checked={loopPlayback}
                    onChange={setLoopPlayback}
                    label="Loop"
                    size="sm"
                  />
                </div>

                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="rounded bg-[#0B0912] px-2 py-0.5 font-bold text-[#FFE11A]">
                    {phaseLabel}
                  </span>
                  <span className="text-[#F6F3FC]/80">
                    {Math.round(clampedMs)}ms / {Math.round(totalMs)}ms
                  </span>
                </div>
              </div>

              <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#0B0912]">
                <div
                  className="w-[var(--phase-w)] bg-[#5B2EE6]"
                  style={{ "--phase-w": `${drawPct}%` } as React.CSSProperties}
                  title={`Draw: ${settings.drawMs}ms`}
                />
                <div
                  className="w-[var(--phase-w)] bg-[#9B7DFF]"
                  style={{ "--phase-w": `${holdPct}%` } as React.CSSProperties}
                  title={`Hold: ${settings.holdMs}ms`}
                />
                <div
                  className="w-[var(--phase-w)] bg-[#FFE11A]"
                  style={{ "--phase-w": `${exitPct}%` } as React.CSSProperties}
                  title={`Exit: ${settings.exitMs}ms`}
                />
              </div>

              <input
                aria-label="Scrub preloader timeline"
                type="range"
                min={0}
                max={Math.max(1, totalMs)}
                step={5}
                value={Math.round(clampedMs)}
                onChange={(e) => handleScrub(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#0B0912] accent-[#FFE11A]"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: "0%", ms: 0 },
                    { label: "25%", ms: settings.drawMs * 0.25 },
                    { label: "50%", ms: settings.drawMs * 0.5 },
                    { label: "75%", ms: settings.drawMs * 0.75 },
                    { label: "100% Draw", ms: settings.drawMs },
                    {
                      label: "Exit 50%",
                      ms: settings.drawMs + settings.holdMs + settings.exitMs * 0.5,
                    },
                  ].map((pt) => (
                    <button
                      key={pt.label}
                      type="button"
                      onClick={() => handleScrub(pt.ms)}
                      className="rounded border border-[#9B7DFF]/25 bg-[#0B0912] px-2.5 py-1 font-mono text-xs font-semibold text-[#F6F3FC]/80 transition hover:border-[#FFE11A] hover:text-[#FFE11A]"
                    >
                      {pt.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3 font-mono text-xs text-[#F6F3FC]/60">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#5B2EE6]" /> Draw
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#9B7DFF]" /> Hold
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#FFE11A]" /> Exit
                  </span>
                </div>
              </div>
            </div>
          </section>

          <aside
            aria-label="Preloader controls"
            className="flex flex-col gap-4 rounded-[var(--radius-box)] border border-[#9B7DFF]/20 bg-[#16121F] p-4"
          >
            <div className="grid grid-cols-5 gap-1 rounded-lg bg-[#0B0912] p-1">
              {(
                [
                  { id: "years", label: "Years" },
                  { id: "timing", label: "Speed" },
                  { id: "cassette", label: "Tape" },
                  { id: "text", label: "Text" },
                  { id: "grain", label: "Grain" },
                ] as { id: EditorTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                    activeTab === tab.id
                      ? "bg-[#5B2EE6] text-[#F6F3FC]"
                      : "text-[#F6F3FC]/65 hover:text-[#F6F3FC]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "years" && (
              <div className="flex flex-col gap-3">
                <SliderRow
                  id="eraScale"
                  label="Years Size"
                  value={settings.eraScale}
                  min={0.5}
                  max={5}
                  step={0.1}
                  unit="x"
                  decimals={1}
                  onChange={(v) => updateSetting("eraScale", v)}
                />
                <SliderRow
                  id="eraOffsetY"
                  label="Years Vertical Offset"
                  value={settings.eraOffsetY}
                  min={-260}
                  max={260}
                  step={4}
                  unit="px"
                  onChange={(v) => updateSetting("eraOffsetY", v)}
                />
                <SliderRow
                  id="eraOpacity"
                  label="Years Opacity"
                  value={settings.eraOpacity}
                  min={0}
                  max={1}
                  step={0.02}
                  decimals={2}
                  onChange={(v) => updateSetting("eraOpacity", v)}
                />

                <div className="flex flex-col gap-2 pt-1">
                  {PRELOADER_ERA_STYLES.map((opt) => {
                    const active = settings.eraStyle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSetting("eraStyle", opt.id)}
                        className={`flex flex-col gap-0.5 rounded-lg border px-3 py-2 text-left transition ${
                          active
                            ? "border-[#FFE11A] bg-[#FFE11A] text-[#0B0912]"
                            : "border-[#9B7DFF]/25 bg-[#0B0912] text-[#F6F3FC] hover:border-[#9B7DFF]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-heading text-xs font-extrabold uppercase tracking-wider">
                            {opt.label}
                          </span>
                          <span
                            className={`font-mono text-xs font-bold ${
                              active ? "text-[#0B0912]" : "text-[#9B7DFF]"
                            }`}
                          >
                            {opt.index}
                          </span>
                        </div>
                        <span
                          className={`text-xs ${
                            active ? "text-[#0B0912]/80" : "text-[#F6F3FC]/60"
                          }`}
                        >
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "timing" && (
              <div className="flex flex-col gap-4">
                <SliderRow
                  id="drawMs"
                  label="Load / Draw Speed"
                  value={settings.drawMs}
                  min={400}
                  max={5000}
                  step={50}
                  unit="ms"
                  onChange={(v) => updateSetting("drawMs", v)}
                />
                <SliderRow
                  id="speedGlideDelay"
                  label="Tape Enter Start Delay"
                  value={settings.glideDelay}
                  min={0}
                  max={0.6}
                  step={0.01}
                  decimals={2}
                  onChange={(v) => updateSetting("glideDelay", v)}
                />
                <SliderRow
                  id="speedGlideDuration"
                  label="Tape Enter Duration"
                  value={settings.glideDuration}
                  min={0.1}
                  max={0.9}
                  step={0.01}
                  decimals={2}
                  onChange={(v) => updateSetting("glideDuration", v)}
                />
                <SliderRow
                  id="tapeSwapSpeed"
                  label="Tape Image Change Speed"
                  value={settings.tapeSwapSpeed}
                  min={0.25}
                  max={6}
                  step={0.05}
                  unit="x"
                  decimals={2}
                  onChange={(v) => updateSetting("tapeSwapSpeed", v)}
                />
                <SliderRow
                  id="tapeSwapStart"
                  label="Tape Change Start Delay"
                  value={settings.tapeSwapStart}
                  min={0}
                  max={0.85}
                  step={0.01}
                  decimals={2}
                  onChange={(v) => updateSetting("tapeSwapStart", v)}
                />
                <SliderRow
                  id="tapeSwapCrossfade"
                  label="Tape Swap Crossfade"
                  value={settings.tapeSwapCrossfade}
                  min={0}
                  max={1}
                  step={0.05}
                  decimals={2}
                  onChange={(v) => updateSetting("tapeSwapCrossfade", v)}
                />
                <SliderRow
                  id="holdMs"
                  label="Hold at 100%"
                  value={settings.holdMs}
                  min={0}
                  max={2000}
                  step={20}
                  unit="ms"
                  onChange={(v) => updateSetting("holdMs", v)}
                />
                <SliderRow
                  id="exitMs"
                  label="Exit Drop Speed"
                  value={settings.exitMs}
                  min={200}
                  max={2000}
                  step={20}
                  unit="ms"
                  onChange={(v) => updateSetting("exitMs", v)}
                />

                <Toggle
                  checked={settings.exitBrushWipe}
                  onChange={(v) => updateSetting("exitBrushWipe", v)}
                  label="Brush Wipe Reveal"
                  size="sm"
                />
                <Toggle
                  checked={settings.exitGravityDrop}
                  onChange={(v) => updateSetting("exitGravityDrop", v)}
                  label="Gravity Drop Exit"
                  size="sm"
                />
                {settings.exitGravityDrop && (
                  <>
                    <SliderRow
                      id="exitFallTiltDeg"
                      label="Fall Tumble Tilt"
                      value={settings.exitFallTiltDeg}
                      min={-65}
                      max={65}
                      step={1}
                      unit="°"
                      onChange={(v) => updateSetting("exitFallTiltDeg", v)}
                    />
                    <SliderRow
                      id="exitCurtainDelay"
                      label="Backdrop Fade Delay"
                      value={settings.exitCurtainDelay}
                      min={0}
                      max={0.7}
                      step={0.02}
                      decimals={2}
                      onChange={(v) => updateSetting("exitCurtainDelay", v)}
                    />
                    <SliderRow
                      id="exitBlurMaxPx"
                      label="Fall Blur Out"
                      value={settings.exitBlurMaxPx}
                      min={0}
                      max={40}
                      step={1}
                      unit="px"
                      onChange={(v) => updateSetting("exitBlurMaxPx", v)}
                    />
                  </>
                )}

                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-[#F6F3FC]/80">Exit Easing Curve</span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {EXIT_EASES.map((ease) => (
                      <button
                        key={ease}
                        type="button"
                        onClick={() => updateSetting("exitEase", ease)}
                        className={`rounded-md border px-2 py-1.5 font-mono text-xs uppercase transition ${
                          settings.exitEase === ease
                            ? "border-[#FFE11A] bg-[#FFE11A] font-bold text-[#0B0912]"
                            : "border-[#9B7DFF]/25 bg-[#0B0912] text-[#F6F3FC]/75 hover:border-[#9B7DFF]"
                        }`}
                      >
                        {ease}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-[#9B7DFF]/20 bg-[#0B0912] p-3 font-mono text-xs text-[#F6F3FC]/75">
                  Total Duration:{" "}
                  <span className="font-bold text-[#FFE11A]">{(totalMs / 1000).toFixed(2)}s</span>{" "}
                  ({totalMs}ms)
                </div>
              </div>
            )}

            {activeTab === "cassette" && (
              <div className="flex flex-col gap-4">
                <SliderRow
                  id="cassetteScale"
                  label="Cassette Size"
                  value={settings.cassetteScale}
                  min={0.5}
                  max={1.5}
                  step={0.02}
                  unit="x"
                  decimals={2}
                  onChange={(v) => updateSetting("cassetteScale", v)}
                />
                <SliderRow
                  id="glideDelay"
                  label="Glide Delay"
                  value={settings.glideDelay}
                  min={0}
                  max={0.5}
                  step={0.01}
                  decimals={2}
                  onChange={(v) => updateSetting("glideDelay", v)}
                />
                <SliderRow
                  id="glideDuration"
                  label="Glide Duration"
                  value={settings.glideDuration}
                  min={0.15}
                  max={0.9}
                  step={0.01}
                  decimals={2}
                  onChange={(v) => updateSetting("glideDuration", v)}
                />
                <SliderRow
                  id="glideFromX"
                  label="Start Offset X"
                  value={settings.glideFromX}
                  min={-1}
                  max={1}
                  step={0.02}
                  decimals={2}
                  onChange={(v) => updateSetting("glideFromX", v)}
                />
                <SliderRow
                  id="glideFromY"
                  label="Start Offset Y"
                  value={settings.glideFromY}
                  min={-1}
                  max={1}
                  step={0.02}
                  decimals={2}
                  onChange={(v) => updateSetting("glideFromY", v)}
                />
                <SliderRow
                  id="glideAngleDeg"
                  label="Start Tilt Angle"
                  value={settings.glideAngleDeg}
                  min={-45}
                  max={45}
                  step={1}
                  unit="°"
                  onChange={(v) => updateSetting("glideAngleDeg", v)}
                />
                <SliderRow
                  id="glideStartScale"
                  label="Start Scale Pull"
                  value={settings.glideStartScale}
                  min={0.4}
                  max={1.6}
                  step={0.02}
                  unit="x"
                  decimals={2}
                  onChange={(v) => updateSetting("glideStartScale", v)}
                />
                <SliderRow
                  id="focusBlurMaxPx"
                  label="Rack-Focus Blur"
                  value={settings.focusBlurMaxPx}
                  min={0}
                  max={40}
                  step={1}
                  unit="px"
                  onChange={(v) => updateSetting("focusBlurMaxPx", v)}
                />
                <SliderRow
                  id="reelSpeed"
                  label="Reel Spin Speed"
                  value={settings.reelSpeed}
                  min={0}
                  max={8}
                  step={0.2}
                  decimals={1}
                  onChange={(v) => updateSetting("reelSpeed", v)}
                />

                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-[#F6F3FC]/80">Glide Easing</span>
                  <div className="grid grid-cols-5 gap-1">
                    {GLIDE_EASES.map((ease) => (
                      <button
                        key={ease}
                        type="button"
                        onClick={() => updateSetting("glideEase", ease)}
                        className={`rounded-md border px-1.5 py-1.5 font-mono text-xs uppercase transition ${
                          settings.glideEase === ease
                            ? "border-[#FFE11A] bg-[#FFE11A] font-bold text-[#0B0912]"
                            : "border-[#9B7DFF]/25 bg-[#0B0912] text-[#F6F3FC]/75 hover:border-[#9B7DFF]"
                        }`}
                      >
                        {ease}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "text" && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="textContent" className="text-xs font-medium text-[#F6F3FC]/80">
                    Background Text
                  </label>
                  <input
                    id="textContent"
                    type="text"
                    value={settings.textContent}
                    onChange={(e) => updateSetting("textContent", e.target.value)}
                    placeholder="7TH"
                    className="w-full rounded-lg border border-[#9B7DFF]/35 bg-[#0B0912] px-3 py-2 text-sm font-semibold text-[#F6F3FC] placeholder:text-[#F6F3FC]/35 focus:border-[#FFE11A] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-[#F6F3FC]/80">Font Family</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PRELOADER_TEXT_FONTS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => updateSetting("textFont", f.id)}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
                          settings.textFont === f.id
                            ? "border-[#FFE11A] bg-[#FFE11A] font-bold text-[#0B0912]"
                            : "border-[#9B7DFF]/25 bg-[#0B0912] text-[#F6F3FC]/80 hover:border-[#9B7DFF]"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <SliderRow
                  id="textSizeScale"
                  label="Text Size"
                  value={settings.textSizeScale}
                  min={0.3}
                  max={2.0}
                  step={0.02}
                  unit="x"
                  decimals={2}
                  onChange={(v) => updateSetting("textSizeScale", v)}
                />
                <SliderRow
                  id="textOpacity"
                  label="Text Opacity"
                  value={settings.textOpacity}
                  min={0}
                  max={1}
                  step={0.01}
                  decimals={2}
                  onChange={(v) => updateSetting("textOpacity", v)}
                />
                <SliderRow
                  id="textBlurPx"
                  label="Text Blur"
                  value={settings.textBlurPx}
                  min={0}
                  max={30}
                  step={0.5}
                  unit="px"
                  decimals={1}
                  onChange={(v) => updateSetting("textBlurPx", v)}
                />

                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-[#F6F3FC]/80">
                    Quick Text Color (Solid)
                  </span>
                  <div className="grid grid-cols-6 gap-1">
                    {[
                      { label: "GLD", hex: "#FFE11A" },
                      { label: "VLT", hex: "#5B2EE6" },
                      { label: "LVL", hex: "#9B7DFF" },
                      { label: "WHT", hex: "#F6F3FC" },
                      { label: "CRD", hex: "#16121F" },
                      { label: "GND", hex: "#0B0912" },
                    ].map((swatch) => (
                      <button
                        key={swatch.label}
                        type="button"
                        onClick={() => {
                          setSettings((prev) => ({
                            ...prev,
                            textGradTop: swatch.hex,
                            textGradBottom: swatch.hex,
                            textGradTopAlpha: 1,
                            textGradBottomAlpha: 1,
                          }));
                        }}
                        className="rounded border border-[#9B7DFF]/30 bg-[#0B0912] py-1 font-mono text-xs font-bold text-[#F6F3FC]/85 transition hover:border-[#FFE11A] hover:text-[#FFE11A]"
                      >
                        {swatch.label}
                      </button>
                    ))}
                  </div>
                </div>

                <ColorRow
                  id="textGradTop"
                  label="Color / Gradient Top"
                  value={settings.textGradTop}
                  onChange={(v) => updateSetting("textGradTop", v)}
                />
                <ColorRow
                  id="textGradBottom"
                  label="Gradient Bottom"
                  value={settings.textGradBottom}
                  onChange={(v) => updateSetting("textGradBottom", v)}
                />
                <SliderRow
                  id="textGradTopAlpha"
                  label="Top Alpha"
                  value={settings.textGradTopAlpha}
                  min={0}
                  max={1}
                  step={0.02}
                  decimals={2}
                  onChange={(v) => updateSetting("textGradTopAlpha", v)}
                />
                <SliderRow
                  id="textGradBottomAlpha"
                  label="Bottom Alpha"
                  value={settings.textGradBottomAlpha}
                  min={0}
                  max={1}
                  step={0.02}
                  decimals={2}
                  onChange={(v) => updateSetting("textGradBottomAlpha", v)}
                />
                <SliderRow
                  id="textGradStop"
                  label="Gradient Midpoint"
                  value={settings.textGradStop}
                  min={0.05}
                  max={0.95}
                  step={0.02}
                  decimals={2}
                  onChange={(v) => updateSetting("textGradStop", v)}
                />
              </div>
            )}

            {activeTab === "grain" && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#FFE11A]">
                    Top Film Dust Overlay (Canvas vs Non-Canvas)
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {PRELOADER_TOP_GRAIN_MODES.map((opt) => {
                      const active = settings.topGrainMode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateSetting("topGrainMode", opt.id)}
                          className={`flex flex-col gap-0.5 rounded-lg border px-3 py-2 text-left transition ${
                            active
                              ? "border-[#FFE11A] bg-[#FFE11A] text-[#0B0912]"
                              : "border-[#9B7DFF]/25 bg-[#0B0912] text-[#F6F3FC] hover:border-[#9B7DFF]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-heading text-xs font-extrabold uppercase tracking-wider">
                              {opt.label}
                            </span>
                            <span
                              className={`font-mono text-xs font-bold ${
                                active ? "text-[#0B0912]" : "text-[#9B7DFF]"
                              }`}
                            >
                              {opt.kind}
                            </span>
                          </div>
                          <span
                            className={`text-xs ${
                              active ? "text-[#0B0912]/80" : "text-[#F6F3FC]/65"
                            }`}
                          >
                            {opt.desc} ({opt.cost})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {settings.topGrainMode !== "off" && (
                  <>
                    <SliderRow
                      id="topGrainOpacity"
                      label="Top Dust Overlay Opacity"
                      value={settings.topGrainOpacity}
                      min={0}
                      max={1}
                      step={0.02}
                      decimals={2}
                      onChange={(v) => updateSetting("topGrainOpacity", v)}
                    />
                    {(settings.topGrainMode === "canvas-16mm-dust" ||
                      settings.topGrainMode === "canvas-heavy-grunge") && (
                      <SliderRow
                        id="topGrainScratches"
                        label="Vertical Scratches & Hairs"
                        value={settings.topGrainScratches}
                        min={0}
                        max={1}
                        step={0.05}
                        decimals={2}
                        onChange={(v) => updateSetting("topGrainScratches", v)}
                      />
                    )}
                  </>
                )}

                <div className="border-t border-[#9B7DFF]/20 pt-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#9B7DFF]">
                    Background Grain (Behind Tape)
                  </span>
                </div>

                <SliderRow
                  id="grainOpacity"
                  label="Grain Opacity"
                  value={settings.grainOpacity}
                  min={0}
                  max={1}
                  step={0.02}
                  decimals={2}
                  onChange={(v) => updateSetting("grainOpacity", v)}
                />
                <SliderRow
                  id="grainFps"
                  label="Grain Cadence"
                  value={settings.grainFps}
                  min={0}
                  max={30}
                  step={1}
                  unit=" fps"
                  onChange={(v) => updateSetting("grainFps", v)}
                />
                <SliderRow
                  id="flickerAmount"
                  label="Flicker Amount"
                  value={settings.flickerAmount}
                  min={0}
                  max={1}
                  step={0.02}
                  decimals={2}
                  onChange={(v) => updateSetting("flickerAmount", v)}
                />
                <SliderRow
                  id="crossfade"
                  label="Crossfade"
                  value={settings.crossfade}
                  min={0}
                  max={1}
                  step={0.02}
                  decimals={2}
                  onChange={(v) => updateSetting("crossfade", v)}
                />
                <SliderRow
                  id="bg2Mix"
                  label="Dust Layer (BG2)"
                  value={settings.bg2Mix}
                  min={0}
                  max={0.4}
                  step={0.01}
                  decimals={2}
                  onChange={(v) => updateSetting("bg2Mix", v)}
                />
                <Toggle
                  checked={settings.mirrorFlip}
                  onChange={(v) => updateSetting("mirrorFlip", v)}
                  label="Mirror Flip Frames"
                  size="sm"
                />

                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-[#F6F3FC]/80">Background Mode</span>
                  <div className="grid grid-cols-4 gap-1">
                    {BG_MODES.map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => updateSetting("bgMode", mode)}
                        className={`rounded-md border px-2 py-1 font-mono text-xs uppercase transition ${
                          settings.bgMode === mode
                            ? "border-[#FFE11A] bg-[#FFE11A] font-bold text-[#0B0912]"
                            : "border-[#9B7DFF]/25 bg-[#0B0912] text-[#F6F3FC]/75 hover:border-[#9B7DFF]"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <ColorRow
                  id="bgColor"
                  label="Ground Color"
                  value={settings.bgColor}
                  onChange={(v) => updateSetting("bgColor", v)}
                />
                <ColorRow
                  id="bgOverlayTop"
                  label="Overlay Top"
                  value={settings.bgOverlayTop}
                  onChange={(v) => updateSetting("bgOverlayTop", v)}
                />
                <ColorRow
                  id="bgOverlayBottom"
                  label="Overlay Bottom"
                  value={settings.bgOverlayBottom}
                  onChange={(v) => updateSetting("bgOverlayBottom", v)}
                />
                <SliderRow
                  id="bgOverlayOpacity"
                  label="Overlay Opacity"
                  value={settings.bgOverlayOpacity}
                  min={0}
                  max={1}
                  step={0.02}
                  decimals={2}
                  onChange={(v) => updateSetting("bgOverlayOpacity", v)}
                />
                <SliderRow
                  id="bgOverlayAngle"
                  label="Overlay Angle"
                  value={settings.bgOverlayAngle}
                  min={0}
                  max={360}
                  step={5}
                  unit="°"
                  onChange={(v) => updateSetting("bgOverlayAngle", v)}
                />

                <div className="flex flex-col gap-2">
                  <span className="text-xs font-medium text-[#F6F3FC]/80">Overlay Blend</span>
                  <div className="grid grid-cols-3 gap-1">
                    {BLEND_MODES.map((blend) => (
                      <button
                        key={blend}
                        type="button"
                        onClick={() => updateSetting("bgOverlayBlend", blend)}
                        className={`rounded-md border px-1.5 py-1 font-mono text-xs uppercase transition ${
                          settings.bgOverlayBlend === blend
                            ? "border-[#FFE11A] bg-[#FFE11A] font-bold text-[#0B0912]"
                            : "border-[#9B7DFF]/25 bg-[#0B0912] text-[#F6F3FC]/75 hover:border-[#9B7DFF]"
                        }`}
                      >
                        {blend}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
