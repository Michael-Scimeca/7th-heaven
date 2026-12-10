"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check, Copy, X } from "lucide-react";
import { Toggle } from "@/components/Toggle";
import {
  NANO_BANANA_ELEMENTS,
  type ElementCategory,
  type NanoBananaElement,
} from "./festivalElementsData";
import {
  ANIMATED_SVG_PIN_OPTIONS,
  renderAnimatedSvgPin,
} from "@/components/AnimatedMapPinSvgs";
import festStyles from "./FestivalElements.module.css";
import dsStyles from "./DesignSystem.module.css";

const CATEGORY_TABS: { id: ElementCategory; label: string }[] = [
  { id: "all", label: "All Elements" },
  { id: "show-types", label: "Show Types (7)" },
  { id: "pins", label: "Map Pins (6)" },
  { id: "stickers", label: "Stickers" },
  { id: "cutouts", label: "Zine Cutouts" },
  { id: "badges", label: "Badges & Passes" },
  { id: "stage", label: "Stage Gear" },
];

export default function NanoBananaPackSection() {
  const [category, setCategory] = useState<ElementCategory>("all");
  const [motionOn, setMotionOn] = useState(true);
  const [blendOn, setBlendOn] = useState(true);
  const [grainOn, setGrainOn] = useState(true);
  const [selected, setSelected] = useState<NanoBananaElement | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleElements =
    category === "all"
      ? NANO_BANANA_ELEMENTS
      : NANO_BANANA_ELEMENTS.filter((el) => el.category === category);

  const handleCopy = (id: string, value: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 1600);
  };

  const getMotionClass = (el: NanoBananaElement) => {
    if (!motionOn) return festStyles.stickerTilt;
    if (el.animation === "spin") return festStyles.stickerSpin;
    if (el.animation === "float") return festStyles.stickerFloat;
    if (el.animation === "pulse") return festStyles.stickerPulse;
    return festStyles.stickerTilt;
  };

  return (
    <section
      id="nano-banana-pack"
      aria-labelledby="ds-nano-banana-heading"
      className="flex flex-col gap-8 border-t border-white/10 pt-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h2 id="ds-nano-banana-heading" className="text-[#FFE11A]">
            12 · Nano Banana Element Pack
          </h2>
          <p className="max-w-3xl text-[#F6F3FC]/80">
            Fourteen bespoke punk-grunge concert assets &amp; live Tour Map pins generated in our
            strict 6-color palette with 16mm analog film grain, halftone grit, and dry-bristle
            impasto edges. Click any asset to inspect or copy its path.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Toggle
            id="ds-nb-motion"
            size="sm"
            label="Animate"
            checked={motionOn}
            onChange={setMotionOn}
          />
          <Toggle
            id="ds-nb-blend"
            size="sm"
            label="Canvas Blend"
            checked={blendOn}
            onChange={setBlendOn}
          />
          <Toggle
            id="ds-nb-grain"
            size="sm"
            label="Film Grain"
            checked={grainOn}
            onChange={setGrainOn}
          />
        </div>
      </div>

      {/* Category Filter Bar */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Filter Nano Banana elements"
      >
        {CATEGORY_TABS.map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(tab.id)}
              className={`cursor-pointer px-4 py-2 font-body text-xs font-bold uppercase transition-colors ${
                active
                  ? "bg-[#FFE11A] text-[#0B0912]"
                  : "bg-[#16121F] text-[#F6F3FC]/80 hover:bg-[#5B2EE6] hover:text-[#F6F3FC]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Open-Canvas Grunge Element Grid */}
      <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {visibleElements.map((el) => {
          const isCopied = copiedId === el.id;
          const cleanPath = el.src.split("?")[0];
          return (
            <article key={el.id} className="group flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setSelected(el)}
                aria-label={`Inspect ${el.name}`}
                className="relative aspect-square w-full cursor-pointer overflow-hidden bg-transparent p-2 text-left focus-visible:outline-2 focus-visible:outline-[#9B7DFF]"
              >
                <div
                  className={`relative h-full w-full ${festStyles.stickerInteractive} ${getMotionClass(el)} ${
                    blendOn ? festStyles.blendScreen : ""
                  }`}
                  style={{ "--sticker-tilt": `${el.tiltDeg}deg` } as React.CSSProperties}
                >
                  <Image
                    src={el.src}
                    alt={el.alt}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 24vw"
                    className="object-contain"
                  />
                </div>
                {grainOn && (
                  <span
                    aria-hidden="true"
                    className={`${dsStyles.nbGrainOverlay} pointer-events-none absolute inset-0`}
                  />
                )}
              </button>

              <div className="flex flex-col gap-1.5 border-t border-white/10 pt-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#F6F3FC] uppercase">
                    {el.name}
                  </h3>
                  <span className="font-mono text-[10px] font-bold text-[#9B7DFF] uppercase">
                    {el.category}
                  </span>
                </div>
                <p className="font-body text-xs leading-relaxed text-[#F6F3FC]/70">
                  {el.usage}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <code className="font-mono text-[11px] text-[#FFE11A]">{el.cssToken}</code>
                  <button
                    type="button"
                    onClick={() => handleCopy(el.id, cleanPath)}
                    className="inline-flex cursor-pointer items-center gap-1 bg-[#16121F] px-2.5 py-1 font-mono text-[10px] font-bold text-[#F6F3FC] uppercase transition-colors hover:bg-[#5B2EE6]"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3 w-3 text-[#FFE11A]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-[#9B7DFF]" aria-hidden="true" />
                        <span>Copy Path</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* 20 Animated Grunge SVG Map Pins */}
      {(category === "all" || category === "pins") && (
        <div className="flex flex-col gap-6 border-t border-white/10 pt-10">
          <div className="flex flex-col gap-1.5">
            <h3 className="font-display text-2xl font-bold text-[#FFE11A] uppercase">
              20 Animated SVG Map Pins
            </h3>
            <p className="max-w-2xl font-body text-sm text-[#F6F3FC]/75">
              Self-contained animated vector pins (zero background, live SMIL motion) selectable
              directly in the Home Page Tour Map tuner.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:grid-cols-5">
            {ANIMATED_SVG_PIN_OPTIONS.map((pin) => {
              const svgMarkup = renderAnimatedSvgPin(pin.id, {
                w: 72,
                h: 92,
                fill: "#5B2EE6",
                stroke: "#F6F3FC",
                ink: "#F6F3FC",
                isBouncing: false,
                glowPx: 10,
              });
              const isCopied = copiedId === pin.id;
              return (
                <div key={pin.id} className="flex flex-col items-center gap-3 border-t border-white/10 pt-4 text-center">
                  <div
                    className="flex h-28 w-28 items-center justify-center"
                    dangerouslySetInnerHTML={{ __html: svgMarkup }}
                  />
                  <div className="flex flex-col gap-1">
                    <span className="font-display text-sm font-bold text-[#F6F3FC] uppercase">
                      {pin.label}
                    </span>
                    <span className="font-body text-[11px] text-[#F6F3FC]/65">{pin.desc}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(pin.id, pin.id)}
                    className="inline-flex cursor-pointer items-center gap-1 bg-[#16121F] px-2.5 py-1 font-mono text-[10px] font-bold text-[#FFE11A] uppercase hover:bg-[#5B2EE6] hover:text-[#F6F3FC]"
                  >
                    {isCopied ? "Copied ID" : pin.id}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Inspect Modal */}
      {selected && (
        <dialog
          open
          aria-label={selected.name}
          className="fixed inset-0 z-[100020] m-0 flex h-full w-full max-h-none max-w-none items-center justify-center bg-transparent p-6"
        >
          <button
            type="button"
            aria-label="Close backdrop"
            onClick={() => setSelected(null)}
            className="fixed inset-0 cursor-default bg-[#0B0912]/90 backdrop-blur-md"
          />
          <div className="relative z-10 flex w-full max-w-2xl flex-col gap-6 border border-[#9B7DFF]/40 bg-[#16121F] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#FFE11A] uppercase">
                  {selected.name}
                </h3>
                <p className="font-mono text-xs text-[#9B7DFF]">
                  {selected.src.split("?")[0]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close inspector"
                className="flex h-8 w-8 cursor-pointer items-center justify-center bg-[#0B0912] text-[#F6F3FC] hover:bg-[#5B2EE6]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden bg-[#0B0912]">
              <Image
                src={selected.src}
                alt={selected.alt}
                fill
                unoptimized
                sizes="384px"
                className="object-contain"
              />
              {grainOn && (
                <span
                  aria-hidden="true"
                  className={`${dsStyles.nbGrainOverlay} pointer-events-none absolute inset-0`}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
              <p className="max-w-md font-body text-xs text-[#F6F3FC]/80">{selected.usage}</p>
              <button
                type="button"
                onClick={() => handleCopy(selected.id, selected.src.split("?")[0])}
                className="inline-flex cursor-pointer items-center gap-2 bg-[#FFE11A] px-4 py-2 font-mono text-xs font-bold text-[#0B0912] uppercase"
              >
                {copiedId === selected.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Path Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Asset Path</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}
