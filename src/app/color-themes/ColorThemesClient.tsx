"use client";

import React, { useState } from "react";
import { Check, Copy, LayoutGrid, Maximize2, Palette } from "lucide-react";
import { ColorThemePreview } from "./ColorThemePreview";
import {
  COLOR_THEME_SYSTEMS,
  formatThemeCssVariables,
  type ColorThemeSystem,
} from "./themes";

export default function ColorThemesClient() {
  const [viewMode, setViewMode] = useState<"spotlight" | "compare">("spotlight");
  const [selectedId, setSelectedId] = useState<string>(COLOR_THEME_SYSTEMS[0].id);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeTheme: ColorThemeSystem =
    COLOR_THEME_SYSTEMS.find((t) => t.id === selectedId) || COLOR_THEME_SYSTEMS[0];

  const handleCopy = (key: string, value: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1600);
  };

  return (
    <main className="site-container flex flex-col gap-8 pt-28 pb-24">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
            Color Theme Design Systems
          </h1>
          <p className="max-w-2xl text-base text-white/75">
            Compare five curated Dark Purple, Black & White design systems on real 7th Heaven UI
            components. Click any swatch to copy its hex value or switch to Compare All 5.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-full border border-white/15 bg-black/60 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setViewMode("spotlight")}
            className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              viewMode === "spotlight"
                ? "bg-white text-black"
                : "text-white/75 hover:text-white"
            }`}
          >
            <Maximize2 className="h-4 w-4" />
            <span>Spotlight</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("compare")}
            className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              viewMode === "compare"
                ? "bg-white text-black"
                : "text-white/75 hover:text-white"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Compare All 5</span>
          </button>
        </div>
      </header>

      {viewMode === "spotlight" ? (
        <section aria-labelledby="active-theme-heading" className="flex flex-col gap-6">
          {/* 1-5 Theme Selector Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {COLOR_THEME_SYSTEMS.map((theme) => {
              const isSelected = theme.id === activeTheme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setSelectedId(theme.id)}
                  className={`flex cursor-pointer flex-col gap-2 rounded-[var(--radius-box)] border p-4 text-left transition-all ${
                    isSelected
                      ? "border-white bg-white/10 text-white"
                      : "border-white/10 bg-black/45 text-white/80 hover:border-white/30 hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-white/60">{theme.index}</span>
                    <div className="flex items-center gap-1">
                      {theme.swatches.map((s) => (
                        <span
                          key={s.name}
                          style={{ "--swatch-hex": s.hex } as React.CSSProperties}
                          className="ct-swatch-dot h-3 w-3 rounded-full border border-white/25"
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-white">{theme.name}</span>
                  <span className="text-xs text-white/60">{theme.subtitle}</span>
                </button>
              );
            })}
          </div>

          {/* Active Theme Header + Copy CSS */}
          <div className="flex flex-col gap-4 rounded-[var(--radius-box)] border border-white/10 bg-black/45 p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 id="active-theme-heading" className="text-xl font-semibold text-white">
                  {activeTheme.index}. {activeTheme.name}
                </h2>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-xs text-white/75">
                  {activeTheme.contrastNote}
                </span>
              </div>
              <p className="text-sm text-white/70">{activeTheme.vibe}</p>
            </div>

            <button
              type="button"
              onClick={() => handleCopy("css", formatThemeCssVariables(activeTheme))}
              className="flex shrink-0 cursor-pointer items-center gap-2 self-start rounded-full border border-white/25 bg-white px-4 py-2 text-xs font-bold uppercase text-black transition-opacity hover:opacity-90 md:self-center"
            >
              {copiedKey === "css" ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied CSS Tokens</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy CSS Tokens</span>
                </>
              )}
            </button>
          </div>

          {/* Swatches Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {activeTheme.swatches.map((swatch) => {
              const key = `${activeTheme.id}-${swatch.name}`;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleCopy(key, swatch.hex)}
                  className="flex cursor-pointer flex-col gap-2 rounded-[var(--radius-box)] border border-white/10 bg-black/50 p-3 text-left transition-colors hover:border-white/30"
                >
                  <div
                    style={{ "--swatch-hex": swatch.hex } as React.CSSProperties}
                    className="ct-swatch-dot h-12 w-full rounded border border-white/15"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">{swatch.name}</span>
                    <span className="font-mono text-[11px] text-white/70">
                      {copiedKey === key ? "Copied" : swatch.hex}
                    </span>
                  </div>
                  <span className="text-[11px] text-white/50">{swatch.role}</span>
                </button>
              );
            })}
          </div>

          {/* Live Full Component Preview */}
          <ColorThemePreview theme={activeTheme} />
        </section>
      ) : (
        <section aria-labelledby="compare-all-heading" className="flex flex-col gap-6">
          <h2 id="compare-all-heading" className="sr-only">
            Side-by-Side Comparison of All 5 Color Themes
          </h2>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {COLOR_THEME_SYSTEMS.map((theme) => (
              <article
                key={theme.id}
                className="flex flex-col gap-4 rounded-[var(--radius-box)] border border-white/10 bg-black/45 p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
                      <Palette className="h-4 w-4 text-white/60" />
                      <span>
                        {theme.index}. {theme.name}
                      </span>
                    </h3>
                    <p className="text-xs text-white/65">{theme.subtitle} — {theme.contrastNote}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(theme.id);
                      setViewMode("spotlight");
                    }}
                    className="shrink-0 cursor-pointer rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white hover:bg-white hover:text-black"
                  >
                    Inspect
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {theme.swatches.map((s) => (
                    <span
                      key={s.name}
                      className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[11px] text-white/80"
                    >
                      <span
                        style={{ "--swatch-hex": s.hex } as React.CSSProperties}
                        className="ct-swatch-dot h-2.5 w-2.5 rounded-full border border-white/25"
                      />
                      <span className="font-mono">{s.hex}</span>
                    </span>
                  ))}
                </div>

                <ColorThemePreview theme={theme} compact />
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

