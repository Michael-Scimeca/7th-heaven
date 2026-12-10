"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import styles from "./DesignSystem.module.css";
import "@/components/grunge/grunge.css";
import GrungeKitSection from "./GrungeKitSection";
import GrungeUISection from "./GrungeUISection";
import NanoBananaPackSection from "./NanoBananaPackSection";

const COLOR_TOKENS = [
  { name: "Ground", hex: "#0B0912", token: "--color-ground", role: "Page ground & dark film-grain canvas" },
  { name: "Card", hex: "#16121F", token: "--color-card", role: "Elevated surfaces, impasto slabs, inputs" },
  { name: "Off-White", hex: "#F6F3FC", token: "--color-white-ink", role: "Headlines & primary body copy" },
  { name: "Electric Violet", hex: "#5B2EE6", token: "--color-violet-brand", role: "Secondary CTAs & brush slabs (with #F6F3FC text)" },
  { name: "Light Violet", hex: "#9B7DFF", token: "--color-light-violet", role: "Purple links, outlines, focus rings" },
  { name: "Action Gold", hex: "#FFE11A", token: "--color-gold", role: "Primary CTA & highlights (with #0B0912 text)" },
];

const FONT_TOKENS = [
  { id: "godthem", name: "GC Godthem", cls: styles.fGodthem, role: "Primary H1–H6 Display Headlines" },
  { id: "switzer", name: "Switzer", cls: styles.fSwitzer, role: "Body Copy, UI Labels & Meta" },
  { id: "barlow", name: "Barlow Condensed", cls: styles.fBarlow, role: "Kinetic Bars, Dates & Ticket Stubs" },
  { id: "magnificient", name: "Magnificient", cls: styles.fMagnificient, role: "Monumental Backdrop Wordmarks" },
  { id: "black-range", name: "Black Range", cls: styles.fBlackRange, role: "Hand-Brushed Script Accents" },
];

const COPYABLE_CSS_TOKENS = `:root {
  --color-ground: #0B0912;
  --color-card: #16121F;
  --color-white-ink: #F6F3FC;
  --color-violet-brand: #5B2EE6;
  --color-light-violet: #9B7DFF;
  --color-gold: #FFE11A;
  --font-display: var(--font-godthem), 'Godthem', sans-serif;
  --font-body: var(--font-switzer), 'Switzer', sans-serif;
  --font-condensed: var(--font-barlow-condensed), 'Barlow Condensed', sans-serif;
  --font-backdrop: var(--font-magnificient), 'Magnificient', sans-serif;
  --font-script: var(--font-black-range), 'Black Range', cursive;
}`;

const UTILITY_REF = [
  { cls: ".hero-up-next-slab", desc: "Painted impasto dark-card slab (recolored oil-paint edges)" },
  { cls: ".tour-brush-h2", desc: "Dual-brush UPCOMING (gold/black) + TOUR DATES (white/violet) lockup" },
  { cls: ".hero-cover-brush-bg", desc: "Scrolling top-edge slanted brush mask attached to HeroCoverGlass" },
  { cls: ".lrt-brush-headline", desc: "Band Members dual-brush 40 YEARS OF LIVE ROCK / 700+ SONGS header" },
  { cls: ".lrt-names button::before", desc: "Violet -> Gold brush stroke mask behind band member names" },
];

export default function DesignSystemClient() {
  const [copiedTokens, setCopiedTokens] = useState(false);

  const copyTokens = () => {
    void navigator.clipboard?.writeText(COPYABLE_CSS_TOKENS);
    setCopiedTokens(true);
    window.setTimeout(() => setCopiedTokens(false), 1800);
  };

  return (
    <main className="site-container flex flex-col gap-20 pt-28 pb-28">
      {/* Page Header */}
      <header className="flex flex-col gap-5 border-b border-white/10 pb-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-[#F6F3FC]">7th Heaven Design System</h1>
          <div className="flex flex-wrap gap-2">
            <a href="#nano-banana-pack" className="bg-[#5B2EE6] px-4 py-2 font-body text-xs font-bold text-[#F6F3FC] uppercase hover:brightness-110">
              Nano Banana Pack
            </a>
            <Link href="/" className="bg-[#FFE11A] px-4 py-2 font-body text-xs font-bold text-[#0B0912] uppercase">
              Home
            </Link>
          </div>
        </div>
        <p className="max-w-3xl text-[#F6F3FC]/80">
          Complete visual &amp; motion styling library synthesized from references 54508192,
          54552048, 56254819, the Violet Brush Pack, Kinetic Bars, and Grunge Tape boards — locked
          to our 6-color palette and 5 active fonts.
        </p>
      </header>

      {/* 1. Core Tokens: 6 Colors + 5 Fonts */}
      <section aria-labelledby="ds-tokens-heading" className="flex flex-col gap-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="ds-tokens-heading" className="text-[#FFE11A]">01 · Core Palette &amp; 5-Font System</h2>
          <button
            type="button"
            onClick={copyTokens}
            className="flex cursor-pointer items-center gap-1.5 bg-[#5B2EE6] px-4 py-2 font-mono text-xs font-bold text-[#F6F3FC] uppercase"
          >
            {copiedTokens ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            <span>{copiedTokens ? "Tokens Copied!" : "Copy CSS Tokens"}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {COLOR_TOKENS.map((c) => (
            <div key={c.hex} className="flex flex-col gap-2">
              <div
                className="h-20 w-full border border-white/15"
                style={{ "--sw": c.hex, backgroundColor: "var(--sw)" } as React.CSSProperties}
              />
              <div className="flex items-baseline justify-between font-mono text-xs">
                <span className="font-bold text-[#F6F3FC] uppercase">{c.name}</span>
                <span className="text-[#9B7DFF]">{c.hex}</span>
              </div>
              <p className="font-body text-xs leading-snug text-[#F6F3FC]/70">{c.role}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-6 md:grid-cols-5">
          {FONT_TOKENS.map((f) => (
            <div key={f.id} className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-bold text-[#9B7DFF] uppercase">{f.name}</span>
              <span className={`${f.cls} text-3xl leading-none text-[#F6F3FC] uppercase`}>
                7TH HEAVEN
              </span>
              <span className="font-body text-xs text-[#F6F3FC]/65">{f.role}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. 9 Impasto Brush Title Lockups (Violet Brush Pack + 56254819) */}
      <section aria-labelledby="ds-brush-heading" className="flex flex-col gap-8 border-t border-white/10 pt-12">
        <h2 id="ds-brush-heading" className="text-[#F6F3FC]">02 · 9 Impasto Brush Title Lockups</h2>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {/* 1. Stacked Triple Brush */}
          <div className="flex flex-col items-center justify-center gap-1 py-8 text-center">
            <span className="mb-2 font-mono text-[10px] text-[#9B7DFF] uppercase">B1 · Stacked Triple Brush</span>
            <div className="relative px-8 py-4">
              <span aria-hidden="true" className={`${styles.bm4} absolute inset-0 bg-[#5B2EE6]`} />
              <div className={`${styles.fGodthem} relative z-10 flex flex-col text-3xl leading-[0.9] font-black text-[#F6F3FC] uppercase`}>
                <span>7TH HEAVEN</span>
                <span>CHICAGO</span>
                <span>LIVE</span>
              </div>
            </div>
          </div>

          {/* 2. Center-Punch */}
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <span className="mb-2 font-mono text-[10px] text-[#9B7DFF] uppercase">B2 · Center-Punch Slash</span>
            <span className={`${styles.fGodthem} text-2xl leading-none font-black text-[#F6F3FC] uppercase`}>30 SONGS</span>
            <div className="relative my-0.5 px-7 py-1.5">
              <span aria-hidden="true" className={`${styles.bm3} absolute inset-0 -rotate-2 bg-[#5B2EE6]`} />
              <span className={`${styles.fGodthem} relative z-10 text-4xl leading-none font-black text-[#FFE11A] uppercase`}>AND</span>
            </div>
            <span className={`${styles.fGodthem} text-2xl leading-none font-black text-[#F6F3FC] uppercase`}>NON-STOP</span>
          </div>

          {/* 3. Top-Banner */}
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <span className="mb-2 font-mono text-[10px] text-[#9B7DFF] uppercase">B3 · Top-Banner Brush</span>
            <div className="relative px-8 py-2">
              <span aria-hidden="true" className={`${styles.bm2} absolute inset-0 -rotate-1 bg-[#5B2EE6]`} />
              <span className={`${styles.fGodthem} relative z-10 text-4xl leading-none font-black text-[#F6F3FC] uppercase`}>TOUR DATES</span>
            </div>
            <span className={`${styles.fBarlow} mt-1 text-xl font-extrabold tracking-widest text-[#FFE11A] uppercase`}>SUMMER FESTIVAL</span>
            <span className={`${styles.fBarlow} text-lg font-bold tracking-widest text-[#F6F3FC]/80 uppercase`}>CHICAGOLAND</span>
          </div>

          {/* 4. Mid-Accent Block */}
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <span className="mb-2 font-mono text-[10px] text-[#9B7DFF] uppercase">B4 · Mid-Ribbon Lockup</span>
            <span className={`${styles.fGodthem} text-2xl leading-none font-black text-[#F6F3FC] uppercase`}>YOUR FAVORITE</span>
            <div className="relative my-1 px-8 py-2">
              <span aria-hidden="true" className={`${styles.bm1} absolute inset-0 bg-[#5B2EE6]`} />
              <span className={`${styles.fGodthem} relative z-10 text-2xl leading-none font-black text-[#F6F3FC] uppercase`}>ROCK SHOW</span>
            </div>
            <span className={`${styles.fGodthem} text-2xl leading-none font-black text-[#FFE11A] uppercase`}>EVERY NIGHT</span>
          </div>

          {/* 5. Hollow-Flanked */}
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <span className="mb-2 font-mono text-[10px] text-[#9B7DFF] uppercase">B5 · Hollow-Flanked Center</span>
            <span className={`${styles.fGodthem} ${styles.outlineWhite} text-3xl leading-[0.88] font-black uppercase`}>PERFECT</span>
            <div className="relative -my-1 px-7 py-1.5">
              <span aria-hidden="true" className={`${styles.bm3} absolute inset-0 -rotate-1 bg-[#5B2EE6]`} />
              <span className={`${styles.fGodthem} relative z-10 text-2xl leading-none font-black text-[#F6F3FC] uppercase`}>FOR ANY STAGE</span>
            </div>
            <span className={`${styles.fGodthem} ${styles.outlineViolet} text-3xl leading-[0.88] font-black uppercase`}>ALL NIGHT</span>
          </div>

          {/* 6. Giant Center */}
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <span className="mb-2 font-mono text-[10px] text-[#9B7DFF] uppercase">B6 · Heavy Block Impact</span>
            <div className="relative flex flex-col items-center px-9 py-4">
              <span aria-hidden="true" className={`${styles.bm4} absolute inset-0 bg-[#5B2EE6]`} />
              <span className={`${styles.fGodthem} relative z-10 text-xl leading-none font-black text-[#FFE11A] uppercase`}>LIVE</span>
              <span className={`${styles.fGodthem} relative z-10 text-5xl leading-[0.86] font-black text-[#F6F3FC] uppercase`}>LOUD</span>
              <span className={`${styles.fGodthem} relative z-10 text-xl leading-none font-black text-[#F6F3FC] uppercase`}>CHICAGO</span>
            </div>
          </div>

          {/* 7. Stepped Diagonal */}
          <div className="flex flex-col items-center justify-center py-8">
            <span className="mb-2 font-mono text-[10px] text-[#9B7DFF] uppercase">B7 · Stepped Stagger</span>
            <div className="flex flex-col">
              <span className={`${styles.fGodthem} -ml-6 text-2xl leading-none font-black text-[#F6F3FC] uppercase`}>ROCK</span>
              <div className="relative px-6 py-1">
                <span aria-hidden="true" className={`${styles.bm2} absolute inset-0 bg-[#5B2EE6]`} />
                <span className={`${styles.fGodthem} relative z-10 text-2xl leading-none font-black text-[#FFE11A] uppercase`}>MADE</span>
              </div>
              <span className={`${styles.fGodthem} ml-8 text-2xl leading-none font-black text-[#9B7DFF] uppercase`}>LOUD</span>
            </div>
          </div>

          {/* 8. Outline Over Brush */}
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <span className="mb-2 font-mono text-[10px] text-[#9B7DFF] uppercase">B8 · Outline Over Brush</span>
            <div className="relative px-7 py-2">
              <span aria-hidden="true" className={`${styles.bm3} absolute inset-0 bg-[#5B2EE6]`} />
              <div className="relative z-10 flex flex-col leading-none">
                <span className={`${styles.fGodthem} ${styles.outlineWhite} text-2xl font-black uppercase`}>ELECTRIC</span>
                <span className={`${styles.fGodthem} text-2xl font-black text-[#F6F3FC] uppercase`}>ENCORE</span>
              </div>
            </div>
          </div>

          {/* 9. Gold Hero Ribbon */}
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <span className="mb-2 font-mono text-[10px] text-[#9B7DFF] uppercase">B9 · Gold Action Brush</span>
            <div className="relative px-8 py-2.5">
              <span aria-hidden="true" className={`${styles.bm2} absolute inset-0 -rotate-2 bg-[#FFE11A]`} />
              <span className={`${styles.fGodthem} relative z-10 text-3xl leading-none font-black text-[#0B0912] uppercase`}>GET TICKETS</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 12 Kinetic Bar & Editorial Titles (Kinetic Board -> 6-Color Palette) */}
      <section aria-labelledby="ds-kinetic-heading" className="flex flex-col gap-8 border-t border-white/10 pt-12">
        <h2 id="ds-kinetic-heading" className="text-[#F6F3FC]">03 · 12 Kinetic Bar Titles (Violet &amp; Gold)</h2>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* K1 */}
          <div className="flex items-stretch gap-2.5 py-4">
            <div className="w-3 bg-[#5B2EE6]" />
            <div className={`${styles.fBarlow} flex flex-col leading-[0.88] font-black uppercase`}>
              <span className="text-3xl text-[#F6F3FC]">FAST</span>
              <span className="text-3xl text-[#F6F3FC]">LOUD</span>
              <span className="mt-1 font-mono text-[9px] text-[#FFE11A]">7TH HEAVEN</span>
            </div>
            <div className="w-1 bg-[#FFE11A]" />
          </div>

          {/* K2 */}
          <div className="flex flex-col justify-center py-4">
            <span className={`${styles.fBarlow} text-3xl leading-[0.88] font-black text-[#F6F3FC] uppercase`}>40 YEARS</span>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="bg-[#5B2EE6] px-2 py-0.5 font-mono text-xs font-black text-[#FFE11A] uppercase">LIVE</span>
              <span className={`${styles.fBarlow} text-3xl leading-none font-black text-[#F6F3FC] uppercase`}>CHICAGO</span>
            </div>
          </div>

          {/* K3 */}
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <span className="font-mono text-[10px] font-bold tracking-widest text-[#9B7DFF] uppercase">OFFICIAL</span>
            <span className={`${styles.fBarlow} mt-1 bg-[#FFE11A] px-4 py-1 text-3xl leading-none font-black text-[#0B0912] uppercase`}>
              TOUR 2026
            </span>
            <span className="mt-1 font-mono text-[9px] text-[#F6F3FC]/70 uppercase">NEW DATES ADDED</span>
          </div>

          {/* K4 */}
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <span className="font-mono text-[10px] font-bold text-[#F6F3FC] uppercase">NEW</span>
            <div className="mt-1 border-y-4 border-[#5B2EE6] py-1">
              <span className={`${styles.fBarlow} block text-3xl leading-[0.88] font-black text-[#F6F3FC] uppercase`}>
                SUMMER<br />FESTIVALS
              </span>
            </div>
          </div>

          {/* K5 */}
          <div className="flex flex-col justify-center py-4">
            <span className={`${styles.fBarlow} -skew-x-12 text-4xl leading-none font-black text-[#FFE11A] uppercase`}>
              MEDLEY
            </span>
            <span className="mt-1 font-mono text-[10px] text-[#9B7DFF] uppercase">30 SONGS IN 30 MIN</span>
          </div>

          {/* K6 */}
          <div className="flex items-center gap-2 py-4">
            <div className="bg-[#5B2EE6] px-3 py-2">
              <span className={`${styles.fBarlow} block text-2xl leading-[0.88] font-black text-[#F6F3FC] uppercase`}>
                ROCK<br />PACKED<br />STAGE
              </span>
            </div>
          </div>

          {/* K7 */}
          <div className="flex flex-col items-center justify-center gap-1 py-4 text-center">
            <div className="flex items-center gap-2">
              <span className="h-2 w-8 bg-[#5B2EE6]" />
              <span className="font-mono text-xs font-bold text-[#FFE11A] lowercase">creative</span>
              <span className="h-2 w-8 bg-[#5B2EE6]" />
            </div>
            <span className={`${styles.fBarlow} text-3xl leading-none font-black text-[#F6F3FC] uppercase`}>
              HEADLINERS
            </span>
            <span className="h-0.5 w-28 bg-[#9B7DFF]" />
          </div>

          {/* K8 */}
          <div className="flex flex-col justify-center py-4">
            <span className="w-fit bg-[#5B2EE6] px-2 py-0.5 font-mono text-xs font-black text-[#FFE11A] uppercase">
              LIVE
            </span>
            <span className={`${styles.fGodthem} mt-1 text-3xl leading-none font-black text-[#F6F3FC] uppercase`}>
              ENCORE
            </span>
          </div>

          {/* K9 */}
          <div className="flex flex-col justify-center py-4">
            <div className="flex items-end gap-2">
              <div className="flex flex-col">
                <span className={`${styles.fBarlow} text-2xl leading-none font-black text-[#F6F3FC] uppercase`}>BIG</span>
                <span className="mt-1 h-2 w-10 bg-[#FFE11A]" />
              </div>
              <div className="flex flex-col">
                <span className="mb-1 h-1.5 w-full bg-[#5B2EE6]" />
                <span className={`${styles.fBarlow} text-4xl leading-none font-black text-[#F6F3FC] uppercase`}>SOUND</span>
              </div>
            </div>
          </div>

          {/* K10 */}
          <div className="flex flex-col justify-center py-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 flex-1 bg-[#5B2EE6]" />
              <span className="font-mono text-[10px] font-bold text-[#F6F3FC] uppercase">CHICAGO</span>
            </div>
            <span className={`${styles.fBarlow} text-4xl leading-[0.9] font-black text-[#F6F3FC] uppercase`}>
              CRUISE 2026
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-bold text-[#FFE11A] uppercase">VIP PASS</span>
              <span className="h-2.5 flex-1 bg-[#FFE11A]" />
            </div>
          </div>

          {/* K11 */}
          <div className="flex flex-col justify-center gap-1 py-4">
            <span className="w-fit bg-[#5B2EE6] px-2 py-1 font-mono text-[10px] leading-tight font-black text-[#F6F3FC] uppercase">
              THE<br />SHOW
            </span>
            <span className={`${styles.fGodthem} text-3xl leading-none font-black text-[#F6F3FC] uppercase`}>
              7TH HEAVEN
            </span>
          </div>

          {/* K12 */}
          <div className="flex items-stretch gap-2.5 py-4">
            <span className="w-3 bg-[#FFE11A]" />
            <div className="flex flex-col justify-center leading-tight">
              <span className={`${styles.fGodthem} text-2xl font-black text-[#F6F3FC]`}>Kinetic</span>
              <span className="my-0.5 h-1 w-24 bg-[#5B2EE6]" />
              <span className={`${styles.fSwitzer} text-lg font-bold text-[#9B7DFF]`}>rock show</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 54552048.mp4 — Glitch-Slice, Brick Wall, Marker Bolt & Duotone Flash */}
      <section aria-labelledby="ds-5455-heading" className="flex flex-col gap-8 border-t border-white/10 pt-12">
        <h2 id="ds-5455-heading" className="text-[#F6F3FC]">04 · Glitch-Slice, Brick Wall &amp; Duotone (Ref 54552048)</h2>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Glitch-Slice + Marker Bolt */}
          <div className="relative flex min-h-[260px] flex-col items-center justify-center overflow-hidden border border-white/10 bg-[#0B0912] p-6 text-center">
            <svg viewBox="0 0 120 180" fill="none" aria-hidden="true" className="pointer-events-none absolute z-0 h-52 w-32 text-[#FFE11A]/85">
              <path d="M74 6 L22 92 L58 92 L38 172 L98 76 L62 76 Z" fill="currentColor" />
            </svg>
            <div className={`${styles.glitchWrap} relative z-10`}>
              <span className={`${styles.fGodthem} ${styles.glitchTop} block -skew-x-6 text-5xl leading-none font-black text-[#F6F3FC] uppercase`}>
                IS BACK
              </span>
              <span aria-hidden="true" className={`${styles.fGodthem} ${styles.glitchBottom} -skew-x-6 text-5xl leading-none font-black uppercase`}>
                IS BACK
              </span>
            </div>
            <span className="relative z-10 mt-3 font-mono text-xs font-bold tracking-widest text-[#9B7DFF] uppercase">
              SLICE-GLITCH + MARKER BOLT
            </span>
          </div>

          {/* Break Rules over Sketched Brick Wall */}
          <div className="relative flex min-h-[260px] flex-col items-center justify-center overflow-hidden border border-white/10 bg-[#0B0912] p-6 text-center">
            <svg viewBox="0 0 320 200" fill="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full text-[#9B7DFF]/35">
              <path d="M10 40 H310 M10 85 H310 M10 130 H310 M10 175 H310 M70 40 V85 M160 40 V85 M250 40 V85 M115 85 V130 M205 85 V130 M65 130 V175 M165 130 V175 M260 130 V175" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <span className={`${styles.fGodthem} relative z-10 -skew-x-6 text-4xl leading-[0.9] font-black text-[#F6F3FC] uppercase`}>
              BREAK<br />THE RULES
            </span>
            <svg viewBox="0 0 40 110" fill="none" aria-hidden="true" className="pointer-events-none absolute z-20 h-28 w-10 text-[#FFE11A]">
              <path d="M24 4 L6 54 H22 L12 104 L34 46 H18 Z" fill="currentColor" />
            </svg>
          </div>

          {/* Duotone Diagonal Flash Split + Marker Arrow & XX */}
          <div className={`${styles.duotoneSplit} relative flex min-h-[260px] items-end justify-center border border-white/10`}>
            <Image
              src="/images/members/desktop-adam.webp"
              alt="Adam Heisler duotone flash"
              fill
              sizes="400px"
              className="object-cover object-top grayscale contrast-125"
            />
            <div className={styles.duotoneSlash} aria-hidden="true" />
            <span className={`${styles.fBlackRange} absolute top-4 left-5 z-10 text-3xl text-[#0B0912]`}>XX</span>
            <span className="absolute right-4 bottom-4 z-10 bg-[#0B0912] px-3 py-1 font-mono text-xs font-bold text-[#FFE11A] uppercase">
              DUOTONE FLASH SPLIT
            </span>
          </div>
        </div>
      </section>

      {/* 5. 54508192.mp4 — Video Knockout & 3D Extrude */}
      <section aria-labelledby="ds-5450-heading" className="flex flex-col gap-8 border-t border-white/10 pt-12">
        <h2 id="ds-5450-heading" className="text-[#F6F3FC]">05 · Video Knockout &amp; 3D Perspective (Ref 54508192)</h2>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="relative h-[240px] overflow-hidden border border-white/10 bg-[#0B0912]">
            <video
              src="/movie/loops/aint-that-just-beautiful-30s.mp4"
              autoPlay
              loop
              muted
              playsInline
              aria-hidden="true"
              className={styles.knockoutVideo}
            />
            <div className={styles.knockoutOverlay}>
              <span className={`${styles.fGodthem} text-6xl font-black text-white uppercase sm:text-7xl`}>
                LIVE
              </span>
            </div>
          </div>

          <div className="relative flex h-[240px] flex-col items-center justify-center overflow-hidden border border-white/10 bg-[#0B0912] text-center">
            <span className="font-mono text-xs font-bold tracking-[0.3em] text-[#FFE11A] uppercase">
              CHICAGOLAND&apos;S OWN
            </span>
            <span className={`${styles.fGodthem} ${styles.floorExtrude} mt-1 text-6xl leading-none font-black text-[#F6F3FC] uppercase sm:text-7xl`}>
              ROCK LIVE
            </span>
          </div>
        </div>
      </section>

      {/* 6. Grunge Tape, Distressed Yellow Type & Torn Paper */}
      <section aria-labelledby="ds-grunge-heading" className="flex flex-col gap-8 border-t border-white/10 pt-12">
        <h2 id="ds-grunge-heading" className="text-[#F6F3FC]">06 · Grunge Tape, Distressed Type &amp; Torn Dividers</h2>

        <div className={`${styles.foldGrid} relative flex min-h-[260px] flex-col justify-between overflow-hidden border border-white/10 bg-[#0B0912] p-8`}>
          <div className={`${styles.gafferTape} pointer-events-none absolute -top-2 -left-8 -rotate-12 px-10 py-1 font-mono text-xs font-black tracking-[0.22em] uppercase`}>
            7TH HEAVEN · DESIGN SYSTEM · LIVE ROCK
          </div>
          <div className={`${styles.gafferTape} pointer-events-none absolute top-10 -right-10 rotate-12 px-10 py-1 font-mono text-xs font-black tracking-[0.22em] uppercase`}>
            EST. 1985 · CHICAGO
          </div>

          <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-6">
            <div className={`${styles.fGodthem} ${styles.distressedYellow} flex items-end gap-4 text-6xl leading-none font-black uppercase`}>
              <span>R</span>
              <span className="-translate-y-4">O</span>
              <span>C</span>
              <span className="translate-y-2">K</span>
            </div>
            <svg viewBox="0 0 100 100" aria-hidden="true" className={`${styles.spinStamp} h-20 w-20 text-[#9B7DFF]`}>
              <defs>
                <path id="dsStampPath" d="M 50,50 m -36,0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
              </defs>
              <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
              <text fill="currentColor" fontSize="9" fontWeight="800" letterSpacing="2">
                <textPath href="#dsStampPath">7TH HEAVEN · CHICAGO · EST 1985 ·</textPath>
              </text>
            </svg>
          </div>

          <div className={`${styles.tornDivider} mt-8`} aria-hidden="true" />
        </div>
      </section>

      {/* 7. Production UI Components */}
      <section aria-labelledby="ds-ui-heading" className="flex flex-col gap-8 border-t border-white/10 pt-12">
        <h2 id="ds-ui-heading" className="text-[#F6F3FC]">07 · Production UI Components (0px Sharp + Brush)</h2>

        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className="cursor-pointer bg-[#FFE11A] px-6 py-3 font-body text-xs font-black tracking-wider text-[#0B0912] uppercase">
            Primary Action (Gold)
          </button>
          <button type="button" className="cursor-pointer bg-[#5B2EE6] px-6 py-3 font-body text-xs font-black tracking-wider text-[#F6F3FC] uppercase">
            Secondary Action (Violet)
          </button>
          <button type="button" className="cursor-pointer border border-[#9B7DFF] bg-transparent px-6 py-3 font-body text-xs font-black tracking-wider text-[#9B7DFF] uppercase hover:bg-[#5B2EE6] hover:text-[#F6F3FC]">
            Outline Action
          </button>
          <button type="button" className="relative cursor-pointer px-8 py-3 font-display text-sm font-black tracking-wider text-[#F6F3FC] uppercase">
            <span aria-hidden="true" className={`${styles.bm3} pointer-events-none absolute inset-0 -rotate-1 bg-[#5B2EE6]`} />
            <span className="relative z-10">Brush CTA Button</span>
          </button>
        </div>

        {/* Sample Tour Row in Strict 6-Color Palette */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-5">
          <div className="flex items-center gap-5">
            <div className="flex flex-col leading-none">
              <span className="font-mono text-xs font-bold text-[#9B7DFF] uppercase">DEC</span>
              <span className={`${styles.fGodthem} text-4xl font-black text-[#FFE11A]`}>12</span>
            </div>
            <div className="flex flex-col">
              <span className={`${styles.fGodthem} text-2xl font-black text-[#F6F3FC] uppercase`}>
                SUNDANCE SALOON
              </span>
              <span className="font-body text-sm text-[#F6F3FC]/75">
                Mundelein, IL · 9:00pm · 21 &amp; Over
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold text-[#9B7DFF] uppercase">DIRECTIONS</span>
            <span className="bg-[#FFE11A] px-5 py-2.5 font-body text-xs font-black text-[#0B0912] uppercase">
              GET TICKETS
            </span>
          </div>
        </div>
      </section>

      {/* 8. Live CSS Utility Reference */}
      <section aria-labelledby="ds-ref-heading" className="flex flex-col gap-6 border-t border-white/10 pt-12">
        <h2 id="ds-ref-heading" className="text-[#F6F3FC]">08 · Live Global CSS Classes Ready to Reuse</h2>
        <div className="flex flex-col divide-y divide-white/10">
          {UTILITY_REF.map((u) => (
            <div key={u.cls} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
              <code className="font-mono text-sm font-bold text-[#FFE11A]">{u.cls}</code>
              <span className="font-body text-sm text-[#F6F3FC]/80">{u.desc}</span>
            </div>
          ))}
        </div>
      </section>

      <GrungeKitSection />

      <GrungeUISection />

      {/* 11. Canonical Theme Style Examples & Signature Brush Motifs */}
      <section aria-labelledby="ds-moodboard-heading" className="flex flex-col gap-8 border-t border-white/10 pt-12">
        <h2 id="ds-moodboard-heading" className="text-[#FFE11A]">
          11 · Theme Style Examples &amp; Signature Brush Motifs
        </h2>
        <p className="max-w-3xl text-[#F6F3FC]/80">
          Canonical visual direction for 7th Heaven: heavy 3D oil-paint impasto strokes, hand-brushed
          gold zig-zag slashes, tall brushed smileys, Sharpie scribble underlines, kinetic bars, and
          gaffer-tape grit — always translated into our strict 6-color palette.
        </p>

        {/* Live Recolored Impasto Strokes + Signature Motifs */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Recolored Violet Impasto Stroke */}
          <div className="flex flex-col items-center justify-center gap-3 border border-white/10 bg-[#0B0912] p-6">
            <span className="font-mono text-[10px] font-bold text-[#9B7DFF] uppercase">
              Impasto Stroke · Electric Violet
            </span>
            <div className="relative flex h-24 w-full items-center justify-center">
              <Image
                src="/images/design-system/theme-impasto-stroke-violet.png"
                alt="Electric violet oil-paint impasto brush stroke"
                fill
                sizes="360px"
                className="object-contain"
              />
              <span className={`${styles.fGodthem} relative z-10 text-2xl font-black text-[#F6F3FC] uppercase`}>
                7TH HEAVEN
              </span>
            </div>
          </div>

          {/* Recolored Gold Impasto Stroke */}
          <div className="flex flex-col items-center justify-center gap-3 border border-white/10 bg-[#0B0912] p-6">
            <span className="font-mono text-[10px] font-bold text-[#9B7DFF] uppercase">
              Impasto Stroke · Action Gold
            </span>
            <div className="relative flex h-24 w-full items-center justify-center">
              <Image
                src="/images/design-system/theme-impasto-stroke-gold.png"
                alt="Action gold oil-paint impasto brush stroke"
                fill
                sizes="360px"
                className="object-contain"
              />
              <span className={`${styles.fGodthem} relative z-10 text-2xl font-black text-[#0B0912] uppercase`}>
                GET TICKETS
              </span>
            </div>
          </div>

          {/* Hand-Brushed Gold Tall Smiley + Sharpie Scribble */}
          <div className="flex flex-col items-center justify-center gap-3 border border-white/10 bg-[#0B0912] p-6">
            <span className="font-mono text-[10px] font-bold text-[#9B7DFF] uppercase">
              Signature Doodle · Tall Smiley &amp; Scribble
            </span>
            <svg viewBox="0 0 220 140" fill="none" aria-hidden="true" className="h-28 w-44">
              {/* Sharpie scribble */}
              <path
                d="M28 24 L132 14 L54 34 L182 22 L88 42"
                stroke="#9B7DFF"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Tall brushed gold eyes + smile */}
              <path d="M92 56 V96 M124 58 V94" stroke="#FFE11A" strokeWidth="13" strokeLinecap="round" />
              <path d="M68 104 Q108 138 148 104" stroke="#FFE11A" strokeWidth="11" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Uploaded Theme Reference Boards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            { src: "/images/design-system/ref-violet-brush-pack.jpg", label: "Ref · Violet Brush Title Pack" },
            { src: "/images/design-system/ref-kinetic-bars.jpg", label: "Ref · Kinetic Bar Typography" },
            { src: "/images/design-system/ref-grunge-tape.jpg", label: "Ref · Grunge Tape & Distressed Yellow" },
            { src: "/images/design-system/theme-brush-zig-zag.png", label: "Ref · Gold Zig-Zag Dry-Brush Slash" },
            { src: "/images/design-system/theme-smiley-scribble.png", label: "Ref · Tall Brushed Smiley & Scribble" },
          ].map((ref) => (
            <figure key={ref.src} className="flex flex-col gap-2">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/10 bg-[#16121F]">
                <Image
                  src={ref.src}
                  alt={ref.label}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="font-mono text-[11px] font-bold text-[#9B7DFF] uppercase">
                {ref.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <NanoBananaPackSection />
    </main>
  );
}

