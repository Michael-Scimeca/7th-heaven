"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Copy, Eye, EyeOff, Film, Palette, Play, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { Toggle } from "@/components/Toggle";
import {
  DEFAULT_PRELOADER_GRAIN,
  PRELOADER_PREVIEW_EVENT,
  readPreloaderGrainSettings,
  savePreloaderGrainSettings,
  type PreloaderBgMode,
  type PreloaderGrainSettings,
  type PreloaderOverlayBlend,
} from "@/app/kaishou-brush-demo/brushRenderers";

type TunerTab = "preloader" | "site";

const PRELOADER_OVERLAY_BLENDS: { id: PreloaderOverlayBlend; label: string }[] = [
  { id: "soft-light", label: "soft-light" },
  { id: "color", label: "color" },
  { id: "multiply", label: "multiply" },
  { id: "overlay", label: "overlay" },
  { id: "screen", label: "screen" },
  { id: "source-over", label: "normal" },
];

const PRELOADER_BG_MODES: { id: PreloaderBgMode; label: string }[] = [
  { id: "both", label: "BG1 + BG2" },
  { id: "bg1", label: "BG1" },
  { id: "bg2", label: "BG2" },
  { id: "solid", label: "Solid" },
];

const PRELOADER_BG_SWATCHES = ["#0b0912", "#16121f", "#000000", "#1d1333"];

function formatGrainSpeed(fps: number): string {
  if (fps <= 0) return "0 fps (Static)";
  const ms = Math.round(1000 / fps);
  return ms >= 1000 ? `${fps} fps (${(ms / 1000).toFixed(1)}s)` : `${fps} fps (${ms}ms)`;
}

type BlendMode = "soft-light" | "color" | "multiply" | "overlay" | "screen" | "normal";

interface FilmOverlayState {
  colorTop: string;
  colorBottom: string;
  opacity: number;
  blend: BlendMode;
  brightness: number;
  angle: number;
}

interface FilmOverlayPreset {
  name: string;
  state: FilmOverlayState;
}

const STORAGE_KEY = "7h_film_overlay_v2";

const DEFAULT_STATE: FilmOverlayState = {
  colorTop: "#5b2ee6",
  colorBottom: "#0b0912",
  opacity: 0.55,
  blend: "soft-light",
  brightness: 1.05,
  angle: 180,
};

const BLEND_MODES: BlendMode[] = [
  "soft-light",
  "color",
  "multiply",
  "overlay",
  "screen",
  "normal",
];

const PRESETS: FilmOverlayPreset[] = [
  {
    name: "Raw Film",
    state: {
      colorTop: "#000000",
      colorBottom: "#000000",
      opacity: 0,
      blend: "normal",
      brightness: 1.0,
      angle: 180,
    },
  },
  {
    name: "Dark Purple",
    state: {
      colorTop: "#4a1275",
      colorBottom: "#000000",
      opacity: 0.6,
      blend: "soft-light",
      brightness: 1.1,
      angle: 180,
    },
  },
  {
    name: "Royal Color",
    state: {
      colorTop: "#5b1894",
      colorBottom: "#12031f",
      opacity: 0.72,
      blend: "color",
      brightness: 1.15,
      angle: 180,
    },
  },
  {
    name: "Obsidian Violet",
    state: {
      colorTop: "#310952",
      colorBottom: "#000000",
      opacity: 0.8,
      blend: "overlay",
      brightness: 1.2,
      angle: 180,
    },
  },
  {
    name: "Smoked Plum",
    state: {
      colorTop: "#52145c",
      colorBottom: "#09020d",
      opacity: 0.65,
      blend: "screen",
      brightness: 0.9,
      angle: 165,
    },
  },
  {
    name: "Midnight Indigo",
    state: {
      colorTop: "#1f1266",
      colorBottom: "#000000",
      opacity: 0.75,
      blend: "color",
      brightness: 1.12,
      angle: 180,
    },
  },
  {
    name: "Crimson Noir",
    state: {
      colorTop: "#7a0000",
      colorBottom: "#000000",
      opacity: 0.68,
      blend: "soft-light",
      brightness: 1.15,
      angle: 180,
    },
  },
  {
    name: "Deep Multiply",
    state: {
      colorTop: "#561487",
      colorBottom: "#090212",
      opacity: 0.75,
      blend: "multiply",
      brightness: 1.45,
      angle: 180,
    },
  },
];

function applyToRoot(s: FilmOverlayState) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--film-overlay-color-top", s.colorTop);
  root.style.setProperty("--film-overlay-color-bottom", s.colorBottom);
  root.style.setProperty("--film-overlay-opacity", String(s.opacity));
  root.style.setProperty("--film-overlay-blend", s.blend);
  root.style.setProperty("--film-grain-brightness", String(s.brightness));
  root.style.setProperty("--film-overlay-angle", `${s.angle}deg`);
}

function readInitialState(): FilmOverlayState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<FilmOverlayState>;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

const emptySubscribe = () => () => {};

export default function FilmOverlayTuner() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<TunerTab>("preloader");
  const [state, setState] = useState<FilmOverlayState>(readInitialState);
  const [grain, setGrain] = useState<PreloaderGrainSettings>(readPreloaderGrainSettings);
  const [pinned, setPinned] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    applyToRoot(state);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  useEffect(() => {
    savePreloaderGrainSettings(grain);
  }, [grain]);

  if (!mounted) return null;

  const update = <K extends keyof FilmOverlayState>(key: K, value: FilmOverlayState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const updateGrain = <K extends keyof PreloaderGrainSettings>(
    key: K,
    value: PreloaderGrainSettings[K],
  ) => {
    setGrain((prev) => ({ ...prev, [key]: value }));
  };

  const dispatchPreloaderAction = (action: "pin" | "unpin" | "replay") => {
    if (action === "pin") setPinned(true);
    if (action === "unpin" || action === "replay") setPinned(false);
    window.dispatchEvent(new CustomEvent(PRELOADER_PREVIEW_EVENT, { detail: { action } }));
  };

  const handleCopyGrain = () => {
    const json = JSON.stringify(grain, null, 2);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(json);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleCopyCss = () => {
    const css = `.site-film-bg-image {
  filter: brightness(${state.brightness}) contrast(1.04);
}
.site-film-bg-overlay {
  background: linear-gradient(${state.angle}deg, ${state.colorTop} 0%, ${state.colorBottom} 100%);
  opacity: ${state.opacity};
  mix-blend-mode: ${state.blend};
}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(css);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="fixed bottom-5 left-5 z-[100001] flex flex-col items-start gap-2.5">
      {open && (
        <div className="flex max-h-[calc(100vh-5rem)] w-[320px] max-w-[calc(100vw-2.5rem)] flex-col gap-4 overflow-y-auto rounded-xl border border-white/15 bg-black/85 p-4 text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              {tab === "preloader" ? (
                <Film className="h-4 w-4 text-[#FFE11A]" />
              ) : (
                <Palette className="h-4 w-4 text-white/80" />
              )}
              <span className="text-xs font-bold tracking-wider uppercase">
                {tab === "preloader" ? "Preloader Grain" : "Grain Color Overlay"}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  tab === "preloader" ? setGrain(DEFAULT_PRELOADER_GRAIN) : setState(DEFAULT_STATE)
                }
                title="Reset to default"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Minimize panel"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-white/5 p-1">
            <button
              type="button"
              onClick={() => setTab("preloader")}
              className={`cursor-pointer rounded-md py-1.5 text-[11px] font-bold uppercase transition-colors ${
                tab === "preloader"
                  ? "bg-[#5B2EE6] text-[#F6F3FC]"
                  : "text-white/65 hover:text-white"
              }`}
            >
              Preloader Grain
            </button>
            <button
              type="button"
              onClick={() => setTab("site")}
              className={`cursor-pointer rounded-md py-1.5 text-[11px] font-bold uppercase transition-colors ${
                tab === "site"
                  ? "bg-[#5B2EE6] text-[#F6F3FC]"
                  : "text-white/65 hover:text-white"
              }`}
            >
              Site Overlay
            </button>
          </div>

          {tab === "preloader" ? (
            <>
              {/* Pin Live + Replay controls */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => dispatchPreloaderAction(pinned ? "unpin" : "pin")}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-[11px] font-bold uppercase transition-opacity hover:opacity-90 ${
                    pinned
                      ? "bg-[#FFE11A] text-[#0B0912]"
                      : "border border-white/20 bg-white/10 text-white"
                  }`}
                >
                  {pinned ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{pinned ? "Hide Live" : "Pin Live"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => dispatchPreloaderAction("replay")}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#5B2EE6] py-2 text-[11px] font-bold uppercase text-[#F6F3FC] transition-opacity hover:opacity-90"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Replay</span>
                </button>
              </div>

              {/* Background Mode + Background Color */}
              <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] text-white/65">Background Image</span>
                  <div className="grid grid-cols-4 gap-1">
                    {PRELOADER_BG_MODES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updateGrain("bgMode", m.id)}
                        className={`cursor-pointer rounded-md py-1 text-[10px] font-bold uppercase transition-colors ${
                          grain.bgMode === m.id
                            ? "bg-[#FFE11A] text-[#0B0912]"
                            : "border border-white/15 bg-white/5 text-white/75 hover:text-white"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <label className="flex flex-1 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-white/70">
                    <input
                      type="color"
                      value={grain.bgColor}
                      onChange={(e) => updateGrain("bgColor", e.target.value)}
                      className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-[11px] text-white">{grain.bgColor}</span>
                  </label>
                  <div className="flex items-center gap-1">
                    {PRELOADER_BG_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        title={hex}
                        onClick={() => updateGrain("bgColor", hex)}
                        style={{ "--swatch-top": hex, "--swatch-bottom": hex } as React.CSSProperties}
                        className={`film-preset-swatch h-5 w-5 cursor-pointer rounded-full border ${
                          grain.bgColor.toLowerCase() === hex
                            ? "border-[#FFE11A]"
                            : "border-white/25"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Film Grain Sliders */}
              <div className="flex flex-col gap-2.5">
                <label className="flex flex-col gap-1 text-[11px] text-white/70">
                  <div className="flex justify-between">
                    <span>Flicker Intensity</span>
                    <span className="font-mono text-white">
                      {Math.round(grain.flickerAmount * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={grain.flickerAmount}
                    onChange={(e) => updateGrain("flickerAmount", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-white/70">
                  <div className="flex justify-between">
                    <span>Crossfade Smoothness</span>
                    <span className="font-mono text-white">
                      {Math.round(grain.crossfade * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={grain.crossfade}
                    onChange={(e) => updateGrain("crossfade", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-white/70">
                  <div className="flex justify-between">
                    <span>Grain Switch Speed</span>
                    <span className="font-mono text-white">
                      {formatGrainSpeed(grain.grainFps)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    step={0.5}
                    value={grain.grainFps}
                    onChange={(e) => updateGrain("grainFps", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-white/70">
                  <div className="flex justify-between">
                    <span>Grain Opacity</span>
                    <span className="font-mono text-white">
                      {Math.round(grain.grainOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={grain.grainOpacity}
                    onChange={(e) => updateGrain("grainOpacity", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-white/70">
                  <div className="flex justify-between">
                    <span>BG2 Dust Mix</span>
                    <span className="font-mono text-white">
                      {Math.round(grain.bg2Mix * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.35}
                    step={0.01}
                    value={grain.bg2Mix}
                    onChange={(e) => updateGrain("bg2Mix", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-white/70">
                  <div className="flex justify-between">
                    <span>7th Heaven Text Opacity</span>
                    <span className="font-mono text-white">
                      {Math.round(grain.textOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.4}
                    step={0.01}
                    value={grain.textOpacity}
                    onChange={(e) => updateGrain("textOpacity", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[11px] text-white/70">
                  <div className="flex justify-between">
                    <span>7th Heaven Text Blur</span>
                    <span className="font-mono text-white">{grain.textBlurPx}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={18}
                    step={1}
                    value={grain.textBlurPx}
                    onChange={(e) => updateGrain("textBlurPx", Number(e.target.value))}
                    className="w-full accent-[#FFE11A]"
                  />
                </label>

                {/* Background Gradient Overlay Controls */}
                <div className="flex flex-col gap-2 border-t border-white/10 pt-2">
                  <span className="text-[11px] font-bold tracking-wider uppercase text-white/80">
                    BG Gradient Overlay
                  </span>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1 text-[11px] text-white/65">
                      <span>Top Color</span>
                      <div className="flex items-center gap-2 border border-white/15 bg-white/5 px-2 py-1">
                        <input
                          type="color"
                          value={grain.bgOverlayTop}
                          onChange={(e) => updateGrain("bgOverlayTop", e.target.value)}
                          className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-[11px] text-white">
                          {grain.bgOverlayTop}
                        </span>
                      </div>
                    </label>
                    <label className="flex flex-col gap-1 text-[11px] text-white/65">
                      <span>Bottom Color</span>
                      <div className="flex items-center gap-2 border border-white/15 bg-white/5 px-2 py-1">
                        <input
                          type="color"
                          value={grain.bgOverlayBottom}
                          onChange={(e) => updateGrain("bgOverlayBottom", e.target.value)}
                          className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-[11px] text-white">
                          {grain.bgOverlayBottom}
                        </span>
                      </div>
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {PRELOADER_OVERLAY_BLENDS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updateGrain("bgOverlayBlend", m.id)}
                        className={`cursor-pointer px-2 py-1 text-[10px] font-medium transition-colors ${
                          grain.bgOverlayBlend === m.id
                            ? "bg-[#FFE11A] text-[#0B0912]"
                            : "border border-white/15 bg-white/5 text-white/75 hover:text-white"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <label className="flex flex-col gap-1 text-[11px] text-white/70">
                    <div className="flex justify-between">
                      <span>Overlay Opacity</span>
                      <span className="font-mono text-white">
                        {Math.round(grain.bgOverlayOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={grain.bgOverlayOpacity}
                      onChange={(e) => updateGrain("bgOverlayOpacity", Number(e.target.value))}
                      className="w-full accent-[#FFE11A]"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px] text-white/70">
                    <div className="flex justify-between">
                      <span>Overlay Angle</span>
                      <span className="font-mono text-white">{grain.bgOverlayAngle}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={5}
                      value={grain.bgOverlayAngle}
                      onChange={(e) => updateGrain("bgOverlayAngle", Number(e.target.value))}
                      className="w-full accent-[#FFE11A]"
                    />
                  </label>
                </div>

                {/* Top-to-Bottom Text Gradient Controls */}
                <div className="flex flex-col gap-2 border-t border-white/10 pt-2">
                  <span className="text-[11px] font-bold tracking-wider uppercase text-white/80">
                    Text Gradient (Top → Bottom)
                  </span>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1 text-[11px] text-white/65">
                      <span>Top Color</span>
                      <div className="flex items-center gap-2 border border-white/15 bg-white/5 px-2 py-1">
                        <input
                          type="color"
                          value={grain.textGradTop}
                          onChange={(e) => updateGrain("textGradTop", e.target.value)}
                          className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-[11px] text-white">
                          {grain.textGradTop}
                        </span>
                      </div>
                    </label>
                    <label className="flex flex-col gap-1 text-[11px] text-white/65">
                      <span>Bottom Color</span>
                      <div className="flex items-center gap-2 border border-white/15 bg-white/5 px-2 py-1">
                        <input
                          type="color"
                          value={grain.textGradBottom}
                          onChange={(e) => updateGrain("textGradBottom", e.target.value)}
                          className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                        />
                        <span className="font-mono text-[11px] text-white">
                          {grain.textGradBottom}
                        </span>
                      </div>
                    </label>
                  </div>

                  <label className="flex flex-col gap-1 text-[11px] text-white/70">
                    <div className="flex justify-between">
                      <span>Top Stop Opacity</span>
                      <span className="font-mono text-white">
                        {Math.round(grain.textGradTopAlpha * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={grain.textGradTopAlpha}
                      onChange={(e) => updateGrain("textGradTopAlpha", Number(e.target.value))}
                      className="w-full accent-[#FFE11A]"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px] text-white/70">
                    <div className="flex justify-between">
                      <span>Bottom Stop Opacity</span>
                      <span className="font-mono text-white">
                        {Math.round(grain.textGradBottomAlpha * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={grain.textGradBottomAlpha}
                      onChange={(e) => updateGrain("textGradBottomAlpha", Number(e.target.value))}
                      className="w-full accent-[#FFE11A]"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-[11px] text-white/70">
                    <div className="flex justify-between">
                      <span>Gradient Midpoint</span>
                      <span className="font-mono text-white">
                        {Math.round(grain.textGradStop * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={0.95}
                      step={0.05}
                      value={grain.textGradStop}
                      onChange={(e) => updateGrain("textGradStop", Number(e.target.value))}
                      className="w-full accent-[#FFE11A]"
                    />
                  </label>
                </div>

                <div className="pt-1">
                  <Toggle
                    size="sm"
                    checked={grain.mirrorFlip}
                    onChange={(checked) => updateGrain("mirrorFlip", checked)}
                    label="Mirror Flip Frames"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyGrain}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white py-2 text-xs font-bold uppercase text-black transition-opacity hover:opacity-90"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied Grain Settings</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Grain Settings</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <>
          {/* Presets */}
          <div className="grid grid-cols-2 gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => setState(preset.state)}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-left text-xs text-white/85 transition-colors hover:border-white/35 hover:bg-white/10"
              >
                <span
                  style={
                    {
                      "--swatch-top": preset.state.colorTop,
                      "--swatch-bottom": preset.state.colorBottom,
                    } as React.CSSProperties
                  }
                  className="film-preset-swatch h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
                />
                <span className="truncate">{preset.name}</span>
              </button>
            ))}
          </div>

          {/* Top & Bottom Color Pickers */}
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 text-[11px] text-white/65">
              <span>Top Color</span>
              <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-2 py-1">
                <input
                  type="color"
                  value={state.colorTop}
                  onChange={(e) => update("colorTop", e.target.value)}
                  className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[11px] text-white">{state.colorTop}</span>
              </div>
            </label>
            <label className="flex flex-col gap-1 text-[11px] text-white/65">
              <span>Bottom Color</span>
              <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-2 py-1">
                <input
                  type="color"
                  value={state.colorBottom}
                  onChange={(e) => update("colorBottom", e.target.value)}
                  className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[11px] text-white">{state.colorBottom}</span>
              </div>
            </label>
          </div>

          {/* Blend Modes */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] text-white/65">Blend Mode</span>
            <div className="flex flex-wrap gap-1">
              {BLEND_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => update("blend", mode)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    state.blend === mode
                      ? "bg-white text-black"
                      : "border border-white/15 bg-white/5 text-white/75 hover:text-white"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="flex flex-col gap-2.5">
            <label className="flex flex-col gap-1 text-[11px] text-white/70">
              <div className="flex justify-between">
                <span>Overlay Opacity</span>
                <span className="font-mono text-white">{Math.round(state.opacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={state.opacity}
                onChange={(e) => update("opacity", Number(e.target.value))}
                className="w-full accent-white"
              />
            </label>

            <label className="flex flex-col gap-1 text-[11px] text-white/70">
              <div className="flex justify-between">
                <span>Film Grain Brightness</span>
                <span className="font-mono text-white">{Math.round(state.brightness * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.8}
                step={0.05}
                value={state.brightness}
                onChange={(e) => update("brightness", Number(e.target.value))}
                className="w-full accent-white"
              />
            </label>

            <label className="flex flex-col gap-1 text-[11px] text-white/70">
              <div className="flex justify-between">
                <span>Gradient Angle</span>
                <span className="font-mono text-white">{state.angle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                step={5}
                value={state.angle}
                onChange={(e) => update("angle", Number(e.target.value))}
                className="w-full accent-white"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handleCopyCss}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white py-2 text-xs font-bold uppercase text-black transition-opacity hover:opacity-90"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied CSS</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Overlay CSS</span>
              </>
            )}
          </button>
            </>
          )}
        </div>
      )}

      {/* Toggle Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-black/80 px-3.5 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-xl transition-colors hover:border-white/45"
      >
        <span
          style={
            {
              "--swatch-top": state.colorTop,
              "--swatch-bottom": state.colorBottom,
            } as React.CSSProperties
          }
          className="film-preset-swatch h-3.5 w-3.5 rounded-full border border-white/30"
        />
        <span>Grain Overlay</span>
        <span className="font-mono text-[11px] text-white/65">
          {Math.round(state.opacity * 100)}% {state.blend}
        </span>
        <SlidersHorizontal className="h-3.5 w-3.5 text-white/75" />
      </button>
    </div>
  );
}

