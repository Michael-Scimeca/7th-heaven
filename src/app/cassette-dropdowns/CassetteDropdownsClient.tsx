"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import "./cassette-dropdowns.css";

interface CassetteStyleDef {
  id: string;
  index: string;
  name: string;
  tagline: string;
  className: string;
  meta: string;
}

const CASSETTE_STYLES: CassetteStyleDef[] = [
  {
    id: "cas-01",
    index: "01",
    name: "TDK SA-90 J-Card Label",
    tagline: "Ruled cassette liner lines, gold index edge, and violet spine stripe",
    className: "cas-01",
    meta: "SIDE A • 90",
  },
  {
    id: "cas-02",
    index: "02",
    name: "Nakamichi Deck Push-Button",
    tagline: "Beveled hi-fi transport key with tactile press-down and glowing LED bar",
    className: "cas-02",
    meta: "REC / PLAY",
  },
  {
    id: "cas-03",
    index: "03",
    name: "Maxell XLII Chrome Stripe",
    tagline: "Matte obsidian shell with twin violet-to-gold racing stripes along the base",
    className: "cas-03",
    meta: "CrO2 • HIGH",
  },
  {
    id: "cas-04",
    index: "04",
    name: "Tape Counter Window",
    tagline: "Recessed smoked odometer counter showing live show count in gold digits",
    className: "cas-04",
    meta: "COUNTER",
  },
  {
    id: "cas-05",
    index: "05",
    name: "Smoked Shell & Spool Reel",
    tagline: "Translucent cassette housing with a rotating tape reel indicator on open",
    className: "cas-05",
    meta: "SPOOL",
  },
  {
    id: "cas-06",
    index: "06",
    name: "Dolby NR Brushed Faceplate",
    tagline: "Brushed dark-violet aluminum deck plate with micro screw-head rivets",
    className: "cas-06",
    meta: "DOLBY B-C",
  },
  {
    id: "cas-07",
    index: "07",
    name: "Mixtape Dymo Embossed Strip",
    tagline: "Solid #5B2EE6 violet embossed label-maker tape with gold offset shadow",
    className: "cas-07",
    meta: "LABEL",
  },
  {
    id: "cas-08",
    index: "08",
    name: "LED VU-Meter Selector",
    tagline: "5-segment deck level meter peaking from violet to #FFE11A gold on hover",
    className: "cas-08",
    meta: "dB PEAK",
  },
];

const LOCATION_OPTIONS = [
  { label: "LOCATION", count: 14 },
  { label: "CHICAGO", count: 4 },
  { label: "JOLIET", count: 2 },
  { label: "ROSEMONT", count: 3 },
  { label: "PALATINE", count: 2 },
  { label: "NAPERVILLE", count: 3 },
];

const DATE_OPTIONS = [
  { label: "DATES", count: 14 },
  { label: "DECEMBER", count: 5 },
  { label: "JANUARY", count: 4 },
  { label: "FEBRUARY", count: 5 },
];

interface CassetteSelectProps {
  styleDef: CassetteStyleDef;
  options: { label: string; count: number }[];
  value: string;
  onChange: (val: string) => void;
}

function CassetteSelect({ styleDef, options, value, onChange }: CassetteSelectProps) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.label === value) || options[0];

  return (
    <div className="relative w-full">
      <button
        type="button"
        data-open={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`cas-trigger ${styleDef.className}`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {styleDef.id === "cas-02" && <span className="cas-02-led shrink-0" />}
          {styleDef.id === "cas-04" && (
            <span className="cas-04-counter shrink-0">
              {String(current.count).padStart(3, "0")}
            </span>
          )}
          {styleDef.id === "cas-05" && (
            <span className="cas-05-reel shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f6f3fc]" />
            </span>
          )}
          {styleDef.id === "cas-08" && (
            <span className="cas-08-vu shrink-0" aria-hidden="true">
              <span className="cas-08-bar" />
              <span className="cas-08-bar" />
              <span className="cas-08-bar" />
              <span className="cas-08-bar" />
              <span className="cas-08-bar" />
            </span>
          )}
          <span className="truncate">{current.label}</span>
        </span>

        <span className="flex shrink-0 items-center gap-2">
          {(styleDef.id === "cas-01" ||
            styleDef.id === "cas-03" ||
            styleDef.id === "cas-06") && (
            <span className="cas-micro hidden text-[#9b7dff] sm:inline">
              {styleDef.meta}
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#9b7dff] transition-transform duration-200 ${
              open ? "rotate-180 text-[#ffe11a]" : ""
            }`}
          />
        </span>
      </button>

      {open && (
        <div className="cas-menu absolute right-0 left-0 z-40 mt-2 overflow-hidden rounded p-1">
          {options.map((opt) => (
            <button
              key={opt.label}
              type="button"
              data-active={opt.label === value}
              onClick={() => {
                onChange(opt.label);
                setOpen(false);
              }}
              className="cas-menu-item flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-sm font-bold uppercase"
            >
              <span>{opt.label}</span>
              <span className="font-mono text-xs opacity-75">
                {String(opt.count).padStart(2, "0")}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CassetteDropdownsClient() {
  const [activePreviewId, setActivePreviewId] = useState<string>(CASSETTE_STYLES[0].id);
  const [barDate, setBarDate] = useState("DATES");
  const [barLocation, setBarLocation] = useState("LOCATION");
  const [cardSelections, setCardSelections] = useState<Record<string, string>>({});

  const activeStyle =
    CASSETTE_STYLES.find((s) => s.id === activePreviewId) || CASSETTE_STYLES[0];

  return (
    <main className="site-container flex flex-col gap-10 pt-28 pb-28">
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-4xl font-extrabold tracking-tight text-[#f6f3fc] uppercase md:text-5xl">
          80s Cassette Filter Bar Styles
        </h1>
        <p className="max-w-2xl text-base text-[#f6f3fc]/75">
          Eight interactive 1980s audio cassette and hi-fi tape-deck styles built strictly on
          your base palette (Ground #0B0912, Card #16121F, Off-white #F6F3FC, Violet #5B2EE6,
          Light Violet #9B7DFF, Gold #FFE11A) and Godthem headline type.
        </p>
      </header>

      {/* Live Tour Header Row Preview */}
      <section
        aria-labelledby="live-bar-heading"
        className="flex flex-col gap-4 rounded-[var(--radius-box)] border border-[#9b7dff]/30 bg-[#16121f]/80 p-6 backdrop-blur-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="live-bar-heading"
            className="font-heading text-xl font-bold text-[#9b7dff] uppercase"
          >
            Live Tour Row Preview — {activeStyle.index}. {activeStyle.name}
          </h2>
          <span className="font-mono text-xs text-[#f6f3fc]/60">
            Click any card below to swap into this row
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-4 border-t border-[#f6f3fc]/10 pt-4 lg:grid-cols-[0.6fr_1.3fr_1.1fr_1.6fr_0.8fr_1.2fr_0.9fr]">
          <span className="tour-header-col text-[#f6f3fc]">Day</span>
          <CassetteSelect
            styleDef={activeStyle}
            options={DATE_OPTIONS}
            value={barDate}
            onChange={setBarDate}
          />
          <span className="tour-header-col text-[#f6f3fc]">Place</span>
          <CassetteSelect
            styleDef={activeStyle}
            options={LOCATION_OPTIONS}
            value={barLocation}
            onChange={setBarLocation}
          />
          <span className="tour-header-col text-[#f6f3fc]">Time</span>
          <span className="tour-header-col text-[#f6f3fc] lg:text-center">Map & Alerts</span>
          <span className="tour-header-col text-[#f6f3fc] lg:text-right">Website</span>
        </div>
      </section>

      {/* 8 Interactive Style Cards */}
      <section aria-labelledby="all-cassette-heading" className="flex flex-col gap-4">
        <h2 id="all-cassette-heading" className="sr-only">
          All 8 Cassette Dropdown Styles
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {CASSETTE_STYLES.map((styleDef) => {
            const isSelected = styleDef.id === activePreviewId;
            const currentVal = cardSelections[styleDef.id] || "LOCATION";
            return (
              <article
                key={styleDef.id}
                className={`flex flex-col gap-4 rounded-[var(--radius-box)] border p-5 transition-colors ${
                  isSelected
                    ? "border-[#ffe11a] bg-[#16121f]/90"
                    : "border-[#f6f3fc]/12 bg-[#16121f]/65 hover:border-[#9b7dff]/60"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <h3 className="font-heading text-xl font-bold text-[#f6f3fc] uppercase">
                      <span className="mr-2 text-[#9b7dff]">{styleDef.index}</span>
                      {styleDef.name}
                    </h3>
                    <p className="text-xs text-[#f6f3fc]/70">{styleDef.tagline}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActivePreviewId(styleDef.id)}
                    className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold uppercase transition-colors ${
                      isSelected
                        ? "bg-[#ffe11a] text-[#0b0912]"
                        : "bg-[#5b2ee6] text-[#f6f3fc] hover:bg-[#9b7dff] hover:text-[#0b0912]"
                    }`}
                  >
                    {isSelected ? "In Preview" : "Try in Bar"}
                  </button>
                </div>

                <CassetteSelect
                  styleDef={styleDef}
                  options={LOCATION_OPTIONS}
                  value={currentVal}
                  onChange={(val) =>
                    setCardSelections((prev) => ({ ...prev, [styleDef.id]: val }))
                  }
                />
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

