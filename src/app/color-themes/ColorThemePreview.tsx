"use client";

import React from "react";
import { Calendar, MapPin, Play, Ticket } from "lucide-react";
import type { ColorThemeSystem } from "./themes";
import "./color-themes.css";

interface ColorThemePreviewProps {
  theme: ColorThemeSystem;
  compact?: boolean;
}

const SAMPLE_SHOWS = [
  {
    date: "DEC 05",
    venue: "Hollywood Casino",
    city: "Joliet, IL",
    tag: "UP NEXT",
    isNext: true,
  },
  {
    date: "DEC 19",
    venue: "Durty Nellie's",
    city: "Palatine, IL",
    tag: "FULL BAND",
    isNext: false,
  },
  {
    date: "DEC 27",
    venue: "Joe's Live",
    city: "Rosemont, IL",
    tag: "SPECIAL",
    isNext: false,
  },
];

export function ColorThemePreview({ theme, compact = false }: ColorThemePreviewProps) {
  const t = theme.tokens;
  const scopeVars = {
    "--ct-canvas-top": t.canvasTop,
    "--ct-canvas-mid": t.canvasMid,
    "--ct-canvas-bottom": t.canvasBottom,
    "--ct-surface": t.surface,
    "--ct-surface-hover": t.surfaceHover,
    "--ct-border": t.border,
    "--ct-border-strong": t.borderStrong,
    "--ct-ink-primary": t.inkPrimary,
    "--ct-ink-secondary": t.inkSecondary,
    "--ct-ink-muted": t.inkMuted,
    "--ct-accent": t.accent,
    "--ct-accent-hover": t.accentHover,
    "--ct-accent-ink": t.accentInk,
    "--ct-highlight": t.highlight,
    "--ct-highlight-ink": t.highlightInk,
    "--ct-badge-bg": t.badgeBg,
    "--ct-badge-text": t.badgeText,
    "--ct-giant-word": t.giantWord,
  } as React.CSSProperties;

  return (
    <div
      style={scopeVars}
      className="ct-canvas relative flex flex-col gap-6 overflow-hidden rounded-[var(--radius-box)] p-6"
    >
      {/* Mini Nav Bar */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
        <span className="font-display text-lg tracking-wide uppercase ct-ink-primary">
          7TH HEAVEN
        </span>
        <div className="hidden items-center gap-5 text-xs font-medium sm:flex">
          <span className="ct-ink-primary">Tour</span>
          <span className="ct-ink-secondary">Music</span>
          <span className="ct-ink-secondary">Members</span>
          <span className="ct-ink-muted">Contact</span>
        </div>
        <button
          type="button"
          className="ct-btn-primary cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold uppercase"
        >
          Book Band
        </button>
      </div>

      {/* Mini Hero Block with Blurred Monumental Wordmark */}
      <div className="relative overflow-hidden py-6 text-center">
        <span
          aria-hidden="true"
          className="ct-giant-word pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none font-display text-6xl tracking-wider uppercase sm:text-8xl"
        >
          7TH HEAVEN
        </span>
        <div className="relative z-10 mx-auto flex max-w-lg flex-col items-center gap-3">
          <p className="ct-ink-muted text-xs font-semibold tracking-widest uppercase">
            40 Years of Live Rock • Chicago
          </p>
          <h3 className="ct-ink-primary font-display text-3xl uppercase sm:text-4xl">
            Upcoming Tour Dates
          </h3>
          <p className="ct-ink-secondary text-sm">
            Catch 7th Heaven live across Chicagoland with 30 Songs in 30 Minutes and 700+ hits.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              className="ct-btn-primary flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-bold uppercase"
            >
              <Ticket className="h-3.5 w-3.5" />
              <span>See Next Show</span>
            </button>
            <button
              type="button"
              className="ct-btn-ghost flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold uppercase"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Watch Live</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mini Tour List */}
      <div className="flex flex-col gap-2.5">
        {(compact ? SAMPLE_SHOWS.slice(0, 2) : SAMPLE_SHOWS).map((show) => (
          <div
            key={show.venue}
            className="ct-surface flex flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-3"
          >
            <div className="flex items-center gap-4">
              <span className="ct-ink-primary font-mono text-xs font-bold">{show.date}</span>
              <div>
                <p className="ct-ink-primary text-sm font-semibold">{show.venue}</p>
                <p className="ct-ink-muted flex items-center gap-1 text-xs">
                  <MapPin className="h-3 w-3" />
                  <span>{show.city}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  show.isNext ? "ct-highlight-pill" : "ct-badge"
                }`}
              >
                {show.tag}
              </span>
              <span className="ct-btn-ghost flex h-7 w-7 items-center justify-center rounded-full">
                <Calendar className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Mini Form / Input Preview (Spotlight mode) */}
      {!compact && (
        <div className="ct-surface flex flex-col gap-3 rounded-lg p-4 sm:flex-row sm:items-center">
          <input
            type="text"
            readOnly
            value=""
            placeholder="Get concert alerts near your zip code..."
            aria-label="Concert alert email preview"
            className="ct-input flex-1 rounded-full px-4 py-2 text-xs"
          />
          <button
            type="button"
            className="ct-btn-primary shrink-0 cursor-pointer rounded-full px-5 py-2 text-xs font-bold uppercase"
          >
            Notify Me
          </button>
        </div>
      )}
    </div>
  );
}

