"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check, Copy, Pause, Play, Sparkles, Ticket, Volume2, X, Zap } from "lucide-react";
import { PageSection } from "@/components/PageSection";
import { SectionHeader } from "@/components/SectionHeader";
import { Stack } from "@/components/Stack";
import { Toggle } from "@/components/Toggle";
import {
  FESTIVAL_GEOMETRY_RULES,
  FESTIVAL_MOTION_TOKENS,
  FESTIVAL_PALETTE,
  FESTIVAL_TYPOGRAPHY,
  NANO_BANANA_ELEMENTS,
  type ElementCategory,
  type NanoBananaElement,
} from "./festivalElementsData";
import styles from "./FestivalElements.module.css";

const CATEGORY_TABS: { id: ElementCategory; label: string }[] = [
  { id: "all", label: "All Elements" },
  { id: "stickers", label: "Stickers" },
  { id: "cutouts", label: "Zine Cutouts" },
  { id: "badges", label: "Badges & Passes" },
  { id: "stage", label: "Stage Gear" },
];

const EQ_BARS = [
  { id: "eq-1", height: "h-10", color: "bg-[#5B2EE6]", dur: "0.72s", delay: "0.0s" },
  { id: "eq-2", height: "h-16", color: "bg-[#9B7DFF]", dur: "0.58s", delay: "0.1s" },
  { id: "eq-3", height: "h-20", color: "bg-[#FFE11A]", dur: "0.64s", delay: "0.2s" },
  { id: "eq-4", height: "h-12", color: "bg-[#5B2EE6]", dur: "0.81s", delay: "0.05s" },
  { id: "eq-5", height: "h-24", color: "bg-[#FFE11A]", dur: "0.55s", delay: "0.18s" },
  { id: "eq-6", height: "h-14", color: "bg-[#9B7DFF]", dur: "0.68s", delay: "0.28s" },
  { id: "eq-7", height: "h-20", color: "bg-[#5B2EE6]", dur: "0.62s", delay: "0.12s" },
  { id: "eq-8", height: "h-10", color: "bg-[#9B7DFF]", dur: "0.75s", delay: "0.22s" },
  { id: "eq-9", height: "h-16", color: "bg-[#FFE11A]", dur: "0.59s", delay: "0.08s" },
  { id: "eq-10", height: "h-12", color: "bg-[#5B2EE6]", dur: "0.70s", delay: "0.16s" },
] as const;

const ZINE_TAPES = [
  { id: "tape-1", text: "HEADLINER", bg: "bg-[#FFE11A] text-[#0B0912]", tilt: "-4deg" },
  { id: "tape-2", text: "80s ROCK", bg: "bg-[#5B2EE6] text-[#F6F3FC]", tilt: "3deg" },
  { id: "tape-3", text: "LIVE ON STAGE", bg: "bg-[#F6F3FC] text-[#0B0912]", tilt: "-2deg" },
  { id: "tape-4", text: "ENCORE SET", bg: "bg-[#9B7DFF] text-[#0B0912]", tilt: "5deg" },
  { id: "tape-5", text: "ALL AGES", bg: "bg-[#FFE11A] text-[#0B0912]", tilt: "-3deg" },
] as const;

export default function FestivalElementsClient() {
  const [category, setCategory] = useState<ElementCategory>("all");
  const [motionOn, setMotionOn] = useState(true);
  const [blendOn, setBlendOn] = useState(true);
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
    if (!motionOn) return styles.stickerTilt;
    if (el.animation === "spin") return styles.stickerSpin;
    if (el.animation === "float") return styles.stickerFloat;
    if (el.animation === "pulse") return styles.stickerPulse;
    return styles.stickerTilt;
  };

  return (
    <main className="min-h-screen w-full text-[#F6F3FC]">
      {/* Live Poster Collage Hero */}
      <header className="relative overflow-hidden pt-28 pb-16">
        <div className="site-container">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="flex flex-col gap-6 lg:col-span-7">
              <h1 className="font-display text-[#F6F3FC] uppercase">
                MUSIC FESTIVAL <span className="text-[#FFE11A]">ELEMENTS</span>
              </h1>

              <p className="max-w-2xl font-body text-base leading-relaxed text-[#F6F3FC]/80">
                Custom Nano Banana concert stickers, halftone zine cutouts, live stage UI strips,
                and the 7th Heaven festival design system — built on our strict 6-color dark-analog
                palette with zero boxed containers.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#nano-banana-pack"
                  className="inline-flex items-center gap-2 bg-[#FFE11A] px-6 py-3 font-display text-sm font-bold text-[#0B0912] uppercase transition-opacity hover:opacity-90"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Browse 8 Elements
                </a>
                <a
                  href="#design-system"
                  className="inline-flex items-center gap-2 bg-[#5B2EE6] px-6 py-3 font-display text-sm font-bold text-[#F6F3FC] uppercase transition-opacity hover:opacity-90"
                >
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  Design System Spec
                </a>
              </div>
            </div>

            {/* Live Stage Collage Composition */}
            <div className="relative flex min-h-[340px] items-center justify-center lg:col-span-5">
              <div className="relative grid w-full max-w-md grid-cols-2 items-center gap-4">
                <div
                  className={`relative aspect-square w-full ${motionOn ? styles.stickerSpin : ""} ${styles.blendScreen}`}
                >
                  <Image
                    src="/images/festival-elements/vinyl-spin-badge.jpg"
                    alt="Spinning vinyl festival sticker"
                    fill
                    sizes="(max-width: 768px) 45vw, 220px"
                    className="object-contain"
                    priority
                  />
                </div>
                <div
                  className={`relative aspect-square w-full ${motionOn ? styles.stickerFloat : styles.stickerTilt} ${styles.blendScreen}`}
                  style={{ "--sticker-tilt": "-5deg" } as React.CSSProperties}
                >
                  <Image
                    src="/images/festival-elements/cassette-mixtape-sticker.jpg"
                    alt="Electric violet cassette festival sticker"
                    fill
                    sizes="(max-width: 768px) 45vw, 220px"
                    className="object-contain"
                    priority
                  />
                </div>
                <div
                  className={`relative aspect-square w-full ${motionOn ? styles.stickerPulse : styles.stickerTilt} ${styles.blendScreen}`}
                  style={{ "--sticker-tilt": "-3deg" } as React.CSSProperties}
                >
                  <Image
                    src="/images/festival-elements/stage-mic-cutout.jpg"
                    alt="Halftone stage microphone zine cutout"
                    fill
                    sizes="(max-width: 768px) 45vw, 220px"
                    className="object-contain"
                  />
                </div>
                <div
                  className={`relative aspect-square w-full ${motionOn ? styles.stickerFloat : styles.stickerTilt} ${styles.blendScreen}`}
                  style={{ "--sticker-tilt": "6deg" } as React.CSSProperties}
                >
                  <Image
                    src="/images/festival-elements/lightning-shades-sticker.jpg"
                    alt="80s lightning bolt sunglasses sticker"
                    fill
                    sizes="(max-width: 768px) 45vw, 220px"
                    className="object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-20 pb-24">
        {/* Section 1: Nano Banana Festival Graphic Pack */}
        <PageSection id="nano-banana-pack" aria-labelledby="nano-banana-pack-heading" size="sm">
          <Stack gap="lg">
            <SectionHeader
              id="nano-banana-pack-heading"
              title="Nano Banana Element Pack"
              subtitle="Eight bespoke concert and festival graphics generated in our strict 6-color palette. Click any sticker to inspect specs or copy its asset path."
              action={
                <div className="flex flex-wrap items-center gap-6">
                  <Toggle
                    id="festival-motion-toggle"
                    size="sm"
                    label="Animate"
                    checked={motionOn}
                    onChange={setMotionOn}
                  />
                  <Toggle
                    id="festival-blend-toggle"
                    size="sm"
                    label="Canvas Blend"
                    checked={blendOn}
                    onChange={setBlendOn}
                  />
                </div>
              }
            />

            {/* Category Filter Bar */}
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter festival elements">
              {CATEGORY_TABS.map((tab) => {
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(tab.id)}
                    className={`px-4 py-2 font-body text-sm font-semibold uppercase transition-colors ${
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

            {/* Open-Canvas Sticker Grid */}
            <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {visibleElements.map((el) => {
                const isCopied = copiedId === el.id;
                return (
                  <article key={el.id} className="group flex flex-col gap-4">
                    <button
                      type="button"
                      onClick={() => setSelected(el)}
                      aria-label={`Inspect ${el.name}`}
                      className="relative aspect-square w-full cursor-pointer overflow-visible bg-transparent p-2 text-left focus-visible:outline-2 focus-visible:outline-[#9B7DFF]"
                    >
                      <div
                        className={`relative h-full w-full ${styles.stickerInteractive} ${getMotionClass(el)} ${
                          blendOn ? styles.blendScreen : ""
                        }`}
                        style={{ "--sticker-tilt": `${el.tiltDeg}deg` } as React.CSSProperties}
                      >
                        <Image
                          src={el.src}
                          alt={el.alt}
                          fill
                          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 24vw"
                          className="object-contain"
                        />
                      </div>
                    </button>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg text-[#F6F3FC] uppercase">{el.name}</h3>
                        <span className="font-body text-xs font-semibold text-[#9B7DFF] uppercase">
                          {el.category}
                        </span>
                      </div>
                      <p className="font-body text-sm leading-relaxed text-[#F6F3FC]/70">
                        {el.usage}
                      </p>
                      <div className="flex items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => handleCopy(el.id, el.src)}
                          className="inline-flex items-center gap-1.5 bg-[#16121F] px-3 py-1.5 font-body text-xs font-semibold text-[#F6F3FC] uppercase transition-colors hover:bg-[#5B2EE6]"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#FFE11A]" aria-hidden="true" />
                              Copied Path
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#9B7DFF]" aria-hidden="true" />
                              Copy Path
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelected(el)}
                          className="font-body text-xs font-semibold text-[#9B7DFF] uppercase underline-offset-4 hover:text-[#FFE11A] hover:underline"
                        >
                          Inspect
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </Stack>
        </PageSection>

        {/* Section 2: Live Animated Concert UI Elements */}
        <PageSection id="live-concert-ui" aria-labelledby="live-concert-ui-heading" size="sm">
          <Stack gap="lg">
            <SectionHeader
              id="live-concert-ui-heading"
              title="Live Concert UI Components"
              subtitle="Reusable festival strips, zine tape labels, equalizer bars, and ticket stubs styled directly on the open dark canvas."
            />

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              {/* Tilted Zine Tape Labels */}
              <div className="flex flex-col gap-5 lg:col-span-6">
                <h3 className="font-display text-xl text-[#9B7DFF] uppercase">
                  Zine Tape Callouts
                </h3>
                <p className="font-body text-sm text-[#F6F3FC]/75">
                  High-contrast tilted genre &amp; stage labels with strict 0px corners. Pair next
                  to halftone cutouts or tour dates.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  {ZINE_TAPES.map((tape) => (
                    <span
                      key={tape.id}
                      className={`inline-block px-4 py-2 font-display text-base font-bold uppercase ${tape.bg} ${styles.zineTape}`}
                      style={{ "--tape-tilt": tape.tilt } as React.CSSProperties}
                    >
                      {tape.text}
                    </span>
                  ))}
                </div>

                {/* Brush Script Callout */}
                <div className="pt-4">
                  <p className="font-black-witch text-4xl text-[#FFE11A]">
                    Doors at 7pm — Loud Guitars All Night
                  </p>
                </div>
              </div>

              {/* Live Stage Equalizer + Festival Ticket Strip */}
              <div className="flex flex-col gap-6 lg:col-span-6">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-xl text-[#9B7DFF] uppercase">
                    Stage EQ &amp; Ticket Strip
                  </h3>
                  <button
                    type="button"
                    onClick={() => setMotionOn((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 bg-[#16121F] px-3 py-1.5 font-body text-xs font-semibold text-[#F6F3FC] uppercase hover:bg-[#5B2EE6]"
                  >
                    {motionOn ? (
                      <>
                        <Pause className="h-3.5 w-3.5 text-[#FFE11A]" aria-hidden="true" />
                        Pause Beat
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 text-[#FFE11A]" aria-hidden="true" />
                        Play Beat
                      </>
                    )}
                  </button>
                </div>

                {/* Live Equalizer Bars */}
                <div className="flex h-28 items-end gap-2" aria-label="Live festival equalizer">
                  {EQ_BARS.map((bar) => (
                    <div
                      key={bar.id}
                      className={`w-4 ${bar.height} ${bar.color} ${motionOn ? styles.eqBar : ""}`}
                      style={
                        {
                          "--eq-dur": bar.dur,
                          "--eq-delay": bar.delay,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                  <div className="ml-auto flex items-center gap-2 font-body text-xs font-semibold text-[#9B7DFF] uppercase">
                    <Volume2 className="h-4 w-4 text-[#FFE11A]" aria-hidden="true" />
                    MAIN STAGE PA · 108 dB
                  </div>
                </div>

                {/* Horizontal Festival Ticket Stub Strip */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-[#5B2EE6] px-6 py-4 text-[#F6F3FC]">
                  <div className="flex items-center gap-4">
                    <Ticket className="h-6 w-6 shrink-0 text-[#FFE11A]" aria-hidden="true" />
                    <div>
                      <p className="font-display text-lg leading-tight uppercase">
                        SOUNDS LIKE FREEDOM · SUMMER FEST 26
                      </p>
                      <p className="font-body text-xs text-[#F6F3FC]/85">
                        FRI JUL 18 · 8:00 PM · MAIN STAGE · CHICAGOLAND
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="bg-[#FFE11A] px-5 py-2 font-display text-xs font-bold text-[#0B0912] uppercase transition-opacity hover:opacity-90"
                  >
                    GET TICKETS
                  </button>
                </div>
              </div>
            </div>
          </Stack>
        </PageSection>

        {/* Section 3: Complete Festival Design System */}
        <PageSection id="design-system" aria-labelledby="design-system-heading" size="sm">
          <Stack gap="xl">
            <SectionHeader
              id="design-system-heading"
              title="Festival & Concert Design System"
              subtitle="The exact color tokens, font pairings, sticker geometry, and motion timings used across 7th Heaven festival pages and tour graphics."
            />

            {/* 3A: 6-Color System */}
            <div className="flex flex-col gap-6">
              <h3 className="font-display text-2xl text-[#9B7DFF] uppercase">
                01 / Strict 6-Color Festival Palette
              </h3>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {FESTIVAL_PALETTE.map((swatch) => {
                  const isCopied = copiedId === swatch.hex;
                  return (
                    <div key={swatch.hex} className="flex flex-col gap-3">
                      <div className={`h-16 w-full ${swatch.swatchClass}`} />
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-base text-[#F6F3FC] uppercase">
                          {swatch.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(swatch.hex, swatch.hex)}
                          className="font-body text-xs font-semibold text-[#9B7DFF] uppercase hover:text-[#FFE11A]"
                        >
                          {isCopied ? "COPIED" : swatch.hex}
                        </button>
                      </div>
                      <p className="font-body text-xs text-[#F6F3FC]/70">{swatch.festivalRole}</p>
                      <code className="font-mono text-xs text-[#9B7DFF]/85">{swatch.token}</code>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3B: Typography Hierarchy */}
            <div className="flex flex-col gap-6">
              <h3 className="font-display text-2xl text-[#9B7DFF] uppercase">
                02 / Poster &amp; Concert Typography
              </h3>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                {FESTIVAL_TYPOGRAPHY.map((t) => (
                  <div key={t.name} className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-body text-xs font-bold text-[#FFE11A] uppercase">
                        {t.name}
                      </span>
                      <code className="font-mono text-xs text-[#9B7DFF]">{t.token}</code>
                    </div>
                    <p
                      className={`${t.token} ${
                        t.name === "Switzer"
                          ? "text-base text-[#F6F3FC]/90"
                          : "text-3xl leading-tight text-[#F6F3FC]"
                      }`}
                    >
                      {t.sample}
                    </p>
                    <p className="font-body text-xs text-[#F6F3FC]/65">
                      {t.role} — {t.spec}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3C: Sticker Geometry & Motion Tokens */}
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
              <div className="flex flex-col gap-6">
                <h3 className="font-display text-2xl text-[#9B7DFF] uppercase">
                  03 / Sticker &amp; Collage Rules
                </h3>
                <div className="flex flex-col gap-6">
                  {FESTIVAL_GEOMETRY_RULES.map((rule) => (
                    <div key={rule.title} className="flex flex-col gap-1">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-display text-base text-[#F6F3FC] uppercase">
                          {rule.title}
                        </span>
                        <span className="font-body text-xs font-bold text-[#FFE11A] uppercase">
                          {rule.value}
                        </span>
                      </div>
                      <p className="font-body text-sm text-[#F6F3FC]/70">{rule.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-6">
                <h3 className="font-display text-2xl text-[#9B7DFF] uppercase">
                  04 / Stage Motion Tokens
                </h3>
                <div className="flex flex-col gap-6">
                  {FESTIVAL_MOTION_TOKENS.map((m) => (
                    <div key={m.token} className="flex flex-col gap-1">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-display text-base text-[#F6F3FC] uppercase">
                          {m.name}
                        </span>
                        <code className="font-mono text-xs text-[#9B7DFF]">{m.value}</code>
                      </div>
                      <p className="font-body text-sm text-[#F6F3FC]/70">{m.usage}</p>
                      <code className="font-mono text-xs text-[#F6F3FC]/45">{m.token}</code>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Stack>
        </PageSection>
      </div>

      {/* Native Dialog Lightbox Inspector */}
      {selected && (
        <dialog
          open
          aria-labelledby="festival-element-modal-title"
          className="fixed inset-0 z-[100000] m-0 flex h-dvh w-screen max-h-none max-w-none items-center justify-center border-0 bg-transparent p-6 text-[#F6F3FC]"
          onCancel={() => setSelected(null)}
        >
          <button
            type="button"
            aria-label="Close inspector backdrop"
            onClick={() => setSelected(null)}
            className="fixed inset-0 bg-[#0B0912]/92 backdrop-blur-sm"
          />
          <div className="relative z-10 grid w-full max-w-3xl grid-cols-1 items-center gap-8 bg-[#16121F] p-8 md:grid-cols-2">
            <div className="relative aspect-square w-full bg-[#0B0912]">
              <Image
                src={selected.src}
                alt={selected.alt}
                fill
                sizes="(max-width: 768px) 85vw, 360px"
                className="object-contain p-4"
              />
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <h2
                  id="festival-element-modal-title"
                  className="font-display text-2xl text-[#F6F3FC] uppercase"
                >
                  {selected.name}
                </h2>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close inspector"
                  className="bg-[#0B0912] p-2 text-[#F6F3FC] hover:bg-[#5B2EE6]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="font-body text-sm leading-relaxed text-[#F6F3FC]/80">
                {selected.usage}
              </p>
              <dl className="grid grid-cols-2 gap-3 font-body text-xs">
                <div>
                  <dt className="text-[#9B7DFF] uppercase">Category</dt>
                  <dd className="mt-0.5 font-semibold text-[#F6F3FC] uppercase">
                    {selected.category}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#9B7DFF] uppercase">Default Motion</dt>
                  <dd className="mt-0.5 font-semibold text-[#F6F3FC] uppercase">
                    {selected.animation} ({selected.tiltDeg}°)
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[#9B7DFF] uppercase">Asset Path</dt>
                  <dd className="mt-0.5 font-mono text-[#FFE11A]">{selected.src}</dd>
                </div>
              </dl>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleCopy(`modal-${selected.id}`, selected.src)}
                  className="inline-flex items-center gap-2 bg-[#FFE11A] px-5 py-2.5 font-display text-xs font-bold text-[#0B0912] uppercase"
                >
                  {copiedId === `modal-${selected.id}` ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy Asset Path
                    </>
                  )}
                </button>
                <a
                  href={selected.src}
                  download={`${selected.id}.jpg`}
                  className="inline-flex items-center gap-2 bg-[#5B2EE6] px-5 py-2.5 font-display text-xs font-bold text-[#F6F3FC] uppercase"
                >
                  Download JPG
                </a>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </main>
  );
}
