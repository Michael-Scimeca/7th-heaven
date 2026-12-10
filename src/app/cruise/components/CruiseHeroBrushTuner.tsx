"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Paintbrush, RotateCcw, X } from "lucide-react";
import { Toggle } from "@/components/Toggle";

const STORAGE_KEY = "7h_cruise_hero_brush_tuner_v3";

export type CruiseBrushId =
  | "hero-edge"
  | "brush-1"
  | "brush-2"
  | "brush-3"
  | "impasto";

export type CruiseBrushMode = "cutout" | "overlay" | "both";

export interface CruiseHeroBrushConfig {
  presetId: string;
  mode: CruiseBrushMode;
  brushId: CruiseBrushId;
  color: string;
  heightPx: number;
  offsetXPx: number;
  offsetYPx: number;
  widthPct: number;
  rotateDeg: number;
  rotateXDeg: number;
  rotateYDeg: number;
  opacity: number;
  flipX: boolean;
  flipY: boolean;
  accentEnabled: boolean;
  accentBrushId: CruiseBrushId;
  accentColor: string;
  accentOpacity: number;
  accentHeightPx: number;
  accentWidthPct: number;
  accentOffsetXPx: number;
  accentOffsetYPx: number;
  accentRotateDeg: number;
  accentGlowPx: number;
  accentFlipX: boolean;
  accentFlipY: boolean;
}

export const DEFAULT_CRUISE_BRUSH: CruiseHeroBrushConfig = {
  presetId: "C08",
  mode: "both",
  brushId: "hero-edge",
  color: "#5B2EE6",
  heightPx: 160,
  offsetXPx: 192,
  offsetYPx: -16,
  widthPct: 138,
  rotateDeg: 0.5,
  rotateXDeg: -3,
  rotateYDeg: 75,
  opacity: 0.1,
  flipX: false,
  flipY: false,
  accentEnabled: false,
  accentBrushId: "brush-2",
  accentColor: "#5B2EE6",
  accentOpacity: 0,
  accentHeightPx: 156,
  accentWidthPct: 112,
  accentOffsetXPx: 0,
  accentOffsetYPx: 16,
  accentRotateDeg: -0.6,
  accentGlowPx: 0,
  accentFlipX: false,
  accentFlipY: false,
};

interface ColoredBrushPreset {
  id: string;
  name: string;
  swatchA: string;
  swatchB: string;
  patch: Partial<CruiseHeroBrushConfig>;
}

const COLORED_PRESETS: ColoredBrushPreset[] = [
  {
    id: "C01",
    name: "Violet Rim",
    swatchA: "#5B2EE6",
    swatchB: "#0B0912",
    patch: {
      mode: "both",
      brushId: "hero-edge",
      color: "#0B0912",
      heightPx: 180,
      offsetYPx: 0,
      widthPct: 112,
      rotateDeg: 0,
      opacity: 0.92,
      accentEnabled: true,
      accentBrushId: "brush-2",
      accentColor: "#5B2EE6",
      accentOpacity: 0.92,
      accentHeightPx: 148,
      accentOffsetYPx: 48,
      accentRotateDeg: -0.6,
      accentGlowPx: 18,
    },
  },
  {
    id: "C02",
    name: "Gold Slash",
    swatchA: "#FFE11A",
    swatchB: "#0B0912",
    patch: {
      mode: "both",
      brushId: "hero-edge",
      color: "#0B0912",
      heightPx: 184,
      offsetYPx: 0,
      widthPct: 114,
      rotateDeg: 0,
      opacity: 0.95,
      accentEnabled: true,
      accentBrushId: "brush-2",
      accentColor: "#FFE11A",
      accentOpacity: 0.94,
      accentHeightPx: 118,
      accentOffsetYPx: 52,
      accentRotateDeg: -1.0,
      accentGlowPx: 8,
    },
  },
  {
    id: "C03",
    name: "Violet + Gold",
    swatchA: "#5B2EE6",
    swatchB: "#FFE11A",
    patch: {
      mode: "both",
      brushId: "brush-1",
      color: "#5B2EE6",
      heightPx: 168,
      offsetYPx: 6,
      widthPct: 116,
      rotateDeg: -0.6,
      opacity: 0.85,
      accentEnabled: true,
      accentBrushId: "brush-3",
      accentColor: "#FFE11A",
      accentOpacity: 0.92,
      accentHeightPx: 96,
      accentOffsetYPx: 56,
      accentRotateDeg: 1.0,
      accentGlowPx: 12,
    },
  },
  {
    id: "C04",
    name: "Lilac Dry",
    swatchA: "#9B7DFF",
    swatchB: "#16121F",
    patch: {
      mode: "both",
      brushId: "hero-edge",
      color: "#16121F",
      heightPx: 196,
      offsetYPx: 0,
      widthPct: 114,
      rotateDeg: 0,
      opacity: 0.82,
      accentEnabled: true,
      accentBrushId: "brush-1",
      accentColor: "#9B7DFF",
      accentOpacity: 0.68,
      accentHeightPx: 176,
      accentOffsetYPx: 50,
      accentRotateDeg: 0.4,
      accentGlowPx: 14,
    },
  },
  {
    id: "C05",
    name: "Impasto Oil",
    swatchA: "#5B2EE6",
    swatchB: "#9B7DFF",
    patch: {
      mode: "both",
      brushId: "impasto",
      color: "#5B2EE6",
      heightPx: 224,
      offsetYPx: 10,
      widthPct: 118,
      rotateDeg: -0.4,
      opacity: 0.84,
      accentEnabled: true,
      accentBrushId: "brush-2",
      accentColor: "#9B7DFF",
      accentOpacity: 0.48,
      accentHeightPx: 140,
      accentOffsetYPx: -10,
      accentRotateDeg: 0.8,
      accentGlowPx: 20,
    },
  },
  {
    id: "C06",
    name: "Neon Aura",
    swatchA: "#9B7DFF",
    swatchB: "#5B2EE6",
    patch: {
      mode: "both",
      brushId: "hero-edge",
      color: "#0B0912",
      heightPx: 176,
      offsetYPx: -4,
      widthPct: 112,
      rotateDeg: 0,
      opacity: 0.96,
      accentEnabled: true,
      accentBrushId: "brush-3",
      accentColor: "#9B7DFF",
      accentOpacity: 0.88,
      accentHeightPx: 132,
      accentOffsetYPx: 50,
      accentRotateDeg: -0.4,
      accentGlowPx: 32,
    },
  },
  {
    id: "C07",
    name: "Card + Gold",
    swatchA: "#16121F",
    swatchB: "#FFE11A",
    patch: {
      mode: "both",
      brushId: "brush-2",
      color: "#16121F",
      heightPx: 192,
      offsetYPx: 4,
      widthPct: 116,
      rotateDeg: 0.4,
      opacity: 0.96,
      accentEnabled: true,
      accentBrushId: "brush-2",
      accentColor: "#FFE11A",
      accentOpacity: 0.96,
      accentHeightPx: 142,
      accentOffsetYPx: 54,
      accentRotateDeg: -0.8,
      accentGlowPx: 6,
    },
  },
  {
    id: "C08",
    name: "Pure Cutout",
    swatchA: "#0B0912",
    swatchB: "#16121F",
    patch: {
      mode: "cutout",
      brushId: "hero-edge",
      color: "#0B0912",
      heightPx: 180,
      offsetYPx: 0,
      widthPct: 108,
      rotateDeg: 0,
      opacity: 1,
      accentEnabled: false,
      accentOpacity: 0,
      accentGlowPx: 0,
    },
  },
];

const BRUSH_URLS: Record<CruiseBrushId, string> = {
  "hero-edge": 'url("/images/cruise/cruise-hero-bottom-brush-mask.png")',
  "brush-1": 'url("/images/tour/headline-brush-stroke.png")',
  "brush-2": 'url("/images/tour/headline-brush-stroke-2.png")',
  "brush-3": 'url("/images/tour/headline-brush-stroke-3.png")',
  impasto: 'url("/images/hero/up-next-impasto-bg.png")',
};

const SWATCHES = [
  { label: "Ground", hex: "#0B0912" },
  { label: "Card", hex: "#16121F" },
  { label: "Violet", hex: "#5B2EE6" },
  { label: "Light Violet", hex: "#9B7DFF" },
  { label: "Gold", hex: "#FFE11A" },
];

function applyCruiseBrushToRoot(cfg: CruiseHeroBrushConfig) {
  const root = document.documentElement;
  root.dataset.cruiseBrushMode = cfg.mode;
  root.style.setProperty("--cruise-brush-url", BRUSH_URLS[cfg.brushId]);
  root.style.setProperty(
    "--cruise-cutout-ratio",
    cfg.brushId === "hero-edge" ? "0.96" : "0.52",
  );
  root.style.setProperty("--cruise-brush-color", cfg.color);
  root.style.setProperty("--cruise-brush-h", `${cfg.heightPx}px`);
  root.style.setProperty("--cruise-brush-x", `${cfg.offsetXPx}px`);
  root.style.setProperty("--cruise-brush-y", `${cfg.offsetYPx}px`);
  root.style.setProperty("--cruise-brush-w", `${cfg.widthPct}%`);
  root.style.setProperty("--cruise-brush-rot", `${cfg.rotateDeg}deg`);
  root.style.setProperty("--cruise-brush-rx", `${cfg.rotateXDeg}deg`);
  root.style.setProperty("--cruise-brush-ry", `${cfg.rotateYDeg}deg`);
  root.style.setProperty("--cruise-brush-opacity", String(cfg.opacity));
  root.style.setProperty("--cruise-brush-sx", cfg.flipX ? "-1" : "1");
  root.style.setProperty("--cruise-brush-sy", cfg.flipY ? "-1" : "1");
  root.style.setProperty("--cruise-accent-url", BRUSH_URLS[cfg.accentBrushId]);
  root.style.setProperty("--cruise-accent-color", cfg.accentColor);
  root.style.setProperty(
    "--cruise-accent-opacity",
    cfg.accentEnabled ? String(cfg.accentOpacity) : "0",
  );
  root.style.setProperty("--cruise-accent-h", `${cfg.accentHeightPx}px`);
  root.style.setProperty("--cruise-accent-w", `${cfg.accentWidthPct}%`);
  root.style.setProperty("--cruise-accent-x", `${cfg.accentOffsetXPx}px`);
  root.style.setProperty("--cruise-accent-y", `${cfg.accentOffsetYPx}px`);
  root.style.setProperty("--cruise-accent-rot", `${cfg.accentRotateDeg}deg`);
  root.style.setProperty("--cruise-accent-glow", `${cfg.accentGlowPx}px`);
  root.style.setProperty("--cruise-accent-sx", cfg.accentFlipX ? "-1" : "1");
  root.style.setProperty("--cruise-accent-sy", cfg.accentFlipY ? "-1" : "1");
}

function loadSaved(): CruiseHeroBrushConfig {
  if (typeof window === "undefined") return DEFAULT_CRUISE_BRUSH;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CRUISE_BRUSH;
    return { ...DEFAULT_CRUISE_BRUSH, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CRUISE_BRUSH;
  }
}

const emptySubscribe = () => () => {};

export default function CruiseHeroBrushTuner() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const [cfg, setCfg] = useState<CruiseHeroBrushConfig>(loadSaved);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    applyCruiseBrushToRoot(cfg);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      // ignore storage errors
    }
  }, [cfg]);

  if (!isClient) return null;

  const OVERLAY_KEYS = new Set<keyof CruiseHeroBrushConfig>([
    "color",
    "rotateDeg",
    "rotateXDeg",
    "rotateYDeg",
    "opacity",
    "flipX",
    "flipY",
  ]);

  const update = <K extends keyof CruiseHeroBrushConfig>(
    key: K,
    val: CruiseHeroBrushConfig[K],
  ) => {
    setCfg((prev) => ({
      ...prev,
      [key]: val,
      ...(OVERLAY_KEYS.has(key) && prev.mode === "cutout" ? { mode: "both" as const } : {}),
    }));
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(JSON.stringify(cfg, null, 2)).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return createPortal(
    <div className="fixed right-6 bottom-24 z-[9999] flex flex-col items-end gap-2">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex cursor-pointer items-center gap-2 rounded-full bg-[#FFE11A] px-4 py-2 text-xs font-extrabold tracking-wider text-[#0B0912] uppercase shadow-xl transition-transform hover:scale-105"
        >
          <Paintbrush className="h-3.5 w-3.5 text-[#0B0912]" />
          <span>Cruise Brush Edge</span>
        </button>
      ) : (
        <aside
          aria-label="Cruise Hero Brush Edge Controls"
          className="w-[330px] max-h-[82vh] overflow-y-auto rounded-[20px] border border-[#9B7DFF]/40 bg-[#16121F]/96 p-4 text-xs text-[#F6F3FC] shadow-2xl backdrop-blur-xl"
        >
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Paintbrush className="h-4 w-4 text-[#FFE11A]" />
              <span className="font-bold tracking-wider uppercase">
                Cruise Brush Edge
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Cruise Brush Edge controls"
              className="cursor-pointer rounded-full p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 8 Live Colored Brush Presets */}
          <div className="mb-3 border-b border-white/10 pb-3">
            <span className="mb-1.5 block text-[10px] font-bold tracking-widest text-[#FFE11A] uppercase">
              Colored Brush Examples (Click Live)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {COLORED_PRESETS.map((preset) => {
                const active = cfg.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setCfg((prev) => ({
                        ...prev,
                        ...preset.patch,
                        presetId: preset.id,
                      }))
                    }
                    className={`flex cursor-pointer items-center gap-2 border px-2 py-1.5 text-left text-[11px] font-bold transition-colors ${
                      active
                        ? "border-[#FFE11A] bg-[#FFE11A] text-[#0B0912]"
                        : "border-white/10 bg-[#0B0912]/75 text-[#F6F3FC] hover:border-[#9B7DFF]"
                    }`}
                  >
                    <span
                      style={
                        {
                          "--swatch-a": preset.swatchA,
                          "--swatch-b": preset.swatchB,
                        } as React.CSSProperties
                      }
                      className="h-3.5 w-3.5 shrink-0 border border-white/25 bg-[linear-gradient(135deg,var(--swatch-a)_50%,var(--swatch-b)_50%)]"
                    />
                    <span className="truncate">
                      {preset.id} · {preset.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode */}
          <div className="mb-3">
            <span className="mb-1.5 block text-[10px] font-bold tracking-widest text-[#9B7DFF] uppercase">
              Edge Mode
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "cutout", label: "Cutout Mask" },
                  { id: "overlay", label: "Paint Stroke" },
                  { id: "both", label: "Both" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => update("mode", m.id)}
                  className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                    cfg.mode === m.id
                      ? "border-[#FFE11A] bg-[#FFE11A] text-[#0B0912]"
                      : "border-white/10 bg-[#0B0912]/70 text-white/80 hover:border-[#9B7DFF]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Brush Texture */}
          <div className="mb-3">
            <span className="mb-1.5 block text-[10px] font-bold tracking-widest text-[#9B7DFF] uppercase">
              Brush Texture
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "hero-edge", label: "Wide Edge" },
                  { id: "brush-1", label: "Brush 1" },
                  { id: "brush-2", label: "Brush 2" },
                  { id: "brush-3", label: "Brush 3" },
                  { id: "impasto", label: "Impasto" },
                ] as const
              ).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => update("brushId", b.id)}
                  className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors ${
                    cfg.brushId === b.id
                      ? "border-[#FFE11A] bg-[#FFE11A] text-[#0B0912]"
                      : "border-white/10 bg-[#0B0912]/70 text-white/80 hover:border-[#9B7DFF]"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Color (for Overlay / Both) */}
          <div className="mb-3 border-t border-white/10 pt-3">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-white/80">
                Stroke Color
              </span>
              <span className="font-mono text-[10px] text-[#FFE11A]">
                {cfg.color.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.label}
                  aria-label={`Stroke color ${sw.label}`}
                  onClick={() => update("color", sw.hex)}
                  style={{ "--swatch-bg": sw.hex } as React.CSSProperties}
                  className={`h-5 w-5 cursor-pointer rounded-full border bg-[var(--swatch-bg)] transition-transform hover:scale-110 ${
                    cfg.color.toUpperCase() === sw.hex
                      ? "border-[#FFE11A] ring-2 ring-[#FFE11A]/60"
                      : "border-white/25"
                  }`}
                />
              ))}
              <input
                type="color"
                aria-label="Custom stroke color"
                value={cfg.color}
                onChange={(e) => update("color", e.target.value)}
                className="ml-auto h-5 w-8 cursor-pointer rounded border border-white/20 bg-transparent p-0"
              />
            </div>
          </div>

          {/* Sliders */}
          <div className="mb-3 space-y-2.5 border-t border-white/10 pt-3">
            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-white/80">Brush Height</span>
                <span className="font-mono text-[#FFE11A]">{cfg.heightPx}px</span>
              </div>
              <input
                type="range"
                min={40}
                max={320}
                step={2}
                value={cfg.heightPx}
                onChange={(e) => update("heightPx", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-white/80">Position X</span>
                <span className="font-mono text-[#FFE11A]">{cfg.offsetXPx}px</span>
              </div>
              <input
                type="range"
                min={-600}
                max={600}
                step={2}
                value={cfg.offsetXPx}
                onChange={(e) => update("offsetXPx", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-white/80">Position Y</span>
                <span className="font-mono text-[#FFE11A]">{cfg.offsetYPx}px</span>
              </div>
              <input
                type="range"
                min={-400}
                max={400}
                step={2}
                value={cfg.offsetYPx}
                onChange={(e) => update("offsetYPx", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-white/80">Width</span>
                <span className="font-mono text-[#FFE11A]">{cfg.widthPct}%</span>
              </div>
              <input
                type="range"
                min={60}
                max={200}
                step={2}
                value={cfg.widthPct}
                onChange={(e) => update("widthPct", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-white/80">Rotation (Z)</span>
                <span className="font-mono text-[#FFE11A]">
                  {cfg.rotateDeg.toFixed(1)}°
                </span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                step={0.5}
                value={cfg.rotateDeg}
                onChange={(e) => update("rotateDeg", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-white/80">Rotate X</span>
                <span className="font-mono text-[#FFE11A]">
                  {cfg.rotateXDeg.toFixed(0)}°
                </span>
              </div>
              <input
                type="range"
                min={-75}
                max={75}
                step={1}
                value={cfg.rotateXDeg}
                onChange={(e) => update("rotateXDeg", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-white/80">Rotate Y</span>
                <span className="font-mono text-[#FFE11A]">
                  {cfg.rotateYDeg.toFixed(0)}°
                </span>
              </div>
              <input
                type="range"
                min={-75}
                max={75}
                step={1}
                value={cfg.rotateYDeg}
                onChange={(e) => update("rotateYDeg", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-white/80">Stroke Opacity</span>
                <span className="font-mono text-[#FFE11A]">
                  {Math.round(cfg.opacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.02}
                value={cfg.opacity}
                onChange={(e) => update("opacity", Number(e.target.value))}
                className="w-full accent-[#FFE11A]"
              />
            </div>
          </div>

          {/* Colored Accent Pass */}
          <div className="mb-3 space-y-2.5 border-t border-white/10 pt-3">
            <Toggle
              checked={cfg.accentEnabled}
              onChange={(v) => update("accentEnabled", v)}
              label="Colored Accent Brush Pass"
              size="sm"
            />
            {cfg.accentEnabled && (
              <>
                {/* Accent Brush Type */}
                <div>
                  <span className="mb-1 block text-[10px] font-bold tracking-widest text-[#9B7DFF] uppercase">
                    Accent Brush Type
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "hero-edge", label: "Wide Edge" },
                        { id: "brush-1", label: "Brush 1" },
                        { id: "brush-2", label: "Brush 2" },
                        { id: "brush-3", label: "Brush 3" },
                        { id: "impasto", label: "Impasto" },
                      ] as const
                    ).map((b) => (
                      <button
                        key={`acc-type-${b.id}`}
                        type="button"
                        onClick={() => update("accentBrushId", b.id)}
                        className={`cursor-pointer border px-2 py-1 text-[11px] font-bold transition-colors ${
                          cfg.accentBrushId === b.id
                            ? "border-[#FFE11A] bg-[#FFE11A] text-[#0B0912]"
                            : "border-white/10 bg-[#0B0912]/70 text-white/80 hover:border-[#9B7DFF]"
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Accent Color */}
                <div className="flex items-center gap-1.5 pt-1">
                  {SWATCHES.map((sw) => (
                    <button
                      key={`acc-${sw.hex}`}
                      type="button"
                      title={`Accent ${sw.label}`}
                      aria-label={`Accent color ${sw.label}`}
                      onClick={() => update("accentColor", sw.hex)}
                      style={{ "--swatch-bg": sw.hex } as React.CSSProperties}
                      className={`h-5 w-5 cursor-pointer rounded-full border bg-[var(--swatch-bg)] transition-transform hover:scale-110 ${
                        cfg.accentColor.toUpperCase() === sw.hex
                          ? "border-[#FFE11A] ring-2 ring-[#FFE11A]/60"
                          : "border-white/25"
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom accent stroke color"
                    value={cfg.accentColor}
                    onChange={(e) => update("accentColor", e.target.value)}
                    className="ml-auto h-5 w-8 cursor-pointer border border-white/20 bg-transparent p-0"
                  />
                </div>

                {/* Accent X / Y / Rotation / Height / Width / Opacity / Glow */}
                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/80">Accent Position X</span>
                    <span className="font-mono text-[#FFE11A]">{cfg.accentOffsetXPx}px</span>
                  </div>
                  <input
                    type="range"
                    min={-300}
                    max={300}
                    step={2}
                    value={cfg.accentOffsetXPx}
                    onChange={(e) => update("accentOffsetXPx", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/80">Accent Position Y</span>
                    <span className="font-mono text-[#FFE11A]">{cfg.accentOffsetYPx}px</span>
                  </div>
                  <input
                    type="range"
                    min={-220}
                    max={220}
                    step={2}
                    value={cfg.accentOffsetYPx}
                    onChange={(e) => update("accentOffsetYPx", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/80">Accent Rotation</span>
                    <span className="font-mono text-[#FFE11A]">
                      {cfg.accentRotateDeg.toFixed(1)}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    step={0.2}
                    value={cfg.accentRotateDeg}
                    onChange={(e) => update("accentRotateDeg", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/80">Accent Height</span>
                    <span className="font-mono text-[#FFE11A]">{cfg.accentHeightPx}px</span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={320}
                    step={2}
                    value={cfg.accentHeightPx}
                    onChange={(e) => update("accentHeightPx", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/80">Accent Width</span>
                    <span className="font-mono text-[#FFE11A]">{cfg.accentWidthPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={180}
                    step={2}
                    value={cfg.accentWidthPct}
                    onChange={(e) => update("accentWidthPct", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/80">Accent Opacity</span>
                    <span className="font-mono text-[#FFE11A]">
                      {Math.round(cfg.accentOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.02}
                    value={cfg.accentOpacity}
                    onChange={(e) => update("accentOpacity", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-white/80">Accent Glow</span>
                    <span className="font-mono text-[#FFE11A]">{cfg.accentGlowPx}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={48}
                    step={2}
                    value={cfg.accentGlowPx}
                    onChange={(e) => update("accentGlowPx", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <Toggle
                    checked={cfg.accentFlipX}
                    onChange={(v) => update("accentFlipX", v)}
                    label="Accent Flip Horizontal"
                    size="sm"
                  />
                  <Toggle
                    checked={cfg.accentFlipY}
                    onChange={(v) => update("accentFlipY", v)}
                    label="Accent Flip Vertical"
                    size="sm"
                  />
                </div>
              </>
            )}
          </div>

          {/* Toggles */}
          <div className="mb-4 flex flex-col gap-2.5 border-t border-white/10 pt-3">
            <Toggle
              checked={cfg.flipX}
              onChange={(v) => update("flipX", v)}
              label="Flip Horizontal"
              size="sm"
            />
            <Toggle
              checked={cfg.flipY}
              onChange={(v) => update("flipY", v)}
              label="Flip Vertical"
              size="sm"
            />
          </div>

          <div className="flex items-center gap-2 border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={handleCopy}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#FFE11A] px-3 py-2 text-[11px] font-bold tracking-wider text-[#0B0912] uppercase"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied JSON" : "Copy JSON"}</span>
            </button>
            <button
              type="button"
              onClick={() => setCfg(DEFAULT_CRUISE_BRUSH)}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-full border border-white/20 px-3 py-2 text-[11px] font-bold text-white/80 hover:border-[#9B7DFF] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </aside>
      )}
    </div>,
    document.body,
  );
}

