"use client";

import React, { useState } from "react";
import { ArrowRight, Check, Play, Sparkles } from "lucide-react";
import { useOptionalCanvasBrushTransition } from "@/components/CanvasBrushTransition";
import {
  BRUSH_TRANSITION_STYLES,
  type BrushTransitionStyleId,
} from "@/components/brushTransitionEngines";

const DEMO_ROUTES = [
  { label: "Home", href: "/" },
  { label: "Music", href: "/music" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Kaishou Brush Demo", href: "/kaishou-brush-demo" },
  { label: "Cassette Preloader", href: "/cassette-preloader-demo" },
];

export default function BrushTransitionTestClient() {
  const brush = useOptionalCanvasBrushTransition();
  const [mockScene, setMockScene] = useState<"A" | "B">("A");
  const [lastTested, setLastTested] = useState<BrushTransitionStyleId>("zigzag-sweep");

  const activeStyle = brush?.activeStyle || "zigzag-sweep";

  const handleTestStyle = (styleId: BrushTransitionStyleId) => {
    if (!brush || brush.isTransitioning) return;
    setLastTested(styleId);
    brush.triggerPreview(styleId);
    window.setTimeout(() => {
      setMockScene((prev) => (prev === "A" ? "B" : "A"));
    }, 640);
  };

  const testedMeta =
    BRUSH_TRANSITION_STYLES.find((s) => s.id === lastTested) || BRUSH_TRANSITION_STYLES[0];

  return (
    <main className="site-container flex flex-col gap-10 pt-28 pb-28">
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-4xl font-extrabold tracking-tight text-[#f6f3fc] uppercase md:text-5xl">
          11 Canvas Brush Page Transitions
        </h1>
        <p className="max-w-2xl text-base text-[#f6f3fc]/75">
          Click <strong>Test</strong> on any of the 11 HTML5 2D Canvas brush transitions below
          to run it full-screen and swap Scene A ↔ Scene B. Click <strong>Set Site-Wide</strong>{" "}
          to lock your favorite as the live transition for every link on the site.
        </p>
      </header>

      {/* Primary In-Place Transition Stage */}
      <section
        aria-labelledby="inplace-test-heading"
        className="flex flex-col gap-6 rounded-[var(--radius-box)] border border-[#9b7dff]/35 bg-[#16121f]/85 p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2
              id="inplace-test-heading"
              className="font-heading text-2xl font-bold text-[#9b7dff] uppercase"
            >
              Scene {mockScene} — Last Tested: {testedMeta.index}. {testedMeta.name}
            </h2>
            <p className="text-sm text-[#f6f3fc]/70">{testedMeta.tagline}</p>
          </div>

          <button
            type="button"
            disabled={brush?.isTransitioning}
            onClick={() => handleTestStyle(lastTested)}
            className="flex cursor-pointer items-center gap-2 rounded-full bg-[#ffe11a] px-6 py-3 text-sm font-bold text-[#0b0912] uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>
              {brush?.isTransitioning ? "Transitioning..." : `Replay ${testedMeta.index}`}
            </span>
          </button>
        </div>

        <div
          className={`flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-[var(--radius-box)] border p-8 text-center transition-colors ${
            mockScene === "A"
              ? "border-[#9b7dff]/30 bg-[#0b0912]"
              : "border-[#ffe11a]/40 bg-[#1e0f52]/50"
          }`}
        >
          <Sparkles className="h-7 w-7 text-[#ffe11a]" />
          <p className="font-heading text-3xl font-extrabold text-[#f6f3fc] uppercase md:text-5xl">
            {mockScene === "A" ? "Scene A — Live Tour" : "Scene B — 80s Mixtape"}
          </p>
        </div>
      </section>

      {/* All 11 Testable Canvas Brush Transitions */}
      <section aria-labelledby="all-11-heading" className="flex flex-col gap-4">
        <h2
          id="all-11-heading"
          className="font-heading text-2xl font-bold text-[#f6f3fc] uppercase"
        >
          All 11 Canvas Brush Transitions (Click Test to Fire Full-Screen)
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {BRUSH_TRANSITION_STYLES.map((style) => {
            const isSiteActive = activeStyle === style.id;
            return (
              <article
                key={style.id}
                className={`flex flex-col justify-between gap-4 rounded-[var(--radius-box)] border p-5 transition-colors ${
                  isSiteActive
                    ? "border-[#ffe11a] bg-[#16121f]"
                    : "border-[#f6f3fc]/12 bg-[#16121f]/75 hover:border-[#9b7dff]/60"
                }`}
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#ffe11a]">
                      {style.index}
                    </span>
                    {isSiteActive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ffe11a] px-2.5 py-0.5 text-[10px] font-bold text-[#0b0912] uppercase">
                        <Check className="h-3 w-3" />
                        <span>Active Site-Wide</span>
                      </span>
                    )}
                  </div>
                  <h3 className="font-heading text-xl font-bold text-[#f6f3fc] uppercase">
                    {style.name}
                  </h3>
                  <p className="text-xs text-[#f6f3fc]/70">{style.tagline}</p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={brush?.isTransitioning}
                    onClick={() => handleTestStyle(style.id)}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#ffe11a] px-4 py-2 text-xs font-bold text-[#0b0912] uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Test Full-Screen</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => brush?.setActiveStyle(style.id)}
                    className={`cursor-pointer rounded-full px-3.5 py-2 text-xs font-bold uppercase transition-colors ${
                      isSiteActive
                        ? "border border-[#9b7dff] bg-transparent text-[#9b7dff]"
                        : "bg-[#5b2ee6] text-[#f6f3fc] hover:bg-[#9b7dff] hover:text-[#0b0912]"
                    }`}
                  >
                    {isSiteActive ? "Active" : "Use Site-Wide"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Real Route Navigation Tests */}
      <section aria-labelledby="route-test-heading" className="flex flex-col gap-4">
        <h2
          id="route-test-heading"
          className="font-heading text-2xl font-bold text-[#f6f3fc] uppercase"
        >
          Test Live Route Navigation (Uses Active Site-Wide Style)
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DEMO_ROUTES.map((route) => (
            <button
              key={route.href}
              type="button"
              onClick={() => {
                if (brush?.navigateWithTransition) {
                  void brush.navigateWithTransition(route.href);
                }
              }}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-box)] border border-[#9b7dff]/30 bg-[#5b2ee6] px-5 py-4 text-left text-sm font-bold text-[#f6f3fc] uppercase transition-colors hover:bg-[#9b7dff] hover:text-[#0b0912]"
            >
              <span className="font-heading text-lg">{route.label}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
