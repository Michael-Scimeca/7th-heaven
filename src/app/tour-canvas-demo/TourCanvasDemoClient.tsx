"use client";

import React, { useEffect, useState } from "react";
import { LayoutGrid, Maximize2, MapPin } from "lucide-react";
import { fetchTourDatesCached } from "@/lib/tour-fetcher";
import {
  getShowDateTime,
  getShowType,
  getVenueCoords,
  isShowOver,
  typeConfig,
} from "@/lib/tour-helpers";
import { TourCanvasStage } from "./TourCanvasStage";
import {
  CONCEPT_LIST,
  FALLBACK_SHOWS,
  projectLatLng,
  type CanvasConceptId,
  type CanvasShowPin,
} from "./types";

function mapTourRowsToPins(rows: any[]): CanvasShowPin[] {
  const upcoming = rows
    .filter((show) => !isShowOver(show))
    .slice(0, 18);

  const pins: CanvasShowPin[] = [];
  for (const show of upcoming) {
    const coords = getVenueCoords(show.venue || "", show.city || "");
    if (!coords) continue;
    const [lat, lng] = coords;
    const typeKey = getShowType(show);
    const cfg = typeConfig[typeKey] || typeConfig.full;
    const dt = getShowDateTime(undefined, show.date, show.time);
    const dateLabel = Number.isNaN(dt.getTime())
      ? String(show.date || "TBA")
      : dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    pins.push({
      id: String(show.id || show._id || `${show.venue}-${show.date}`),
      venue: String(show.venue || "Live Venue"),
      city: String(show.city || "Chicago"),
      state: String(show.state || "IL"),
      dateLabel,
      time: String(show.time || ""),
      type: cfg.label,
      color: cfg.color,
      initial: cfg.initial,
      lat,
      lng,
      ...projectLatLng(lat, lng),
      isNext: pins.length === 0,
    });
  }

  return pins.length >= 4 ? pins : FALLBACK_SHOWS;
}

export default function TourCanvasDemoClient() {
  const [pins, setPins] = useState<CanvasShowPin[]>(FALLBACK_SHOWS);
  const [viewMode, setViewMode] = useState<"spotlight" | "grid">("spotlight");
  const [selectedConcept, setSelectedConcept] = useState<CanvasConceptId>("neon-highway");

  useEffect(() => {
    let active = true;
    void fetchTourDatesCached().then((rows) => {
      if (!active || !Array.isArray(rows) || rows.length === 0) return;
      setPins(mapTourRowsToPins(rows));
    });
    return () => {
      active = false;
    };
  }, []);

  const currentMeta =
    CONCEPT_LIST.find((c) => c.id === selectedConcept) || CONCEPT_LIST[0];

  return (
    <main className="site-container flex flex-col gap-8 pt-28 pb-24">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
            Upcoming Tour Dates — 10 Canvas Concepts
          </h1>
          <p className="max-w-2xl text-base text-purple-100/75">
            Ten live HTML5 Canvas interpretations of the 7th Heaven tour map using{" "}
            {pins.length} upcoming Chicagoland & Midwest dates. Hover or click any pin
            to inspect the show.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-full border border-white/15 bg-black/50 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setViewMode("spotlight")}
            className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              viewMode === "spotlight"
                ? "bg-purple-600 text-white"
                : "text-purple-100/75 hover:text-white"
            }`}
          >
            <Maximize2 className="h-4 w-4" />
            <span>Spotlight</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              viewMode === "grid"
                ? "bg-purple-600 text-white"
                : "text-purple-100/75 hover:text-white"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>All 10 Grid</span>
          </button>
        </div>
      </header>

      {viewMode === "spotlight" ? (
        <section aria-labelledby="spotlight-heading" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 id="spotlight-heading" className="text-xl font-semibold text-white">
                {currentMeta.index}. {currentMeta.title}
              </h2>
              <p className="text-sm text-purple-200/75">{currentMeta.description}</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-purple-200/70">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              <span>{pins.length} Live Show Pins</span>
            </div>
          </div>

          <TourCanvasStage conceptId={selectedConcept} pins={pins} size="hero" />

          {/* 1-10 Concept Selector */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {CONCEPT_LIST.map((concept) => {
              const isSelected = concept.id === selectedConcept;
              return (
                <button
                  key={concept.id}
                  type="button"
                  onClick={() => setSelectedConcept(concept.id)}
                  className={`flex cursor-pointer flex-col gap-1 rounded-[var(--radius-box)] border p-4 text-left transition-all ${
                    isSelected
                      ? "border-amber-400/80 bg-purple-950/60 text-white"
                      : "border-white/10 bg-black/40 text-purple-100/80 hover:border-purple-400/40 hover:bg-purple-950/30"
                  }`}
                >
                  <span className="font-mono text-xs text-amber-300">{concept.index}</span>
                  <span className="text-sm font-semibold text-white">{concept.title}</span>
                  <span className="line-clamp-2 text-xs text-purple-200/70">
                    {concept.tagline}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        <section aria-labelledby="grid-heading" className="flex flex-col gap-6">
          <h2 id="grid-heading" className="sr-only">
            All 10 Canvas Tour Map Concepts
          </h2>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {CONCEPT_LIST.map((concept) => (
              <article
                key={concept.id}
                className="flex flex-col gap-3 rounded-[var(--radius-box)] border border-white/10 bg-black/35 p-4 backdrop-blur-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      <span className="mr-2 font-mono text-amber-300">{concept.index}</span>
                      {concept.title}
                    </h3>
                    <p className="text-xs text-purple-200/70">{concept.tagline}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedConcept(concept.id);
                      setViewMode("spotlight");
                    }}
                    className="shrink-0 cursor-pointer rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-purple-100 hover:border-purple-400/50 hover:text-white"
                  >
                    Expand
                  </button>
                </div>
                <TourCanvasStage conceptId={concept.id} pins={pins} size="card" />
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

