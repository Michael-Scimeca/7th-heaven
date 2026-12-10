"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SlidersHorizontal, Copy, Check, RotateCcw, ChevronDown, ChevronUp } from "lucide-react";

interface HeaderBackdropConfig {
  colorMode: "black" | "ground";
  normalHeightPx: number;
  showsNavHeightPx: number;
  topAlpha: number;
  midAlpha: number;
  normalMidStopPct: number;
  showsNavMidStopPct: number;
  blurPx: number;
}

const DEFAULT_CONFIG: HeaderBackdropConfig = {
  colorMode: "black",
  normalHeightPx: 130,
  showsNavHeightPx: 235,
  topAlpha: 0.96,
  midAlpha: 0.82,
  normalMidStopPct: 55,
  showsNavMidStopPct: 68,
  blurPx: 0,
};

const STORAGE_KEY = "7h_header_backdrop_v2";
const emptySubscribe = () => () => {};

function readStoredConfig(): HeaderBackdropConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

function applyConfig(cfg: HeaderBackdropConfig) {
  const root = document.documentElement;
  root.style.setProperty(
    "--hdr-grad-rgb",
    cfg.colorMode === "black" ? "0, 0, 0" : "11, 9, 18",
  );
  root.style.setProperty("--hdr-grad-h", `${cfg.normalHeightPx}px`);
  root.style.setProperty("--hdr-stuck-h", `${cfg.showsNavHeightPx}px`);
  root.style.setProperty("--hdr-top-alpha", String(cfg.topAlpha));
  root.style.setProperty("--hdr-mid-alpha", String(cfg.midAlpha));
  root.style.setProperty("--hdr-mid-stop", `${cfg.normalMidStopPct}%`);
  root.style.setProperty("--hdr-stuck-mid-stop", `${cfg.showsNavMidStopPct}%`);
  root.style.setProperty("--hdr-blur", `${cfg.blurPx}px`);
}

export default function HeaderBackdropTuner() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(true);
  const [config, setConfig] = useState<HeaderBackdropConfig>(() => readStoredConfig());
  const [copied, setCopied] = useState(false);
  const [isShowsStuck, setIsShowsStuck] = useState(false);

  useEffect(() => {
    if (!mounted) return;
    applyConfig(config);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore storage errors
    }
  }, [config, mounted]);

  useEffect(() => {
    if (!mounted) return;
    const html = document.documentElement;
    const sync = () => setIsShowsStuck(html.classList.contains("tour-sort-stuck"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, [mounted]);

  if (!mounted) return null;

  const updateNum = (key: Exclude<keyof HeaderBackdropConfig, "colorMode">, val: number) => {
    setConfig((prev) => ({ ...prev, [key]: val }));
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const sliders: {
    key: Exclude<keyof HeaderBackdropConfig, "colorMode">;
    label: string;
    min: number;
    max: number;
    step: number;
    fmt: (v: number) => string;
  }[] = [
    { key: "normalHeightPx", label: "Normal Shadow Height", min: 60, max: 320, step: 5, fmt: (v) => `${v}px` },
    { key: "showsNavHeightPx", label: "Shows Nav Height", min: 120, max: 440, step: 5, fmt: (v) => `${v}px` },
    { key: "topAlpha", label: "Top Black Opacity", min: 0, max: 1, step: 0.02, fmt: (v) => `${Math.round(v * 100)}%` },
    { key: "midAlpha", label: "Mid Opacity", min: 0, max: 1, step: 0.02, fmt: (v) => `${Math.round(v * 100)}%` },
    { key: "normalMidStopPct", label: "Normal Mid Stop", min: 10, max: 95, step: 1, fmt: (v) => `${v}%` },
    { key: "showsNavMidStopPct", label: "Shows Nav Mid Stop", min: 10, max: 95, step: 1, fmt: (v) => `${v}%` },
    { key: "blurPx", label: "Backdrop Blur", min: 0, max: 24, step: 1, fmt: (v) => `${v}px` },
  ];

  return (
    <aside
      aria-label="Header shadow height controls"
      className="fixed bottom-4 right-4 z-[100020] w-72 border border-[#9B7DFF]/45 bg-[#0B0912]/95 text-[#F6F3FC] shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between border-b border-[#9B7DFF]/25 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#FFE11A]" />
          <span className="font-condensed text-xs font-extrabold uppercase tracking-widest text-[#FFE11A]">
            Header Shadow
          </span>
          <span
            className={`px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
              isShowsStuck
                ? "bg-[#5B2EE6] text-[#F6F3FC]"
                : "bg-[#16121F] text-[#9B7DFF]"
            }`}
          >
            {isShowsStuck ? "Shows Nav" : "Normal"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Collapse header shadow controls" : "Expand header shadow controls"}
          className="flex h-6 w-6 cursor-pointer items-center justify-center border border-[#9B7DFF]/30 text-[#F6F3FC]/75 hover:border-[#FFE11A] hover:text-[#FFE11A]"
        >
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        </button>
      </div>

      {open && (
        <div className="flex max-h-[72vh] flex-col gap-2.5 overflow-y-auto p-3.5">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setConfig((p) => ({ ...p, colorMode: "black" }))}
              className={`flex-1 cursor-pointer border py-1 font-condensed text-xs font-bold uppercase tracking-wider ${
                config.colorMode === "black"
                  ? "border-[#FFE11A] bg-[#FFE11A] text-[#0B0912]"
                  : "border-[#9B7DFF]/30 bg-[#16121F] text-[#F6F3FC]/75"
              }`}
            >
              Pure Black
            </button>
            <button
              type="button"
              onClick={() => setConfig((p) => ({ ...p, colorMode: "ground" }))}
              className={`flex-1 cursor-pointer border py-1 font-condensed text-xs font-bold uppercase tracking-wider ${
                config.colorMode === "ground"
                  ? "border-[#FFE11A] bg-[#FFE11A] text-[#0B0912]"
                  : "border-[#9B7DFF]/30 bg-[#16121F] text-[#F6F3FC]/75"
              }`}
            >
              Ground #0B0912
            </button>
          </div>

          {sliders.map((s) => (
            <div key={s.key} className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={`hdr-tuner-${s.key}`}
                  className="font-condensed text-[11px] font-bold uppercase tracking-wider text-[#F6F3FC]/80"
                >
                  {s.label}
                </label>
                <span className="font-mono text-xs font-bold text-[#FFE11A]">
                  {s.fmt(config[s.key])}
                </span>
              </div>
              <input
                id={`hdr-tuner-${s.key}`}
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={config[s.key]}
                onChange={(e) => updateNum(s.key, Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#FFE11A]"
              />
            </div>
          ))}

          <div className="mt-1 flex items-center gap-2 border-t border-[#9B7DFF]/20 pt-3">
            <button
              type="button"
              onClick={() => setConfig(DEFAULT_CONFIG)}
              className="flex cursor-pointer items-center justify-center gap-1.5 border border-[#9B7DFF]/35 bg-[#16121F] px-3 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider text-[#F6F3FC]/80 hover:border-[#9B7DFF] hover:text-[#F6F3FC]"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 bg-[#FFE11A] px-3 py-1.5 font-condensed text-xs font-extrabold uppercase tracking-wider text-[#0B0912] hover:brightness-105"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied JSON" : "Copy JSON"}
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
