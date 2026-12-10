"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Play, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import {
  BRUSH_WIPE_DEFAULTS,
  brushWipeTotal,
  createBrushWipe,
  type BrushWipe,
  type BrushWipeDirection,
  type BrushWipeOptions,
} from "@/lib/brushWipeEngine";

export type MotionEase = "linear" | "easeOut" | "easeInOut" | "expoOut" | "expoIn";

export interface BrushMotionConfig {
  inDuration: number;
  inDelayMs: number;
  inEase: MotionEase;
  inDirection: BrushWipeDirection;
  inSlideXPx: number;
  outDuration: number;
  outDelayMs: number;
  outEase: MotionEase;
  outDirection: BrushWipeDirection;
  outSlideXPx: number;
}

export const DEFAULT_BRUSH_MOTION: BrushMotionConfig = {
  inDuration: 0.81,
  inDelayMs: 0,
  inEase: "easeOut",
  inDirection: "left",
  inSlideXPx: -28,
  outDuration: 0.48,
  outDelayMs: 0,
  outEase: "expoIn",
  outDirection: "right",
  outSlideXPx: 0,
};

const STORAGE_KEY = "7h_mfs_brush_motion_v1";

export function loadBrushMotion(): BrushMotionConfig {
  if (typeof window === "undefined") return DEFAULT_BRUSH_MOTION;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BRUSH_MOTION;
    return { ...DEFAULT_BRUSH_MOTION, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_BRUSH_MOTION;
  }
}

function applyEase(t: number, ease: MotionEase): number {
  const c = Math.max(0, Math.min(1, t));
  switch (ease) {
    case "linear":
      return c;
    case "easeOut":
      return 1 - (1 - c) * (1 - c);
    case "easeInOut":
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    case "expoOut":
      return c >= 1 ? 1 : 1 - Math.pow(2, -8 * c);
    case "expoIn":
      return c <= 0 ? 0 : Math.pow(2, 8 * (c - 1));
  }
}

function makeP08Options(duration: number, direction: BrushWipeDirection): BrushWipeOptions {
  return {
    ...BRUSH_WIPE_DEFAULTS,
    direction,
    columns: 1,
    duration,
    stagger: 0.17,
    skew: -0.17,
    tilt: -0.06,
    thickness: 46,
    spike: 0.88,
    spikeWidth: 9,
    edgeWave: 0,
    flecks: 140,
    gaps: 90,
    sideStreaks: 60,
    easing: "linear",
    tipColor: "#000000",
    paintColor: "#000000",
    paintFillMode: "solid",
    grain: 0,
  };
}

interface DrawerBrushMaskRevealProps {
  targetRef: React.RefObject<HTMLDivElement | null>;
  config: BrushMotionConfig;
  phase: "in" | "out";
  replayKey: number | string;
  onOutComplete?: () => void;
}

export function DrawerCanvasBrushOverlay({
  targetRef,
  config,
  phase,
  replayKey,
  onOutComplete,
}: DrawerBrushMaskRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wipeRef = useRef<BrushWipe | null>(null);
  const onOutCompleteRef = useRef(onOutComplete);
  useEffect(() => {
    onOutCompleteRef.current = onOutComplete;
  }, [onOutComplete]);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const clearMask = () => {
      target.style.webkitMaskImage = "";
      target.style.maskImage = "";
      target.style.webkitMaskSize = "";
      target.style.maskSize = "";
      target.style.webkitMaskRepeat = "";
      target.style.maskRepeat = "";
      target.style.transform = "";
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      clearMask();
      if (phase === "out") onOutCompleteRef.current?.();
      return;
    }

    const maskW = 240;
    const maskH = 380;

    if (!canvasRef.current) {
      const c = document.createElement("canvas");
      c.width = maskW;
      c.height = maskH;
      c.getBoundingClientRect = () =>
        ({
          width: maskW,
          height: maskH,
          top: 0,
          left: 0,
          right: maskW,
          bottom: maskH,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        }) as DOMRect;
      canvasRef.current = c;
      wipeRef.current = createBrushWipe(c);
    }

    const c = canvasRef.current;
    const wipe = wipeRef.current;
    if (!wipe) return;
    wipe.resize();

    const isOut = phase === "out";
    const dur = isOut ? config.outDuration : config.inDuration;
    const delayMs = isOut ? config.outDelayMs : config.inDelayMs;
    const ease = isOut ? config.outEase : config.inEase;
    const dir = isOut ? config.outDirection : config.inDirection;
    const slideX = isOut ? config.outSlideXPx : config.inSlideXPx;

    const opts = makeP08Options(dur, dir);
    const phaseTotal = Math.max(0.05, brushWipeTotal(opts));
    const totalMs = dur * 1000;

    target.style.webkitMaskSize = "100% 100%";
    target.style.maskSize = "100% 100%";
    target.style.webkitMaskRepeat = "no-repeat";
    target.style.maskRepeat = "no-repeat";

    if (!isOut) {
      target.style.webkitMaskImage = "linear-gradient(transparent, transparent)";
      target.style.maskImage = "linear-gradient(transparent, transparent)";
      if (slideX !== 0) target.style.transform = `translate3d(${slideX}px, 0, 0)`;
    }

    const start = performance.now() + delayMs;
    let raf = 0;

    const tick = (now: number) => {
      if (now < start) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const rawP = Math.min(1, (now - start) / totalMs);
      const easedP = applyEase(rawP, ease);

      if (rawP >= 0.995) {
        if (isOut) {
          target.style.webkitMaskImage = "linear-gradient(transparent, transparent)";
          target.style.maskImage = "linear-gradient(transparent, transparent)";
          onOutCompleteRef.current?.();
        } else {
          clearMask();
        }
        return;
      }

      // In: "cover" paints solid black mask onto transparent canvas -> reveals drawer
      // Out: "reveal" erases solid black mask to transparent -> wipes drawer away
      wipe.draw(opts, easedP * phaseTotal, isOut ? "reveal" : "cover");
      const url = `url("${c.toDataURL("image/png")}")`;
      target.style.webkitMaskImage = url;
      target.style.maskImage = url;

      if (slideX !== 0) {
        const tx = isOut ? slideX * easedP : slideX * (1 - easedP);
        target.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
      } else {
        target.style.transform = "";
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (!isOut) clearMask();
    };
  }, [targetRef, config, phase, replayKey]);

  return null;
}

const EASES: MotionEase[] = ["linear", "easeOut", "easeInOut", "expoOut", "expoIn"];
const DIRS: BrushWipeDirection[] = ["left", "right", "down", "up"];

interface MotionTunerProps {
  config: BrushMotionConfig;
  onChange: (next: BrushMotionConfig) => void;
  onReplayIn: () => void;
  onPreviewOut: () => void;
}

export function DrawerBrushMotionTuner({
  config,
  onChange,
  onReplayIn,
  onPreviewOut,
}: MotionTunerProps) {
  const [open, setOpen] = useState(true);
  const [tab, setTab] = useState<"in" | "out">("in");
  const [copied, setCopied] = useState(false);

  const update = <K extends keyof BrushMotionConfig>(key: K, val: BrushMotionConfig[K]) => {
    const next = { ...config, [key]: val };
    onChange(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed top-20 left-4 z-[100002] flex items-center gap-2 border border-[#9B7DFF]/50 bg-[#16121F] px-3 py-2 font-mono text-xs font-bold tracking-wider text-[#F6F3FC] uppercase shadow-xl hover:border-[#FFE11A] hover:text-[#FFE11A]"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-[#FFE11A]" />
        Brush In / Out Speed
      </button>
    );
  }

  return (
    <aside
      aria-label="Brush In and Out Motion Controls"
      data-lenis-prevent="true"
      className="fixed top-20 left-4 z-[100002] flex max-h-[82vh] w-[320px] flex-col gap-3 overflow-y-auto border border-[#9B7DFF]/40 bg-[#0B0912]/95 p-4 font-mono text-xs text-[#F6F3FC] shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-[#9B7DFF]/25 pb-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab("in")}
            className={`px-2.5 py-1 font-bold uppercase transition-colors ${tab === "in"
                ? "bg-[#FFE11A] text-[#0B0912]"
                : "bg-[#16121F] text-[#9B7DFF] hover:text-[#F6F3FC]"
              }`}
          >
            Brush In
          </button>
          <button
            type="button"
            onClick={() => setTab("out")}
            className={`px-2.5 py-1 font-bold uppercase transition-colors ${tab === "out"
                ? "bg-[#FFE11A] text-[#0B0912]"
                : "bg-[#16121F] text-[#9B7DFF] hover:text-[#F6F3FC]"
              }`}
          >
            [X] Brush Out
          </button>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Collapse brush motion controls"
          className="p-1 text-[#9B7DFF] hover:text-[#F6F3FC]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {tab === "in" ? (
        <>
          <label className="flex flex-col gap-1">
            <span className="flex justify-between text-[#9B7DFF] uppercase">
              <span>In Duration (Speed)</span>
              <span className="text-[#FFE11A]">{config.inDuration.toFixed(2)}s</span>
            </span>
            <input
              type="range"
              min={0.15}
              max={2}
              step={0.02}
              value={config.inDuration}
              onChange={(e) => update("inDuration", Number(e.target.value))}
              className="accent-[#FFE11A]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="flex justify-between text-[#9B7DFF] uppercase">
              <span>In Delay</span>
              <span className="text-[#FFE11A]">{config.inDelayMs}ms</span>
            </span>
            <input
              type="range"
              min={0}
              max={600}
              step={10}
              value={config.inDelayMs}
              onChange={(e) => update("inDelayMs", Number(e.target.value))}
              className="accent-[#FFE11A]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="flex justify-between text-[#9B7DFF] uppercase">
              <span>In Slide X</span>
              <span className="text-[#FFE11A]">{config.inSlideXPx}px</span>
            </span>
            <input
              type="range"
              min={-80}
              max={80}
              step={2}
              value={config.inSlideXPx}
              onChange={(e) => update("inSlideXPx", Number(e.target.value))}
              className="accent-[#FFE11A]"
            />
          </label>

          <div className="flex flex-col gap-1.5">
            <span className="text-[#9B7DFF] uppercase">In Direction</span>
            <div className="grid grid-cols-4 gap-1">
              {DIRS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => update("inDirection", d)}
                  className={`border px-1.5 py-1 uppercase transition-colors ${config.inDirection === d
                      ? "border-[#5B2EE6] bg-[#5B2EE6] font-bold text-[#F6F3FC]"
                      : "border-[#9B7DFF]/25 bg-[#16121F] text-[#F6F3FC]/80"
                    }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[#9B7DFF] uppercase">In Easing</span>
            <div className="grid grid-cols-3 gap-1">
              {EASES.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => update("inEase", e)}
                  className={`border px-1.5 py-1 uppercase transition-colors ${config.inEase === e
                      ? "border-[#5B2EE6] bg-[#5B2EE6] font-bold text-[#F6F3FC]"
                      : "border-[#9B7DFF]/25 bg-[#16121F] text-[#F6F3FC]/80"
                    }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onReplayIn}
            className="flex items-center justify-center gap-1.5 bg-[#5B2EE6] px-2.5 py-2 font-bold text-[#F6F3FC] uppercase hover:opacity-90"
          >
            <Play className="h-3.5 w-3.5" />
            Replay Brush In
          </button>
        </>
      ) : (
        <>
          <label className="flex flex-col gap-1">
            <span className="flex justify-between text-[#9B7DFF] uppercase">
              <span>[X] Out Duration</span>
              <span className="text-[#FFE11A]">{config.outDuration.toFixed(2)}s</span>
            </span>
            <input
              type="range"
              min={0.15}
              max={2}
              step={0.02}
              value={config.outDuration}
              onChange={(e) => update("outDuration", Number(e.target.value))}
              className="accent-[#FFE11A]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="flex justify-between text-[#9B7DFF] uppercase">
              <span>[X] Out Delay</span>
              <span className="text-[#FFE11A]">{config.outDelayMs}ms</span>
            </span>
            <input
              type="range"
              min={0}
              max={400}
              step={10}
              value={config.outDelayMs}
              onChange={(e) => update("outDelayMs", Number(e.target.value))}
              className="accent-[#FFE11A]"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="flex justify-between text-[#9B7DFF] uppercase">
              <span>[X] Out Slide X</span>
              <span className="text-[#FFE11A]">{config.outSlideXPx}px</span>
            </span>
            <input
              type="range"
              min={-80}
              max={80}
              step={2}
              value={config.outSlideXPx}
              onChange={(e) => update("outSlideXPx", Number(e.target.value))}
              className="accent-[#FFE11A]"
            />
          </label>

          <div className="flex flex-col gap-1.5">
            <span className="text-[#9B7DFF] uppercase">[X] Out Direction</span>
            <div className="grid grid-cols-4 gap-1">
              {DIRS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => update("outDirection", d)}
                  className={`border px-1.5 py-1 uppercase transition-colors ${config.outDirection === d
                      ? "border-[#5B2EE6] bg-[#5B2EE6] font-bold text-[#F6F3FC]"
                      : "border-[#9B7DFF]/25 bg-[#16121F] text-[#F6F3FC]/80"
                    }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[#9B7DFF] uppercase">[X] Out Easing</span>
            <div className="grid grid-cols-3 gap-1">
              {EASES.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => update("outEase", e)}
                  className={`border px-1.5 py-1 uppercase transition-colors ${config.outEase === e
                      ? "border-[#5B2EE6] bg-[#5B2EE6] font-bold text-[#F6F3FC]"
                      : "border-[#9B7DFF]/25 bg-[#16121F] text-[#F6F3FC]/80"
                    }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onPreviewOut}
            className="flex items-center justify-center gap-1.5 bg-[#5B2EE6] px-2.5 py-2 font-bold text-[#F6F3FC] uppercase hover:opacity-90"
          >
            <Play className="h-3.5 w-3.5" />
            Preview [X] Brush Out
          </button>
        </>
      )}

      <div className="grid grid-cols-2 gap-2 border-t border-[#9B7DFF]/20 pt-2">
        <button
          type="button"
          onClick={() => {
            onChange({ ...DEFAULT_BRUSH_MOTION });
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_BRUSH_MOTION));
            } catch {
              // ignore
            }
          }}
          className="flex items-center justify-center gap-1.5 border border-[#9B7DFF]/40 bg-[#16121F] px-2.5 py-1.5 font-bold text-[#F6F3FC] uppercase hover:border-[#9B7DFF]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(JSON.stringify(config, null, 2));
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          }}
          className="flex items-center justify-center gap-1.5 bg-[#FFE11A] px-2.5 py-1.5 font-bold text-[#0B0912] uppercase hover:opacity-90"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy JSON"}
        </button>
      </div>
    </aside>
  );
}
